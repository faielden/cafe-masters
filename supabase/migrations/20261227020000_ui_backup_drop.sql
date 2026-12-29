-- UI 재설계: 코멘트 백업 삭제 (축소를 적용하고 30일이 지난 후, 창업자 승인을 받아 적용)
-- 근거: ui-redesign-diagnosis.md DEC-42, 처리방침 3번 '백업'
-- 전제: 20261227010000_ui_contract.sql이 적용돼 있고, 되돌릴 일이 없음
-- 백업 삭제는 되돌릴 수 없습니다. 적용한 후에는 축소의 롤백도 쓸 수 없습니다
begin;

-- 5초 안에 잠그지 못하면 스스로 취소합니다
set local lock_timeout = '5s';

-- 1. 검사. 하나라도 어긋나면 아무것도 지우지 않습니다
do $$
declare
  last_backed_up_at timestamptz;
begin
  -- 옛 컬럼이 있으면 축소하기 전이거나 되돌린 상태이므로 백업이 아직 필요합니다
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'collection'
      and column_name in ('pros', 'cons')
  ) then
    raise exception '축소가 적용되지 않은 상태입니다. 백업을 지우지 않습니다';
  end if;

  -- 남은 파일을 한꺼번에 적용해도 방금 만든 백업을 지우지 않게 합니다
  select max(backed_up_at) into last_backed_up_at
  from backup.collection_notes_20261227;

  -- 줄이 없으면 시각도 없어 아래 비교가 통과해 버립니다
  if last_backed_up_at is null then
    raise exception '백업이 비어 있어 만든 시각을 알 수 없습니다. 확인한 후 직접 지웁니다';
  end if;

  if last_backed_up_at > now() - interval '30 days' then
    raise exception '백업한 지 30일이 지나지 않았습니다. %부터 지울 수 있습니다',
      to_char((last_backed_up_at + interval '30 days') at time zone 'Asia/Seoul', 'YYYY-MM-DD HH24:MI');
  end if;
end;
$$;

-- 2. 백업 삭제
drop table backup.collection_notes_20261227;

-- 3. 스키마가 비었으면 함께 삭제. 다른 백업이 있으면 남겨 둡니다
do $$
begin
  drop schema backup;
exception
  when dependent_objects_still_exist then
    raise notice 'backup 스키마에 다른 것이 있어 남겨 둡니다';
end;
$$;

commit;
