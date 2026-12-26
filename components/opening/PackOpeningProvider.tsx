'use client';

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { usePathname } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { useUserStore } from '@/stores';
import { useLocationStore } from '@/stores/location';
import {
  useCreateCollectionCafe,
  useOpenCollectionCafe,
} from '@/hooks/supabase/collection';
import { closeOverlay, openOverlay } from '@/hooks/ui/useOverlay';
import { APP_PATHS } from '@/lib/paths';
import { collectionCafeQuery } from '@/queries/supabase/collection';
import { isWithinRadius, type ICoordinates } from '@/utils/shared/geo';
import { PLACE_PROVIDER } from '@/utils/constants/place';
import {
  CONSOLE_ERROR,
  TOAST_ERROR,
  TOAST_SUCCESS,
  TOAST_WARN,
} from '@/utils/constants/messages';
import type { ISupabaseCollectionCafe } from '@/types/supabase/collection';
import type { ICardFace } from '@/utils/shared/cardFace';
import type { DrawnMaterial } from '@/utils/shared/material';
import { pushPath, replacePath } from '@/utils/shared/navigation';
import PackOpeningModal from '@/components/opening/PackOpeningModal';

/** 개봉할 미개봉 카드. 좌표는 서버가 다시 검증하며 여기서는 빠른 안내에만 씁니다 */
export interface IOpenTarget {
  id: number;
  name: string;
  address: string;
  /** 담은 날 */
  created_at: string;
  coordX: number;
  coordY: number;
}

/** 수집하거나 담을 카페. 약관상 저장할 수 있는 필드만 받습니다 */
export interface ICollectTarget {
  placeId: string | number;
  name: string;
  address: string;
  coordX: number;
  coordY: number;
}

type TPhase = 'idle' | 'locating' | 'saving' | 'playing' | 'revealed';
/** seal은 미개봉 팩으로 담기 */
type TAttemptKind = 'open' | 'create' | 'seal';

/** 방금 뽑은 카드 */
export interface IDrawnCard extends ICardFace {
  id: number;
}

/** 진행 중인 시도. 늦게 온 응답이 다른 사용자·다른 화면에 반영되지 않도록 시작 시점을 기억합니다 */
interface IAttempt {
  kind: TAttemptKind;
  userId: string;
  pathname: string;
  /** 위치를 재는 동안 창을 여닫았는지 보는 값 */
  search: string;
  /** 서버가 정한 재질. 저장이 끝난 후에 있습니다 */
  drawn?: Pick<ISupabaseCollectionCafe, 'id' | 'material' | 'drawn_at'>;
  /** 결과 화면이 뜰 때 시작한 다시 읽기. 성공하면 true입니다 */
  refreshing?: Promise<boolean>;
}

interface IPackOpeningContext {
  /** 진행 중인 대상. 카드는 `card-{id}`, 수집은 `place-{장소 ID}`입니다 */
  busyKey: string | null;
  /** 진행 중인 대상에 띄울 문구 */
  busyLabel: string | null;
  /** 미개봉 팩을 눌렀을 때. 열 수 없으면 이유를 보여 주는 창(SealedPackSheet)을 띄웁니다 */
  openCard: (card: IOpenTarget) => void;
  /** 지금 있는 카페의 수집. 위치를 얻지 못하거나 200m 밖이면 저장하지 않습니다 */
  collectCafe: (cafe: ICollectTarget) => void;
  /** 미개봉 팩으로 담기. 위치를 재지 않고 항상 미개봉으로 저장합니다 */
  saveSealedPack: (cafe: ICollectTarget) => void;
}

const PackOpeningContext = createContext<IPackOpeningContext | null>(null);

export const getCardBusyKey = (id: number) => `card-${id}`;
export const getPlaceBusyKey = (placeId: string | number) => `place-${placeId}`;

const BUSY_LABEL: Record<
  TAttemptKind,
  Record<'locating' | 'saving', string>
> = {
  open: { locating: '위치 확인 중…', saving: '개봉 준비 중…' },
  create: { locating: '위치 확인 중…', saving: '수집 중…' },
  seal: { locating: '담는 중…', saving: '담는 중…' },
};

const getOverlayInAddress = () =>
  new URLSearchParams(window.location.search).get('overlay');

/** 알림은 창 뒤에 가려지므로 먼저 닫습니다. 그사이 사용자가 연 다른 창은 그대로 둡니다 */
const closeSealedSheet = () => {
  if (getOverlayInAddress() === 'sealed') closeOverlay();
};

/**
 * 카드 개봉·1탭 수집의 공통 소유자
 * @description 앱 전체에서 한 번에 한 시도만 진행합니다. 저장은 개봉 창을 열기 전에 끝나고,
 * 개봉 창은 저장된 결과를 보여 줄 뿐입니다. 목록은 결과 화면이 뜰 때, 그 전에 닫으면 닫을 때 한 번만 다시 읽습니다.
 * 개봉 창은 주소의 overlay=opening과 함께 열리고 닫힙니다. 랜딩에서도 떠 있어 useOverlay 훅은 쓰지 않습니다.
 */
export function PackOpeningProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const pathname = usePathname();
  const userId = useUserStore(state => state.session?.user?.id ?? '');
  const locate = useLocationStore(state => state.locate);

  const { createCollectionCafe } = useCreateCollectionCafe();
  const { openCollectionCafe } = useOpenCollectionCafe();

  const [phase, setPhase] = useState<TPhase>('idle');
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [kind, setKind] = useState<TAttemptKind>('open');
  const [drawnCard, setDrawnCard] = useState<IDrawnCard | null>(null);

  const attemptRef = useRef<IAttempt | null>(null);
  const userIdRef = useRef(userId);
  const pathnameRef = useRef(pathname);

  useEffect(() => {
    userIdRef.current = userId;
    pathnameRef.current = pathname;
  }, [userId, pathname]);

  /** 시작한 후 사용자나 화면이 바뀌었으면 결과를 보여 주지 않습니다 */
  const isCurrent = useCallback(
    (attempt: IAttempt) =>
      attemptRef.current === attempt &&
      userIdRef.current === attempt.userId &&
      pathnameRef.current === attempt.pathname,
    [],
  );

  /** 저장하기 전에는 창을 닫거나 다른 창을 연 것도 그만둔 것으로 봅니다 */
  const isWaiting = useCallback(
    (attempt: IAttempt) =>
      isCurrent(attempt) && window.location.search === attempt.search,
    [isCurrent],
  );

  const reset = useCallback(() => {
    attemptRef.current = null;
    setPhase('idle');
    setBusyKey(null);
    setDrawnCard(null);
  }, []);

  /**
   * 목록을 다시 읽습니다. 성공했는지를 돌려줍니다
   * @description 개봉한 팩은 읽는 동안에도 카드로 보이도록 받은 재질을 먼저 적습니다. 미개봉으로 남아 있으면
   * 기록 화면이 열리지 않습니다. 돌고 있던 읽기는 invalidateQueries가 취소하므로 옛 목록이 덮어쓰지 않습니다.
   * 개봉 창이 화면을 가린 후에만 부릅니다. 먼저 부르면 창이 뜨기 전에 재질이 보입니다.
   */
  const readCollection = useCallback(
    async ({ userId: targetUserId, drawn }: IAttempt) => {
      const queryKey = collectionCafeQuery.all(targetUserId);
      if (drawn)
        queryClient.setQueryData<{ data: ISupabaseCollectionCafe[] }>(
          queryKey,
          saved =>
            saved && {
              data: saved.data.map(card =>
                card.id === drawn.id ? { ...card, ...drawn } : card,
              ),
            },
        );
      await queryClient.invalidateQueries({ queryKey });
      return queryClient.getQueryState(queryKey)?.status !== 'error';
    },
    [queryClient],
  );

  /** 저장 결과를 화면에 반영합니다. 다시 읽기 실패는 저장 실패가 아니므로 안내만 합니다 */
  const refreshCollection = useCallback(
    async (attempt: IAttempt) => {
      const isRefreshed = await (attempt.refreshing ?? readCollection(attempt));
      if (!isRefreshed) toast.warning(TOAST_WARN.REFETCH_AFTER_SAVE);
    },
    [readCollection],
  );

  /** 진입 함수가 렌더 값을 붙잡지 않도록 사용자·경로는 ref에서 읽습니다 */
  const begin = useCallback(
    (attemptKind: TAttemptKind, key: string): IAttempt | null => {
      if (attemptRef.current || !userIdRef.current) return null;
      const attempt = {
        kind: attemptKind,
        userId: userIdRef.current,
        pathname: pathnameRef.current,
        search: window.location.search,
      };
      attemptRef.current = attempt;
      setKind(attemptKind);
      setBusyKey(key);
      setPhase('locating');
      return attempt;
    },
    [],
  );

  /** 날짜는 담은 날이 아니라 방금 뽑은 날입니다 */
  const play = useCallback(
    (
      { id, name, address }: Pick<IDrawnCard, 'id' | 'name' | 'address'>,
      material: DrawnMaterial,
    ) => {
      const date = new Date().toISOString();
      if (attemptRef.current)
        attemptRef.current.drawn = { id, material, drawn_at: date };
      setDrawnCard({ id, name, address, date, material });
      setPhase('playing');
      openOverlay('opening');
    },
    [],
  );

  /** 이 화면에서 뽑은 적이 없는데 한도에 걸렸으면 다른 기기에서 뽑은 것입니다. 목록을 다시 읽어 그 카드를 보여 줍니다 */
  const handleLimit = useCallback(
    (attempt: IAttempt) => {
      toast.warning(TOAST_WARN.DAILY_DRAW_LIMIT);
      reset();
      void refreshCollection(attempt);
    },
    [reset, refreshCollection],
  );

  const openCard = useCallback(
    async (card: IOpenTarget) => {
      if (attemptRef.current) return;

      /* 이유를 보여 주기 전에는 권한 창을 띄우지 않습니다 */
      const { status, hasAllowed } = useLocationStore.getState();
      if (!hasAllowed && status === 'idle')
        return openOverlay('sealed', String(card.id));

      const attempt = begin('open', getCardBusyKey(card.id));
      if (!attempt) return;

      const userCoords = await locate();
      if (!isWaiting(attempt)) return reset();
      /* 창의 내용은 지금 위치에 따라 정해집니다. 서버도 저장된 카드 좌표로 다시 판정합니다 */
      if (
        !userCoords ||
        !isWithinRadius(userCoords, { lat: card.coordY, lng: card.coordX })
      ) {
        reset();
        return openOverlay('sealed', String(card.id));
      }

      setPhase('saving');
      let drawn: DrawnMaterial | null;
      try {
        drawn = await openCollectionCafe({ id: card.id, userCoords });
      } catch (error) {
        /* 다른 탭에서 먼저 개봉했을 수도 있으니 실제 상태를 다시 읽습니다. 재추첨하지 않습니다 */
        console.error(CONSOLE_ERROR.OPEN_COLLECTION_CAFE, error);
        closeSealedSheet();
        toast.error(TOAST_ERROR.OPEN_COLLECTION);
        reset();
        void refreshCollection(attempt);
        return;
      }

      if (drawn === null) {
        closeSealedSheet();
        return handleLimit(attempt);
      }
      if (!isCurrent(attempt)) {
        const isSameUser = userIdRef.current === attempt.userId;
        reset();
        void refreshCollection(attempt);
        if (isSameUser) toast.success(TOAST_SUCCESS.OPEN_COLLECTION);
        return;
      }
      play(card, drawn);
    },
    [
      begin,
      locate,
      isWaiting,
      isCurrent,
      reset,
      refreshCollection,
      handleLimit,
      openCollectionCafe,
      play,
    ],
  );

  /** 위치를 함께 보내면 서버가 거리를 판정해 재질을 정하고, 없으면 미개봉으로 저장합니다 */
  const save = useCallback(
    async (
      attempt: IAttempt,
      cafe: ICollectTarget,
      userCoords: ICoordinates | null,
    ) => {
      setPhase('saving');
      let created: Awaited<ReturnType<typeof createCollectionCafe>>;
      try {
        created = await createCollectionCafe({
          cafe: {
            place_provider: PLACE_PROVIDER,
            place_id: String(cafe.placeId),
            name: cafe.name,
            address: cafe.address,
            coordX: cafe.coordX,
            coordY: cafe.coordY,
            image: null,
            ratings: 0,
            categories: JSON.stringify([]),
            comment: '',
            eaten_menus: '',
          },
          userCoords,
        });
      } catch (error) {
        /* 저장됐는데 응답만 잃었을 수 있습니다. 다시 INSERT하지 않고 목록을 다시 읽습니다 */
        console.error(CONSOLE_ERROR.CREATE_COLLECTION_CAFE, error);
        toast.warning(TOAST_WARN.COLLECT_RESULT_UNKNOWN);
        reset();
        void refreshCollection(attempt);
        return;
      }

      if (created === null) return handleLimit(attempt);
      /* 담아 둔 미개봉 카드를 대신 개봉했으면 카드 수는 그대로이고 안내도 개봉으로 합니다 */
      const resultKind: TAttemptKind = created.isNew ? 'create' : 'open';

      if (created.material === null || !isCurrent(attempt)) {
        const isSameUser = userIdRef.current === attempt.userId;
        reset();
        void refreshCollection(attempt);
        if (isSameUser)
          toast.success(
            created.material === null
              ? TOAST_SUCCESS.UNOPENED_COLLECTION
              : resultKind === 'create'
                ? TOAST_SUCCESS.CREATE_COLLECTION
                : TOAST_SUCCESS.OPEN_COLLECTION,
          );
        return;
      }
      attemptRef.current = { ...attempt, kind: resultKind };
      play({ ...cafe, id: created.id }, created.material);
    },
    [
      isCurrent,
      reset,
      refreshCollection,
      handleLimit,
      createCollectionCafe,
      play,
    ],
  );

  const collectCafe = useCallback(
    async (cafe: ICollectTarget) => {
      const attempt = begin('create', getPlaceBusyKey(cafe.placeId));
      if (!attempt) return;

      /* 저장하지 않은 이유만 알립니다. 화면은 새로 잰 위치에 맞춰 저절로 바뀝니다 */
      const userCoords = await locate();
      if (!isWaiting(attempt)) return reset();
      if (!userCoords) {
        toast.warning(TOAST_WARN.COLLECT_WITHOUT_LOCATION);
        return reset();
      }
      if (!isWithinRadius(userCoords, { lat: cafe.coordY, lng: cafe.coordX })) {
        toast.warning(TOAST_WARN.COLLECT_OUT_OF_RADIUS);
        return reset();
      }

      await save(attempt, cafe, userCoords);
    },
    [begin, locate, isWaiting, reset, save],
  );

  const saveSealedPack = useCallback(
    async (cafe: ICollectTarget) => {
      const attempt = begin('seal', getPlaceBusyKey(cafe.placeId));
      if (attempt) await save(attempt, cafe, null);
    },
    [begin, save],
  );

  /** 결과 화면으로 넘어갑니다. 다음 화면에 새 카드가 이미 있도록 목록을 바로 다시 읽습니다 */
  const reveal = useCallback(() => {
    const attempt = attemptRef.current;
    if (!attempt || attempt.refreshing) return;
    attempt.refreshing = readCollection(attempt);
    setPhase('revealed');
  }, [readCollection]);

  /** 닫기·Esc·뒤로 가기가 겹쳐도 한 번만 처리합니다. 결과 화면까지 봤으면 저장 안내를 하지 않습니다 */
  const closeOpening = useCallback(() => {
    const attempt = attemptRef.current;
    if (!attempt) return;
    reset();
    closeOverlay();
    void refreshCollection(attempt);
    if (attempt.refreshing) return;
    toast.success(
      attempt.kind === 'create'
        ? TOAST_SUCCESS.CREATE_COLLECTION
        : TOAST_SUCCESS.OPEN_COLLECTION,
    );
  }, [reset, refreshCollection]);

  /* 결과 화면에서 나갈 때는 개봉 창의 기록이 다음 화면으로 바뀝니다. 뒤로 가도 개봉 창이 나오지 않습니다.
     이미 그 화면에서 연 창이면 기록이 겹치므로 바꾸지 않습니다 */
  const handlePlace = () => {
    if (window.location.pathname !== APP_PATHS.COLLECTION)
      replacePath(APP_PATHS.COLLECTION);
    closeOpening();
  };

  const handleRecord = () => {
    if (!drawnCard) return;
    const detailPath = APP_PATHS.COLLECTION_DETAIL(drawnCard.id);
    const recordPath = APP_PATHS.COLLECTION_RECORD(drawnCard.id);
    if (window.location.pathname === detailPath) replacePath(recordPath);
    else {
      replacePath(detailPath);
      pushPath(recordPath);
    }
    closeOpening();
  };

  /* 뒤로 가면 주소에서 overlay=opening이 빠집니다. 새로고침이나 앞으로 가기로 주소에만 남았으면 뺍니다 */
  const isOpened = phase === 'playing' || phase === 'revealed';
  useEffect(() => {
    const followAddress = () => {
      const isInAddress = getOverlayInAddress() === 'opening';
      if (isInAddress && !isOpened) closeOverlay();
      if (!isInAddress && isOpened) closeOpening();
    };

    followAddress();
    window.addEventListener('popstate', followAddress);
    return () => window.removeEventListener('popstate', followAddress);
  }, [isOpened, closeOpening]);

  const busyLabel =
    phase === 'locating' || phase === 'saving' ? BUSY_LABEL[kind][phase] : null;

  const value = useMemo(
    () => ({ busyKey, busyLabel, openCard, collectCafe, saveSealedPack }),
    [busyKey, busyLabel, openCard, collectCafe, saveSealedPack],
  );

  return (
    <PackOpeningContext.Provider value={value}>
      {children}
      <PackOpeningModal
        card={drawnCard}
        isRevealed={phase === 'revealed'}
        onRevealAction={reveal}
        onCloseAction={closeOpening}
        onPlaceAction={handlePlace}
        onRecordAction={handleRecord}
      />
    </PackOpeningContext.Provider>
  );
}

/** 카드 개봉·1탭 수집 진입 함수와 진행 상태 */
export function usePackOpening() {
  const context = useContext(PackOpeningContext);
  if (!context)
    throw new Error('usePackOpening은 PackOpeningProvider 안에서 써야 합니다.');
  return context;
}
