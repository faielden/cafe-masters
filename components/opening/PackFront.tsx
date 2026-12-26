import Image from 'next/image';
import { cn } from '@/lib/cn';
import { IMAGE_PATHS } from '@/lib/paths';
import '@/app/card-styles.css';

export interface IPackFront {
  /** 위치를 몰라 뜯을 수 있는지 알 수 없습니다 */
  isDimmed?: boolean;
  /** 카페가 200m 밖에 있어 지금은 뜯을 수 없습니다 */
  isAway?: boolean;
}

/** 크게 보는 팩. 카드 크기에 맞춘 SealedPack과 달리 인쇄면의 원래 비율이고 이름이 없습니다 */
export default function PackFront({
  isDimmed = false,
  isAway = false,
}: IPackFront) {
  return (
    <div className="@container">
      <div
        className={cn(
          'sealed-pack',
          isAway && 'sealed-pack-away',
          isDimmed && 'sealed-pack-dimmed',
        )}
        /* 카드 크기를 정한 .sealed-pack의 값을 덮습니다. 유틸리티 클래스는 그 규칙보다 약합니다 */
        style={{
          height: 'auto',
          aspectRatio: '1024 / 1373',
          boxShadow: '0 12px 16px rgba(10, 14, 26, .42)',
        }}
      >
        <Image
          src={IMAGE_PATHS.PACK_FRONT}
          alt="뜯지 않은 카드팩"
          fill
          unoptimized
          loading="eager"
          fetchPriority="high"
        />
      </div>
    </div>
  );
}
