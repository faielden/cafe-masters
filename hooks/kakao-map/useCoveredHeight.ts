import { useLayoutEffect, type RefObject } from 'react';
import { useMapStore, type ICoveredHeight } from '@/stores/map';

/** 지도를 덮은 요소의 높이를 지도에 알립니다. 높이가 바뀔 때만 넣고, 사라지면 0으로 되돌립니다 */
export function useCoveredHeight(
  ref: RefObject<HTMLElement | null>,
  edge: keyof ICoveredHeight,
): void {
  const setCoveredHeight = useMapStore(state => state.setCoveredHeight);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    const update = () => setCoveredHeight(edge, element.offsetHeight);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);

    return () => {
      observer.disconnect();
      setCoveredHeight(edge, 0);
    };
  }, [ref, edge, setCoveredHeight]);
}
