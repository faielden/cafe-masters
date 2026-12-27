import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/** 서버가 그린 화면이 움직일 준비를 마쳤는지. 처음부터 브라우저에서 그린 화면에서는 항상 true입니다 */
export const useIsHydrated = (): boolean =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
