'use client';

import PrivacyPolicy from '@/components/profile/PrivacyPolicy';
import BottomSheet from '@/components/shared/BottomSheet';
import { useDocumentTitle } from '@/hooks/ui/useDocumentTitle';
import { usePathMatcher } from '@/hooks/ui/usePathMatcher';
import { APP_PATHS } from '@/lib/paths';
import { goBackOnce } from '@/utils/shared/navigation';

const TITLE = '개인정보 처리방침';

export interface IPrivacySheet {
  /** 뒤에 셸이 있는지. 회원가입 위에서 열면 없습니다 */
  hasShell: boolean;
}

/**
 * 처리방침 창(/privacy)
 * @description 프로필과 회원가입에서는 주소만 바꿔 열어 뒤의 화면과 적던 값이 남습니다. 주소를 바로 열면 뒤에 프로필이
 * 보입니다. 언제나 열려야 하는 문서라 파일을 나누지 않습니다. 나눈 파일을 받지 못하면 열리지 않습니다.
 */
export default function PrivacySheet({ hasShell }: IPrivacySheet) {
  const { isPrivacy, isProfile } = usePathMatcher();
  /* 주소를 바로 열었으면 닫은 후에도 메타데이터의 제목이 남으므로 뒤에 있던 프로필의 제목으로 바꿉니다 */
  useDocumentTitle(isPrivacy ? TITLE : isProfile ? '프로필' : null);

  return (
    <BottomSheet
      isOpen={isPrivacy}
      onCloseAction={() => goBackOnce(APP_PATHS.PROFILE)}
      title={TITLE}
      isCentered={!hasShell}
    >
      <PrivacyPolicy />
    </BottomSheet>
  );
}
