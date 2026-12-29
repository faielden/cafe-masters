import Button from '@/components/shared/Button';
import Pocket from '@/components/shared/card/Pocket';
import StateMessage from '@/components/shared/StateMessage';
import { APP_PATHS } from '@/lib/paths';
import { replacePath } from '@/utils/shared/navigation';

export interface ICardFallback {
  isPending: boolean;
  isError: boolean;
  onRetryAction: () => void;
}

/** 주소의 카드를 보여 줄 수 없을 때. 방금 뽑은 카드는 목록을 다시 읽을 때까지 기다립니다 */
export default function CardFallback({
  isPending,
  isError,
  onRetryAction,
}: ICardFallback) {
  if (isPending) return <BigPocketSkeleton />;

  if (isError)
    return (
      <StateMessage
        title="카드를 불러오지 못했습니다"
        onRetryAction={onRetryAction}
      />
    );

  return (
    <StateMessage
      title="카드를 찾을 수 없습니다"
      description="주소가 잘못됐거나 다른 계정의 카드입니다"
    >
      <Button
        variant="line"
        text="컬렉션으로"
        onClick={() => replacePath(APP_PATHS.COLLECTION)}
      />
    </StateMessage>
  );
}

/** 큰 카드가 놓일 자리 */
export function BigPocketSkeleton() {
  return (
    <div
      role="status"
      className="mx-auto w-full max-w-[408px] animate-pulse px-[22px] pt-1 motion-reduce:animate-none"
    >
      <span className="sr-only">카드를 불러오는 중</span>
      <Pocket className="rounded-[14px] pt-4 pb-5">
        <div className="mx-auto aspect-[10/14] w-[205px]" />
      </Pocket>
    </div>
  );
}
