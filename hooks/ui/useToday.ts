import { useSyncExternalStore } from 'react';
import { formatCollectedDate } from '@/utils/shared/date';

const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * 60 * MINUTE_MS;
const KST_OFFSET_MS = 9 * 60 * MINUTE_MS;

const getMsUntilMidnight = (): number =>
  DAY_MS - ((Date.now() + KST_OFFSET_MS) % DAY_MS);

const subscribe = (onChange: () => void) => {
  let timer: ReturnType<typeof setTimeout>;

  /* 타이머는 기기가 잠든 시간만큼 늦어집니다. 창이 보이는 채로 잠들었다 깨면 visibilitychange도 오지 않으므로
     자정까지 한 번에 기다리지 않고 길어도 1분마다 확인합니다 */
  const check = () => {
    clearTimeout(timer);
    onChange();
    timer = setTimeout(check, Math.min(getMsUntilMidnight(), MINUTE_MS));
  };
  const checkWhenVisible = () => {
    if (document.visibilityState === 'visible') check();
  };

  check();
  document.addEventListener('visibilitychange', checkWhenVisible);
  return () => {
    clearTimeout(timer);
    document.removeEventListener('visibilitychange', checkWhenVisible);
  };
};

/**
 * 오늘 날짜(KST). 카드의 날짜와 같은 2026.10.10 형식입니다
 * @description 앱을 켜 둔 채 자정이 지나면 새 날짜로 다시 그립니다. 날짜가 같으면 다시 그리지 않습니다.
 * 서버와 hydration 동안에는 빈 글자입니다. 자정을 사이에 두고 서버와 브라우저의 날짜가 다를 수 있기 때문입니다.
 */
export const useToday = (): string =>
  useSyncExternalStore(
    subscribe,
    () => formatCollectedDate(new Date().toISOString()),
    () => '',
  );
