import Button from '@/components/shared/Button';
import StateMessage from '@/components/shared/StateMessage';
import { APP_PATHS } from '@/lib/paths';

export default function NotFound() {
  return (
    <div className="flex min-h-dvh items-center bg-ground break-keep">
      <StateMessage
        title="페이지를 찾을 수 없습니다"
        description="주소가 바뀌었거나 없어진 페이지입니다."
      >
        <Button text="수집으로 가기" href={APP_PATHS.COLLECT} />
      </StateMessage>
    </div>
  );
}
