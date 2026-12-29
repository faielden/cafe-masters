'use client';

import { useEffect, useState } from 'react';
import { notFound } from 'next/navigation';
import { TEST_COORDS } from '@/app/test/session/fixtures';
import {
  clearTestSession,
  DEFAULT_TODAY_PLACE_ID,
  readTestSession,
  writeTestSession,
} from '@/app/test/session/options';
import { TEST_SESSION_PATH_KEY } from '@/app/test/session/TestSession';
import Button from '@/components/shared/Button';
import InputField from '@/components/shared/InputField';
import { APP_PATHS } from '@/lib/paths';
import { useUserStore } from '@/stores/user';

const START_PATHS = [
  { path: APP_PATHS.COLLECT, label: '수집' },
  { path: APP_PATHS.COLLECTION, label: '컬렉션' },
  { path: APP_PATHS.MAP, label: '지도' },
  { path: APP_PATHS.PROFILE, label: '프로필' },
];

/**
 * 로그인한 화면을 고정 데이터로 보는 시험 라우트. 배포 환경에서는 404입니다
 * @description 켜 두면 이 브라우저의 앱 화면 전체가 가짜 사용자로 보이고, 새로고침해도 유지됩니다.
 * 저장 버튼은 눌러도 요청을 보내지 않고 실패합니다. 다 쓰면 '끝내기'를 누릅니다.
 */
export default function TestSessionPage() {
  const resetUser = useUserStore(state => state.resetUser);

  const [isEmpty, setIsEmpty] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [today, setToday] = useState(DEFAULT_TODAY_PLACE_ID);

  /* 카드 상세를 새로고침하면 next.config.ts가 ?to=와 함께 이리로 보냅니다.
     서버에는 로그인한 사용자가 없어 상세를 바로 열 수 없으므로 목록을 연 후 주소를 바꿉니다 */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const to = params.get('to');
    if (!to || !readTestSession()) return;

    /* ?overlay=처럼 원래 주소에 있던 쿼리도 함께 옵니다 */
    params.delete('to');
    sessionStorage.setItem(
      TEST_SESSION_PATH_KEY,
      params.size ? `${to}?${params}` : to,
    );
    window.location.replace(APP_PATHS.COLLECTION);
  }, []);

  if (process.env.NODE_ENV === 'production') notFound();

  const handleStart = (path: string) => {
    writeTestSession({ isEmpty, isAdmin, todayPlaceId: today.trim() || null });
    window.location.assign(path);
  };

  const handleEnd = () => {
    clearTestSession();
    resetUser();
    window.location.reload();
  };

  return (
    <div className="mx-auto flex max-w-[390px] flex-col gap-5 px-5 py-10">
      <h1 className="text-[21px] font-bold">시험 세션</h1>

      <label className="flex min-h-11 items-center gap-2">
        <input
          type="checkbox"
          checked={isEmpty}
          onChange={event => setIsEmpty(event.target.checked)}
        />
        카드와 북마크 0장
      </label>
      <label className="flex min-h-11 items-center gap-2">
        <input
          type="checkbox"
          checked={isAdmin}
          onChange={event => setIsAdmin(event.target.checked)}
        />
        관리자
      </label>
      <InputField
        label="오늘 수집한 카페의 장소 ID (비우면 오늘 수집하지 않음)"
        disabled={false}
        value={today}
        onChange={event => setToday(event.target.value)}
      />

      <p className="text-sm text-ink-muted">
        시험 위치: 위도 {TEST_COORDS.lat}, 경도 {TEST_COORDS.lng}
      </p>

      {START_PATHS.map(({ path, label }) => (
        <Button
          key={path}
          variant="line"
          text={`${label}에서 시작`}
          onClick={() => handleStart(path)}
        />
      ))}
      <Button variant="ghost" text="끝내기" onClick={handleEnd} />
    </div>
  );
}
