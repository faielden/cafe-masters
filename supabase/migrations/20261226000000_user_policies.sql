-- 사용자 테이블 접근을 본인 행으로 한정 (BUG-03·04, ui-redesign-diagnosis.md 10절)
-- 전제: 닉네임 중복을 다른 사용자의 행을 읽지 않고 UNIQUE 제약으로 판정하는 코드가 운영에 배포됨 (PR #149)
-- 사용자 행은 가입할 때 handle_new_user 트리거가 만듭니다. 앱에는 행을 만들거나 지우는 코드가 없습니다.
-- 남는 정책: 본인 행 조회, 본인 행 수정(admin 값은 바꿀 수 없음)
begin;

drop policy "Users can view all nicknames" on public."user"; -- SELECT (public, 모든 행)
drop policy "Users can create their own user record" on public."user"; -- INSERT (authenticated)
drop policy "Users can delete their own user record" on public."user"; -- DELETE (authenticated)

commit;
