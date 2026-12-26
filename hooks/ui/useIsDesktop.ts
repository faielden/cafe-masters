import { useSyncExternalStore } from 'react';

/** globals.css의 --breakpoint-md와 같은 값 */
const DESKTOP_QUERY = '(min-width: 801px)';

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(DESKTOP_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};

/** 두 칸으로 나누는 폭(801px)인지. 모양만 다르면 CSS의 md:를 쓰고, 구조가 달라지는 곳에서만 씁니다 */
export const useIsDesktop = (): boolean =>
  useSyncExternalStore(
    subscribe,
    () => window.matchMedia(DESKTOP_QUERY).matches,
    () => false,
  );
