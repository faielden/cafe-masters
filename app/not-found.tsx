import Button from '@/components/shared/Button';
import Sky from '@/components/shared/Sky';
import StateMessage from '@/components/shared/StateMessage';
import { APP_PATHS } from '@/lib/paths';

export default function NotFound() {
  return (
    <div className="on-backdrop relative isolate flex min-h-dvh items-center break-keep">
      <Sky className="fixed inset-x-0 top-0 -z-10 h-lvh" />
      <StateMessage
        title="페이지를 찾을 수 없습니다"
        description="주소가 바뀌었거나 없어진 페이지입니다."
      >
        <Button text="수집으로 가기" href={APP_PATHS.COLLECT} />
      </StateMessage>
    </div>
  );
}
