/** 시험 세션의 설정을 담는 쿠키. next.config.ts와 AuthProvider도 이 이름을 봅니다 */
export const TEST_SESSION_COOKIE = 'testSession';

export interface ITestSessionOptions {
  /** 카드와 북마크가 하나도 없는 사용자 */
  isEmpty: boolean;
  isAdmin: boolean;
  /** 오늘 뽑은 카드의 장소 ID. null이면 오늘 수집하지 않은 사용자 */
  todayPlaceId: string | null;
}

/** 오늘 뽑은 카드를 고정 데이터의 카페에 둡니다 */
export const DEFAULT_TODAY_PLACE_ID = '990000001';

/** 쿠키에는 'empty=1&admin=1&today=no'처럼 적습니다. 없는 항목은 기본값입니다 */
export const readTestSession = (): ITestSessionOptions | null => {
  const cookie = document.cookie
    .split('; ')
    .find(entry => entry.startsWith(`${TEST_SESSION_COOKIE}=`));
  if (!cookie) return null;

  const params = new URLSearchParams(
    decodeURIComponent(cookie.slice(TEST_SESSION_COOKIE.length + 1)),
  );
  const today = params.get('today') ?? DEFAULT_TODAY_PLACE_ID;

  return {
    isEmpty: params.get('empty') === '1',
    isAdmin: params.get('admin') === '1',
    todayPlaceId: today === 'no' ? null : today,
  };
};

export const writeTestSession = ({
  isEmpty,
  isAdmin,
  todayPlaceId,
}: ITestSessionOptions): void => {
  const params = new URLSearchParams({
    empty: isEmpty ? '1' : '0',
    admin: isAdmin ? '1' : '0',
    today: todayPlaceId ?? 'no',
  });
  document.cookie = `${TEST_SESSION_COOKIE}=${encodeURIComponent(params.toString())}; path=/; samesite=lax`;
};

export const clearTestSession = (): void => {
  document.cookie = `${TEST_SESSION_COOKIE}=; path=/; max-age=0`;
};
