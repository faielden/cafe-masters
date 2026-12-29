import type { Ref } from 'react';
import CollectLayout, {
  HERO_POCKET_CLASS,
} from '@/components/collect/CollectLayout';
import PackFront from '@/components/opening/PackFront';
import Pocket from '@/components/shared/card/Pocket';

export interface ICollectSkeleton {
  /** 지금 하는 일. 화면의 코드를 받는 동안에는 비웁니다 */
  label?: string;
  titleRef?: Ref<HTMLDivElement>;
}

/** 화면의 코드를 받거나 근처 카페를 찾는 동안 */
export default function CollectSkeleton({ label, titleRef }: ICollectSkeleton) {
  return (
    <CollectLayout
      title={label && '지금 있는 곳 근처'}
      hasActions={!!label}
      hero={
        <Pocket className={HERO_POCKET_CLASS}>
          <PackFront isDimmed />
        </Pocket>
      }
    >
      {label && (
        <div
          ref={titleRef}
          tabIndex={-1}
          role="status"
          className="mt-6 text-center text-base text-ink-muted outline-none"
        >
          {label}
        </div>
      )}
    </CollectLayout>
  );
}
