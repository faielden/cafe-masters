-- 롤백: 사진 저장소의 조회 정책을 이전으로 되돌립니다(장애 대응용)
begin;

set local lock_timeout = '3s';

drop policy "Users can view their own uploads" on storage.objects;

create policy "all_user_crud sjem6m_0" on storage.objects
  for select to public
  using (bucket_id = 'cafe masters');

commit;
