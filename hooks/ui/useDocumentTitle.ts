import { useEffect } from 'react';

/**
 * 떠 있는 동안만 브라우저 탭의 제목을 바꿉니다
 * @description 서버에 다녀오지 않는 이동은 page의 메타데이터를 바꾸지 않습니다.
 * @param title null이면 바꾸지 않습니다
 */
export function useDocumentTitle(title: string | null): void {
  useEffect(() => {
    if (!title) return;

    const previous = document.title;
    /* app/layout.tsx의 제목 양식과 같습니다 */
    const current = `${title} | CAFE MASTERS`;
    document.title = current;

    return () => {
      /* 다른 탭으로 이동해 Next가 이미 제목을 바꿨으면 되돌리지 않습니다 */
      if (document.title === current) document.title = previous;
    };
  }, [title]);
}
