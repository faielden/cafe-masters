/* 이 레포의 TypeScript에는 Navigation API의 타입이 없습니다 */
declare global {
  interface Window {
    navigation?: { canGoBack: boolean };
  }
}

/** 앞 화면이 있다는 표시. Navigation API가 없는 브라우저에서만 씁니다 */
const HAS_PREVIOUS = 'hasPrevious';

/** 기록에 함께 남기는 표시. 새로고침해도 그 기록에 남습니다 */
export interface IHistoryMark {
  /** 바로 앞 기록이 지도 화면인지. 카페 패널과 이름으로 찾기를 닫을 때 봅니다 */
  isOverMap?: boolean;
}

export const getHistoryMark = (): IHistoryMark => ({
  isOverMap: !!window.history.state?.isOverMap,
});

/**
 * 뒤로 갈 화면이 있는지
 * @description canGoBack은 같은 사이트의 화면이면 랜딩과 로그인도 앞 화면으로 봅니다.
 * 표시는 기록에 저장돼 새로고침해도 남지만, Next가 기록을 다시 쓸 때(Link 이동, refresh) 지워집니다.
 * 지워지면 앞 화면이 있어도 대신 보여 줄 화면으로 갑니다.
 */
const hasPreviousScreen = (): boolean =>
  window.navigation?.canGoBack ?? !!window.history.state?.[HAS_PREVIOUS];

/**
 * 서버에 다녀오지 않고 새 기록을 만들며 이동합니다. 뒤로 가면 지금 화면입니다
 * @description 앱 화면의 page는 아무것도 그리지 않고 셸이 주소를 보고 그리므로, 같은 탭 안의 이동과
 * 창 열기는 주소만 바꾸면 됩니다. Next가 pushState를 감싸고 있어 usePathname과 useSearchParams도 함께 바뀝니다.
 * 탭 사이의 이동은 Link를 씁니다.
 */
export const pushPath = (path: string, mark: IHistoryMark = {}): void =>
  window.history.pushState({ [HAS_PREVIOUS]: true, ...mark }, '', path);

/** 서버에 다녀오지 않고 지금 기록을 바꾸며 이동합니다. 뒤로 가면 지금 화면을 건너뜁니다 */
export const replacePath = (path: string, mark: IHistoryMark = {}): void =>
  /* 지금 상태를 통째로 넘기면 Next가 자기 이동으로 보고 화면을 바꾸지 않습니다. 표시만 넘깁니다 */
  window.history.replaceState(
    { [HAS_PREVIOUS]: !!window.history.state?.[HAS_PREVIOUS], ...mark },
    '',
    path,
  );

/**
 * 뒤로 갑니다
 * @param fallbackPath 주소를 바로 열어 앞 화면이 없을 때 대신 보여 줄 화면
 */
export const goBack = (fallbackPath: string): void =>
  hasPreviousScreen() ? window.history.back() : replacePath(fallbackPath);

/** 뒤로 가는 중인지. 뒤로 가기는 비동기라 그동안 주소가 그대로입니다 */
let isReturning = false;

/**
 * 창이나 패널을 닫으며 뒤로 갑니다. 연달아 불러도 한 번만 가서 앞 화면까지 넘어가지 않습니다
 * @param fallbackPath 앞 화면이 없을 때 대신 보여 줄 화면. 지금 주소와 달라야 합니다
 */
export const goBackOnce = (fallbackPath: string): void => {
  if (isReturning) return;

  const { href } = window.location;
  goBack(fallbackPath);

  isReturning = window.location.href === href;
  if (!isReturning) return;

  /* 앞 화면이 다른 문서면 popstate가 오지 않습니다. 떠날 때도 풀어야 캐시에서 되살아난 화면을 닫을 수 있습니다 */
  const release = () => (isReturning = false);
  window.addEventListener('popstate', release, { once: true });
  window.addEventListener('pagehide', release, { once: true });
};
