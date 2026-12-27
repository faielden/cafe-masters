import Image from 'next/image';
import { cn } from '@/lib/cn';
import { IMAGE_PATHS } from '@/lib/paths';
import '@/app/card-styles.css';

export interface ISealedPack {
  /** 카페 이름. 뜯기는 위쪽 띠에 적습니다. 없으면 이름 없는 팩입니다 */
  name?: string;
  /** 위치를 몰라 열 수 있는지 알 수 없습니다 */
  isDimmed?: boolean;
  /** 카페가 200m 밖에 있어 지금은 열 수 없습니다 */
  isAway?: boolean;
}

/** 아직 뜯지 않은 팩. 카드와 크기가 같아 같은 포켓에 꽂힙니다 */
export default function SealedPack({
  name,
  isDimmed = false,
  isAway = false,
}: ISealedPack) {
  return (
    <div className="cafe-card-frame">
      <div
        className={cn(
          'sealed-pack',
          isAway && 'sealed-pack-away',
          isDimmed && 'sealed-pack-dimmed',
        )}
      >
        {/* 8KB 무손실 도트 그림이라 다시 압축하면 경계가 번지기만 합니다 */}
        <Image
          src={IMAGE_PATHS.PACK_FRONT}
          alt={name ? '' : '뜯지 않은 카드팩'}
          fill
          unoptimized
          className="object-fill"
        />
        {name && <p className="sealed-pack-name">{name}</p>}
      </div>
    </div>
  );
}
