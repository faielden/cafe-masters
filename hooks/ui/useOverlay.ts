import { useSearchParams } from 'next/navigation';
import { goBack, pushPath, replacePath } from '@/utils/shared/navigation';

const OVERLAYS = [
  'search',
  'filter',
  'sealed',
  'photo',
  'places',
  'recommend',
  'character',
  'tier',
  'location',
  'opening',
] as const;

export type TOverlay = (typeof OVERLAYS)[number];

export interface IOverlay {
  overlay: TOverlay | null;
  /** 창이 다루는 대상의 ID */
  target: string | null;
  openOverlay: (name: TOverlay, target?: string) => void;
  closeOverlay: () => void;
}

/** 지금 주소에서 창에 관한 쿼리만 뺀 주소. 검색어 같은 나머지 쿼리는 남깁니다 */
const getPathWithoutOverlay = (): URL => {
  const url = new URL(window.location.href);
  url.searchParams.delete('overlay');
  url.searchParams.delete('target');
  return url;
};

const toPath = ({ pathname, search }: URL): string => pathname + search;

const getOverlayName = (): string | null =>
  new URLSearchParams(window.location.search).get('overlay');

const hasOverlay = (): boolean => getOverlayName() !== null;

/** 창을 엽니다. 주소만 다루므로 훅을 쓸 수 없는 곳에서도 부를 수 있습니다 */
export const openOverlay = (name: TOverlay, target?: string): void => {
  const current = getOverlayName();
  const url = getPathWithoutOverlay();
  url.searchParams.set('overlay', name);
  if (target) url.searchParams.set('target', target);

  /* 창에서 다른 창으로 바꿀 때는 기록을 더하지 않습니다. 한 번만 뒤로 가면 원래 화면입니다.
     찾기는 창이 아니라 화면의 상태라서, 그 위에 연 창을 닫으면 찾던 화면으로 돌아옵니다 */
  if (current && current !== 'search') replacePath(toPath(url));
  else pushPath(toPath(url));
};

/** 뒤로 가는 중인지. 뒤로 가기는 비동기라 그동안 주소에 overlay가 남아 있습니다 */
let isClosing = false;

/**
 * 닫기와 뒤로 가기가 같은 동작입니다. 주소를 바로 열어 앞 화면이 없으면 쿼리만 뺍니다
 * @description 이미 닫혔거나 닫는 중이면 아무것도 하지 않습니다. 연달아 불러도 창 뒤의 화면까지 넘어가지 않습니다.
 */
export const closeOverlay = (): void => {
  if (isClosing || !hasOverlay()) return;

  goBack(toPath(getPathWithoutOverlay()));

  isClosing = hasOverlay();
  if (isClosing)
    window.addEventListener('popstate', () => (isClosing = false), {
      once: true,
    });
};

/**
 * 화면 위에 뜨는 창
 * @description 열림 여부를 store에 두지 않고 주소의 ?overlay=에서 읽습니다. 뒤로 가기가 창을 닫습니다.
 * 창 안에서 다른 화면으로 갈 때는 replacePath를 씁니다. 창의 기록이 그 화면으로 바뀝니다.
 */
export function useOverlay(): IOverlay {
  const searchParams = useSearchParams();
  const name = searchParams.get('overlay');

  return {
    overlay: OVERLAYS.find(overlay => overlay === name) ?? null,
    target: searchParams.get('target'),
    openOverlay,
    closeOverlay,
  };
}
