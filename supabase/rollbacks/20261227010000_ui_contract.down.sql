-- 롤백: UI 재설계 축소. 확장(20261227000000)이 적용된 상태로 돌아갑니다
-- 성별은 백업하지 않았으므로 빈 값입니다(의도). 이전 앱은 성별을 다시 묻습니다
-- 백업 테이블은 지우지 않습니다. 축소를 다시 적용하려면 백업 테이블의 이름을 먼저 바꿉니다
-- 백업을 지운 후(20261227020000_ui_backup_drop.sql)에는 이 롤백을 쓸 수 없습니다. 적힌 글이 남아 있지 않습니다
begin;

-- 5초 안에 잠그지 못하면 스스로 취소합니다. 기다리는 동안 다른 조회까지 멈추지 않게 합니다
set local lock_timeout = '5s';

lock table public.collection in access exclusive mode;

alter table public.collection
  add column pros text,
  add column cons text;

alter table public."user"
  add column gender text,
  add constraint user_gender_check check (gender = any (array['male'::text, 'female'::text]));

create or replace function public.handle_new_user()
 returns trigger
 language plpgsql
 security definer
as $function$
BEGIN
 INSERT INTO public."user" (user_id, admin, nickname, gender, created_at)
 VALUES (
   NEW.id,
   false,
   NULL,  -- 회원가입 시 nickname 입력받음
   NULL,  -- 회원가입 시 gender 입력받음
   NOW()
 );
 RETURN NEW;
END;
$function$;

create or replace function public.sync_auth_users_to_user_table()
 returns table(total_auth_users integer, existing_users integer, new_users_synced integer, message text)
 language plpgsql
 security definer
as $function$
DECLARE
  auth_user_count INTEGER;
  existing_user_count INTEGER;
  synced_count INTEGER := 0;
BEGIN
  SELECT COUNT(*) INTO auth_user_count
  FROM auth.users;

  SELECT COUNT(*) INTO existing_user_count
  FROM public.user;

  INSERT INTO public.user (user_id, admin, nickname, gender)
  SELECT
    au.id,
    false AS admin,
    NULL AS nickname,
    NULL AS gender
  FROM auth.users au
  WHERE NOT EXISTS (
    SELECT 1
    FROM public.user u
    WHERE u.user_id = au.id
  )
  ON CONFLICT (user_id) DO NOTHING;

  GET DIAGNOSTICS synced_count = ROW_COUNT;

  RETURN QUERY SELECT
    auth_user_count,
    existing_user_count,
    synced_count,
    format(
      '✅ 동기화 완료: 총 %s명 중 %s명이 신규 동기화됨',
      auth_user_count,
      synced_count
    ) AS message;
END;
$function$;

-- 카드의 기본 키가 (id, user_id)이므로 둘 다 비교합니다
update public.collection c
set pros = b.pros,
    cons = b.cons
from backup.collection_notes_20261227 b
where c.id = b.id
  and c.user_id = b.user_id;

-- 옮긴 직후의 값 그대로인 코멘트만 되돌립니다. 그 후에 사용자가 고친 코멘트는 덮어쓰지 않습니다
update public.collection c
set comment = b.comment
from backup.collection_notes_20261227 b
where c.id = b.id
  and c.user_id = b.user_id
  and c.comment = b.merged_comment
  and b.merged_comment is distinct from b.comment;

commit;
