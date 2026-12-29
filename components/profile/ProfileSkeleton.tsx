import Pocket from '@/components/shared/card/Pocket';
import ScreenHeader from '@/components/shared/ScreenHeader';
import { APP_PATHS } from '@/lib/paths';
import { goBack } from '@/utils/shared/navigation';

/** 화면의 코드를 받는 동안과 로그인을 확인하는 동안의 자리 */
export default function ProfileSkeleton() {
  return (
    <>
      <ScreenHeader
        title="프로필"
        onBackAction={() => goBack(APP_PATHS.COLLECTION)}
      />
      <div aria-busy className="px-[22px] pt-1">
        <Pocket className="rounded-[14px] p-[9px] pb-[11px]">
          <div className="h-[186px]" />
        </Pocket>
      </div>
    </>
  );
}
