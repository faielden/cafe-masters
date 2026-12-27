-- 적용됨(2026-12-27). 다시 실행하지 않습니다
-- 사진 저장소에서 본인이 올린 파일만 조회하게 합니다
-- 번호는 뒤지만 20261227010000_ui_contract.sql, 20261227020000_ui_backup_drop.sql보다 먼저 적용했습니다
begin;
set local lock_timeout = '3s';
drop policy "all_user_crud sjem6m_0" on storage.objects;
create policy "Users can view their own uploads" on storage.objects
  for select to authenticated
  using (bucket_id = 'cafe masters' and owner_id = (select auth.uid()::text));
commit;
