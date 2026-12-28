'use client';

import { useEffect, useRef, useState, type Ref } from 'react';
import Link from 'next/link';
import { Search, UserRound } from 'lucide-react';
import BinderPage, { getCardElementId } from '@/components/collection/Binder';
import CardDetail from '@/components/collection/CardDetail';
import CardFallback from '@/components/collection/CardFallback';
import CollectionSearchBar from '@/components/collection/CollectionSearchBar';
import CollectionSkeleton from '@/components/collection/CollectionSkeleton';
import CollectionToolbar from '@/components/collection/CollectionToolbar';
import FilterSheet from '@/components/collection/FilterSheet';
import RecordForm from '@/components/collection/RecordForm';
import { usePackOpening } from '@/components/opening/PackOpeningProvider';
import Button from '@/components/shared/Button';
import Facets from '@/components/shared/Facets';
import ScreenHeader from '@/components/shared/ScreenHeader';
import StateMessage from '@/components/shared/StateMessage';
import {
  useCollectionCafes,
  useCollectionCard,
} from '@/hooks/supabase/collection';
import { useAuthStatus } from '@/hooks/ui/useAuthStatus';
import { useDocumentTitle } from '@/hooks/ui/useDocumentTitle';
import { useIsDesktop } from '@/hooks/ui/useIsDesktop';
import { useOverlay } from '@/hooks/ui/useOverlay';
import { usePathMatcher } from '@/hooks/ui/usePathMatcher';
import { useRestoreFocus } from '@/hooks/ui/useRestoreFocus';
import { useToday } from '@/hooks/ui/useToday';
import { cn } from '@/lib/cn';
import { APP_PATHS } from '@/lib/paths';
import { useFilterStore } from '@/stores';
import type { ISupabaseCollectionCafe } from '@/types/supabase/collection';
import {
  EMPTY_FILTER,
  filterCards,
  groupCards,
  hasFilter,
  searchCards,
  sortCards,
  withThisMonth,
} from '@/utils/shared/collectionView';
import { goBack, pushPath, replacePath } from '@/utils/shared/navigation';

const ARROW_STEPS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };

/** 방향키를 누르고 있을 때 카드를 넘기는 간격. Safari는 10초에 100번을 넘는 주소 변경을 오류로 막습니다 */
const REPEAT_INTERVAL_MS = 250;

/**
 * 이름으로 찾는 중인지
 * @description 주소(?overlay=search)를 따릅니다. 카드에 다녀오거나 사진처럼 다른 창이 떠 있는 동안에는
 * 주소에 표시가 없으므로 그대로 둡니다. 바꾸면 뒤에 가려진 목록이 달라져 돌아왔을 때 보던 자리를 잃습니다.
 */
const useSearchMode = (detailId: string | null) => {
  const { overlay, openOverlay, closeOverlay } = useOverlay();
  const setKeyword = useFilterStore(state => state.setCollectionKeyword);

  const isOpen = overlay === 'search';
  const [isSearching, setIsSearching] = useState(isOpen);
  /** 데스크톱에서는 카드를 보면서 찾기를 열 수 있습니다. 그 카드로 돌아오면 닫은 것입니다 */
  const [openedAt, setOpenedAt] = useState(detailId);

  if (isOpen && (!isSearching || openedAt !== detailId)) {
    setIsSearching(true);
    setOpenedAt(detailId);
  }
  if (overlay === null && isSearching) {
    if (detailId === null || detailId === openedAt) setIsSearching(false);
    else if (openedAt !== null) setOpenedAt(null);
  }

  /** 찾기를 여는 돋보기 */
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  const wasSearchingRef = useRef(false);

  /* 닫기 버튼과 뒤로 가기 모두 여기로 옵니다. 다른 탭에 다녀올 때는 검색어가 남아야 하므로 닫혔을 때만 지웁니다 */
  useEffect(() => {
    if (wasSearchingRef.current && !isSearching) {
      setKeyword('');
      searchButtonRef.current?.focus();
    }
    wasSearchingRef.current = isSearching;
  }, [isSearching, setKeyword]);

  return {
    isSearching,
    searchButtonRef,
    openSearch: () => {
      setKeyword('');
      openOverlay('search');
    },
    closeSearch: () => {
      if (isOpen) return closeOverlay();
      setIsSearching(false);
    },
  };
};

/** 컬렉션 탭. 카드 상세와 기록을 포함합니다 */
export default function Collection() {
  const { detailId, isCollectionDetail, isCollectionRecord } = usePathMatcher();
  const { overlay, openOverlay, closeOverlay } = useOverlay();
  const isDesktop = useIsDesktop();
  const authStatus = useAuthStatus();

  const { collectionCafes, isPending, isError, refetch } = useCollectionCafes();
  const selected = useCollectionCard(detailId);
  const { openCard } = usePackOpening();

  const filter = useFilterStore(state => state.collectionFilter);
  const setFilter = useFilterStore(state => state.setCollectionFilter);
  const sort = useFilterStore(state => state.collectionSort);
  const keyword = useFilterStore(state => state.collectionKeyword);

  const { isSearching, searchButtonRef, openSearch, closeSearch } =
    useSearchMode(detailId);
  const today = useToday();

  const scrollRef = useRef<HTMLDivElement>(null);

  const selectedId = selected.card?.id;
  /* 기록은 두 폭 모두 이 칸에, 상세는 휴대폰에서만 이 칸에 겹칩니다 */
  const isCovered = isCollectionRecord || (isCollectionDetail && !isDesktop);

  const cards = sortCards(
    isSearching
      ? searchCards(collectionCafes, keyword)
      : filterCards(collectionCafes, filter),
    sort,
  );

  /* 개봉 결과의 '컬렉션에 꽂기'는 서버에 다녀오지 않아 탭의 제목도 여기서 바꿉니다 */
  useDocumentTitle(detailId && selected.card ? selected.card.name : '컬렉션');

  /* 보이는 카드가 달라지면 처음부터 보여 줍니다. scrollTo가 Promise를 돌려주는 브라우저가 있어 void로 버립니다.
     그대로 돌려주면 React가 정리 함수로 부르다가 멈춥니다 */
  useEffect(
    () => void scrollRef.current?.scrollTo(0, 0),
    [filter, sort, keyword, isSearching],
  );

  /* 방향키로 넘긴 카드가 목록에서도 보이게 따라갑니다 */
  useEffect(() => {
    if (isDesktop && selectedId)
      document
        .getElementById(getCardElementId(selectedId))
        ?.scrollIntoView({ block: 'nearest' });
  }, [isDesktop, selectedId]);

  /* 목록이 가려지면 누른 카드에서 초점이 빠집니다. 돌아오면 그 카드에서 이어 갑니다 */
  useEffect(() => {
    if (!isCovered || !detailId) return;

    return () =>
      document
        .getElementById(getCardElementId(detailId))
        ?.focus({ preventScroll: true });
  }, [isCovered, detailId]);

  /* 휴대폰에서 기록을 마치면 누른 버튼이 사라집니다. 상세에서 이어 갑니다 */
  const detailBodyRef = useRef<HTMLDivElement>(null);
  const coveredScreen = isCollectionRecord ? 'record' : 'detail';
  useRestoreFocus(detailBodyRef, isCovered ? coveredScreen : null);

  /* 미개봉 팩에는 기록을 적을 수 없습니다 */
  const isSealedRecord =
    isCollectionRecord && !!selected.card && !selected.card.material;
  useEffect(() => {
    if (isSealedRecord && selectedId)
      replacePath(APP_PATHS.COLLECTION_DETAIL(selectedId));
  }, [isSealedRecord, selectedId]);

  const openDetail = (card: ISupabaseCollectionCafe) => {
    if (String(card.id) === detailId) return;

    const path = APP_PATHS.COLLECTION_DETAIL(card.id);
    /* 카드에서 카드로 옮길 때는 기록을 쌓지 않습니다. 스무 장을 넘겨도 뒤로 한 번이면 돌아옵니다.
       찾기는 남겨 둡니다. 뒤로 가면 찾은 목록입니다 */
    if (isCollectionDetail && overlay !== 'search') replacePath(path);
    else pushPath(path);
  };

  const steppedAtRef = useRef(0);

  /* 데스크톱에서 좌우 방향키로 보이는 순서대로 카드를 넘깁니다. 미개봉은 건너뜁니다 */
  useEffect(() => {
    if (!isDesktop || isCollectionRecord) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const step = ARROW_STEPS[event.key];
      const hasModifier =
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
      if (!step || hasModifier) return;

      const isTyping =
        event.target instanceof Element &&
        !!event.target.closest('input, textarea, select');
      if (isTyping || document.querySelector('dialog[open]')) return;

      const drawnCards = cards.filter(({ material }) => material);
      const index = drawnCards.findIndex(({ id }) => id === selectedId);
      const next = drawnCards[index + step];
      if (!next) return;

      event.preventDefault();
      const isTooSoon =
        event.timeStamp - steppedAtRef.current < REPEAT_INTERVAL_MS;
      if (event.repeat && isTooSoon) return;
      steppedAtRef.current = event.timeStamp;

      openDetail(next);
      /* 누른 카드에 있던 초점도 함께 옮깁니다. 남겨 두면 Enter가 앞의 카드로 되돌립니다 */
      if (document.activeElement?.closest('[aria-current=true]'))
        document
          .getElementById(getCardElementId(next.id))
          ?.focus({ preventScroll: true });
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  if (authStatus === 'signedOut') return <SignedOutCollection />;
  if (authStatus === 'checking' || isPending) return <CollectionSkeleton />;

  const isEmpty = collectionCafes.length === 0;

  if (isError && isEmpty)
    return (
      <>
        <CollectionHeader />
        <StateMessage
          title="카드를 불러오지 못했습니다"
          onRetryAction={() => void refetch()}
        />
      </>
    );

  const isFiltered = hasFilter(filter);
  /* 0장이면 필터와 정렬이 남아 있어도 빈 바인더입니다 */
  const hasNextSlot = isEmpty || (sort === 'latest' && !isFiltered);
  const groups = groupCards(cards, sort, today);
  const pickedId = isDesktop ? selectedId : undefined;

  const handlePick = (card: ISupabaseCollectionCafe) =>
    card.material ? openDetail(card) : openCard(card);

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      {/* 상세와 기록이 겹치는 동안에도 목록을 남겨 둡니다. 기록에서는 하단 탭이 없어 이 칸이 커지는데,
          그만큼 비워 두지 않으면 맨 아래에서 보던 자리가 어긋납니다 */}
      <div
        className={cn(
          'flex min-h-0 flex-1 flex-col',
          isCovered && 'invisible',
          isCollectionRecord && 'mb-(--tabs-height)',
        )}
      >
        {isSearching ? (
          <CollectionSearchBar onCloseAction={closeSearch} />
        ) : (
          <>
            <CollectionHeader
              count={cards.length}
              searchButtonRef={searchButtonRef}
              onSearchAction={isEmpty ? undefined : openSearch}
            />
            {!isEmpty && (
              <CollectionToolbar
                onOpenFilterAction={() => openOverlay('filter')}
              />
            )}
          </>
        )}

        <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto pb-7">
          {isSearching ? (
            cards.length ? (
              <>
                <p
                  role="status"
                  className="px-[22px] pt-1.5 pb-3 text-[15px] text-ink-muted"
                >
                  카드 {cards.length}장
                </p>
                <BinderPage
                  cards={cards}
                  pickedId={pickedId}
                  onPickAction={handlePick}
                />
              </>
            ) : (
              <StateMessage
                title="찾는 카드가 없습니다"
                description="카페 이름의 일부만 입력해 보세요"
              />
            )
          ) : !isEmpty && !cards.length ? (
            <StateMessage title="조건에 맞는 카드가 없습니다">
              <Button
                variant="line"
                text="필터 모두 지우기"
                onClick={() => setFilter(EMPTY_FILTER)}
              />
            </StateMessage>
          ) : (
            (hasNextSlot ? withThisMonth(groups, today) : groups).map(
              ({ title, isThisMonth, cards }, index) => (
                <section key={title} aria-label={title}>
                  <h2 className="px-[18px] pt-2.5 pb-[7px] font-[650]">
                    {title}
                  </h2>
                  <BinderPage
                    cards={cards}
                    isLarge={isThisMonth}
                    hasNextSlot={hasNextSlot && index === 0}
                    minSlots={isEmpty ? 4 : 0}
                    pickedId={pickedId}
                    onPickAction={handlePick}
                  />
                </section>
              ),
            )
          )}
        </div>
      </div>

      {isCovered && (
        <div className="absolute inset-0 isolate flex flex-col">
          {/* 휴대폰의 상세와 기록. 하단 탭의 뒤까지 이어집니다. 기록에는 탭이 없어 이 칸이 이미 화면 끝까지입니다 */}
          {selected.card?.material && (
            <Facets
              material={selected.card.material}
              className={cn(
                'absolute inset-x-0 top-0 -z-10 w-full md:hidden',
                isCollectionRecord
                  ? 'h-full'
                  : 'h-[calc(100%+var(--tabs-height))]',
              )}
            />
          )}
          {!selected.card ? (
            <>
              <ScreenHeader onBackAction={() => goBack(APP_PATHS.COLLECTION)} />
              <CardFallback
                isPending={selected.isPending}
                isError={selected.isError}
                onRetryAction={() => void selected.refetch()}
              />
            </>
          ) : isCollectionRecord && !isSealedRecord ? (
            <RecordForm key={selected.card.id} card={selected.card} />
          ) : (
            <CardDetail
              key={selected.card.id}
              card={selected.card}
              bodyRef={detailBodyRef}
            />
          )}
        </div>
      )}

      <FilterSheet
        isOpen={overlay === 'filter' && !isCovered}
        onCloseAction={closeOverlay}
        cards={collectionCafes}
      />
    </div>
  );
}

export interface ICollectionHeader {
  /** 지금 보이는 카드 수 */
  count?: number;
  /** 비우면 찾을 카드가 없어 누를 수 없습니다 */
  onSearchAction?: () => void;
  searchButtonRef?: Ref<HTMLButtonElement>;
}

function CollectionHeader({
  count,
  onSearchAction,
  searchButtonRef,
}: ICollectionHeader) {
  return (
    <ScreenHeader title="컬렉션" count={count}>
      <button
        ref={searchButtonRef}
        type="button"
        aria-label="카드 이름으로 찾기"
        disabled={!onSearchAction}
        onClick={onSearchAction}
        className="flex size-11 cursor-pointer items-center justify-center disabled:cursor-not-allowed disabled:opacity-45"
      >
        <Search aria-hidden strokeWidth={1.8} />
      </button>
      <Link
        href={APP_PATHS.PROFILE}
        aria-label="프로필"
        className="flex size-11 items-center justify-center"
      >
        <UserRound aria-hidden strokeWidth={1.8} />
      </Link>
    </ScreenHeader>
  );
}

/** 로그인 전. 카드가 꽂힐 자리 위에 로그인 안내를 놓습니다 */
function SignedOutCollection() {
  const today = useToday();
  const [{ title }] = withThisMonth([], today);

  return (
    <>
      <CollectionHeader />
      <div className="relative min-h-0 flex-1 overflow-y-auto">
        <div aria-hidden inert className="opacity-75">
          <p className="px-[18px] pt-2.5 pb-[7px] font-[650]">{title}</p>
          <BinderPage cards={[]} isLarge minSlots={4} onPickAction={() => {}} />
        </div>
        <div className="absolute inset-x-[26px] top-[110px] flex flex-col gap-2.5 rounded-[20px] bg-panel px-[26px] pt-[30px] pb-6 text-center shadow-[0_14px_40px_rgba(28,34,51,.26)] ring-1 ring-line">
          <p className="mb-2.5 text-xl leading-[1.45] font-bold tracking-[-.015em]">
            로그인하면 모은 카드가
            <br />
            여기에 꽂힙니다
          </p>
          <Button href={APP_PATHS.SIGNIN} text="로그인" />
          <Button href={APP_PATHS.SIGNUP} variant="line" text="회원가입" />
        </div>
      </div>
    </>
  );
}
