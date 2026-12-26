-- 롤백: 이전 정책으로 되돌립니다(보안상 권장하지 않음, 장애 대응용)
-- 되돌리면 로그인하지 않은 사람도 모든 사용자 행을 읽을 수 있고, 사용자가 자기 행을 관리자로 다시 만들 수 있습니다.
begin;

create policy "Users can view all nicknames" on public."user"
  for select to public using (true);
create policy "Users can create their own user record" on public."user"
  for insert to authenticated with check (auth.uid() = user_id);
create policy "Users can delete their own user record" on public."user"
  for delete to authenticated using (auth.uid() = user_id);

commit;
