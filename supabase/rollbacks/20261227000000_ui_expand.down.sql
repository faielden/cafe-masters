-- 롤백: UI 재설계 확장. avatar를 읽는 앱을 먼저 내린 후 적용합니다
-- 사용자가 고른 캐릭터는 복원하지 않습니다(의도)
begin;

grant execute on function public.sync_auth_users_to_user_table()
  to public, anon, authenticated;

alter table public."user"
  drop constraint user_avatar_check,
  drop column avatar;

-- 새 앱이 만든 카드는 두 컬럼이 비어 있으므로 빈 글자로 채운 후 필수 조건을 복원
update public.collection
set pros = coalesce(pros, ''),
    cons = coalesce(cons, '')
where pros is null
   or cons is null;

alter table public.collection
  alter column pros set not null,
  alter column cons set not null;

commit;
