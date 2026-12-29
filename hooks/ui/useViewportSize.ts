import { useSyncExternalStore } from 'react';

const subscribe = (onChange: () => void) => {
  window.addEventListener('resize', onChange);
  return () => window.removeEventListener('resize', onChange);
};

/** 화면 크기(px). 크기에 맞춰 그리는 전체 화면에서 씁니다. 서버와 hydration 동안에는 0입니다 */
export const useViewportSize = (): { width: number; height: number } => {
  const width = useSyncExternalStore(
    subscribe,
    () => window.innerWidth,
    () => 0,
  );
  const height = useSyncExternalStore(
    subscribe,
    () => window.innerHeight,
    () => 0,
  );

  return { width, height };
};
