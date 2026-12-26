import Image from 'next/image';
import { cn } from '@/lib/cn';
import { formatRegion } from '@/utils/shared/card';
import { formatCollectedDate } from '@/utils/shared/date';
import { getGlossClass, getMaterialClass } from '@/utils/shared/material';
import '@/app/card-styles.css';

export interface ICafeCard {
  name: string;
  /** 카드의 날짜(ISO). 표시할 날을 정하는 것은 getCardDate입니다 */
  date: string;
  address: string;
  /** 추첨된 재질. 미개봉이면 이 컴포넌트 대신 SealedPack을 씁니다 */
  material: string;
  /** 없거나 0이면 광택과 별을 그리지 않습니다 */
  ratings?: number | null;
  /** 사용자가 올린 사진. 없으면 칸도 없습니다 */
  image?: string | null;
  /**
   * 띠에 적는 것
   * @description region은 날짜와 지역, rating은 날짜와 별점입니다.
   * date(날짜만)와 none은 아주 작은 카드용이라 이름도 그리지 않습니다.
   */
  band?: 'region' | 'rating' | 'date' | 'none';
  /** 별점이 있으면 깜빡입니다. 애니메이션 파일이 커서 크게 보는 카드에만 켭니다 */
  isAnimated?: boolean;
}

const BAND_CLASSES = {
  region: '',
  rating: 'cafe-card-rating',
  date: 'cafe-card-date',
  none: '',
} as const;

/**
 * 뽑은 카드의 앞면
 * @description 폭은 부모 칸을 따르고 글자와 여백이 함께 커집니다.
 * 표시만 합니다. 누르는 동작은 부모가 button으로 감쌉니다.
 */
export default function CafeCard({
  name,
  date,
  address,
  material,
  ratings,
  image,
  band = 'region',
  isAnimated = false,
}: ICafeCard) {
  const hasName = band === 'region' || band === 'rating';
  const [year, month, day] = formatCollectedDate(date).split('.');

  return (
    <div className="cafe-card-frame">
      <div
        className={cn(
          'cafe-card',
          getMaterialClass(material),
          BAND_CLASSES[band],
        )}
      >
        <i aria-hidden className={cn('card-gloss', getGlossClass(ratings))} />
        {isAnimated && (
          <i
            aria-hidden
            className={cn('card-twinkle', !!ratings && 'card-twinkle-on')}
          />
        )}

        {hasName && <p className="cafe-card-name">{name}</p>}

        {image && (
          <div
            className={cn(
              'cafe-card-photo',
              band === 'none' && 'cafe-card-photo-full',
            )}
          >
            <Image
              src={image}
              alt={`${name} 사진`}
              fill
              sizes={isAnimated ? '340px' : '160px'}
              className="object-cover"
            />
          </div>
        )}

        {band !== 'none' && (
          <div className="cafe-card-band">
            <time dateTime={date}>
              {band === 'rating'
                ? `${year.slice(2)}.${month}.${day}`
                : `${month}.${day}`}
            </time>
            {band === 'region' && (
              <span>
                {year} {formatRegion(address)}
              </span>
            )}
            {band === 'rating' && !!ratings && (
              <span>
                <span className="sr-only">별점 </span>★{ratings}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
