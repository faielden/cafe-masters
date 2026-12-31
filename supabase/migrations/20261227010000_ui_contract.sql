-- UI 재설계: 축소 (새 앱 운영 배포 확인 후, 창업자 승인을 다시 받아 적용)
-- 근거: ui-redesign-requirements.md REQ-81, POL-08
-- 전제: pros · cons · gender를 읽거나 쓰는 앱이 운영에 없음
-- 컬럼 삭제는 되돌릴 수 없습니다. 하나라도 어긋나면 전체가 취소됩니다.
begin;

-- 5초 안에 잠그지 못하면 스스로 취소합니다. 기다리는 동안 다른 조회까지 멈추지 않게 합니다
set local lock_timeout = '5s';

-- 백업부터 삭제까지 카드가 바뀌지 않게 막음
lock table public.collection in access exclusive mode;

-- 1. 원본 백업. 앱에서 읽을 수 없는 스키마에 둡니다
create schema if not exists backup;
revoke all on schema backup from public, anon, authenticated;

create table backup.collection_notes_20261227 as
select
  c.id,
  c.user_id,
  c.comment,
  c.pros,
  c.cons,
  -- 옮긴 직후의 코멘트. 되돌릴 때 사용자가 그 후에 고친 코멘트를 구분합니다
  case
    when t.pros is null and t.cons is null then c.comment
    else concat_ws(E'\n', t.comment, '좋은 점: ' || t.pros, '아쉬운 점: ' || t.cons)
  end as merged_comment,
  -- 30일이 지났는지 볼 때 씁니다(20261227020000_ui_backup_drop.sql)
  now() as backed_up_at
from public.collection c
-- 앞뒤 공백을 뺀 글. 공백만 있으면 글이 없는 것으로 봅니다
cross join lateral (
  select
    nullif(regexp_replace(c.comment, '^\s+|\s+$', '', 'g'), '') as comment,
    nullif(regexp_replace(c.pros, '^\s+|\s+$', '', 'g'), '') as pros,
    nullif(regexp_replace(c.cons, '^\s+|\s+$', '', 'g'), '') as cons
) t;

-- 카드의 기본 키가 (id, user_id)이므로 백업도 같게 하고, 연결할 때 둘 다 비교합니다
alter table backup.collection_notes_20261227 add primary key (id, user_id);
revoke all on table backup.collection_notes_20261227 from public, anon, authenticated;

-- 2. 적힌 글을 코멘트 뒤로 옮김
update public.collection c
set comment = b.merged_comment
from backup.collection_notes_20261227 b
where c.id = b.id
  and c.user_id = b.user_id
  and b.merged_comment is distinct from b.comment;

-- 3. 검사. 원래 코멘트로 시작하고 그 뒤에 두 글이 실제로 들어 있는 카드만 옮긴 것으로 셉니다
do $$
declare
  source_count integer;
  moved_count integer;
  too_long_count integer;
begin
  select count(*) into source_count
  from public.collection
  where pros ~ '\S' or cons ~ '\S';

  select count(*) into moved_count
  from public.collection c
  join backup.collection_notes_20261227 b on b.id = c.id and b.user_id = c.user_id
  cross join lateral (
    select
      coalesce(regexp_replace(b.comment, '^\s+|\s+$', '', 'g'), '') as comment,
      nullif(regexp_replace(c.pros, '^\s+|\s+$', '', 'g'), '') as pros,
      nullif(regexp_replace(c.cons, '^\s+|\s+$', '', 'g'), '') as cons
  ) t
  cross join lateral (
    select substr(c.comment, char_length(t.comment) + 1) as added
  ) m
  where (t.pros is not null or t.cons is not null)
    and starts_with(c.comment, t.comment)
    and (t.pros is null or strpos(m.added, '좋은 점: ' || t.pros) > 0)
    and (t.cons is null or strpos(m.added, '아쉬운 점: ' || t.cons) > 0);

  select count(*) into too_long_count
  from public.collection
  where char_length(comment) > 500;

  if source_count <> moved_count then
    raise exception '옮긴 카드 수가 다릅니다: 글이 있던 카드 %장, 옮긴 카드 %장', source_count, moved_count;
  end if;

  if too_long_count > 0 then
    raise exception '500자를 넘는 코멘트가 %장 있습니다', too_long_count;
  end if;
end;
$$;

-- 4. 함수에서 gender 제거. 컬럼보다 먼저 바꿔야 가입이 끊기지 않습니다
create or replace function public.handle_new_user()
 returns trigger
 language plpgsql
 security definer
as $function$
BEGIN
 INSERT INTO public."user" (user_id, admin, nickname, created_at)
 VALUES (
   NEW.id,
   false,
   NULL,  -- 회원가입 시 nickname 입력받음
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

  INSERT INTO public.user (user_id, admin, nickname)
  SELECT
    au.id,
    false AS admin,
    NULL AS nickname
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

-- 5. 컬럼 삭제. user_gender_check 제약도 함께 삭제됩니다
alter table public.collection
  drop column pros,
  drop column cons;

alter table public."user"
  drop column gender;

commit;
