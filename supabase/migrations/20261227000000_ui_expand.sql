-- UI 재설계: 확장 (하위 호환, 새 앱 배포 전 적용)
-- 근거: ui-redesign-requirements.md REQ-80·82, POL-08
-- 지금 운영 중인 앱은 이 변경 후에도 그대로 동작합니다.
begin;

-- 새 기록은 코멘트 한 칸만 받으므로 좋은 점·아쉬운 점의 필수 조건을 해제 (REQ-80)
alter table public.collection
  alter column pros drop not null,
  alter column cons drop not null;

-- 이름표 캐릭터 (REQ-71·80)
alter table public."user"
  add column avatar text not null default 'explorer',
  add constraint user_avatar_check check (
    avatar in (
      'explorer',
      'swordsman',
      'poodle',
      'artist',
      'influencer',
      'rider',
      'barista',
      'developer'
    )
  );

-- 관리용 함수의 실행 역할을 한정 (REQ-82)
revoke execute on function public.sync_auth_users_to_user_table()
  from public, anon, authenticated;

commit;
