import { useEffect, useRef, type RefObject } from 'react';

/**
 * 화면이 바뀌면서 누른 버튼이 사라졌으면 새 화면의 제목으로 초점을 옮깁니다
 * @description 그대로 두면 초점이 문서의 처음으로 가고, 화면 낭독기는 바뀐 것을 알리지 않습니다.
 * 다른 곳에 초점이 있으면 건드리지 않습니다. 처음 그릴 때도 옮기지 않습니다.
 * @param titleRef 새 화면의 제목. tabIndex={-1}이 있어야 합니다
 * @param screen 지금 화면을 가리키는 값. 바뀔 때만 확인합니다. 아직 보이지 않으면 null입니다
 */
export function useRestoreFocus(
  titleRef: RefObject<HTMLElement | null>,
  screen: string | null,
): void {
  const previousRef = useRef(screen);

  useEffect(() => {
    const previous = previousRef.current;
    previousRef.current = screen;
    if (previous === null || previous === screen) return;

    if (document.activeElement === document.body) titleRef.current?.focus();
  }, [titleRef, screen]);
}
