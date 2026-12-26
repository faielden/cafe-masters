import { Bookmark, MapPin, ThumbsUp } from 'lucide-react';
import CafeCard from '@/components/shared/card/CafeCard';
import SealedPack from '@/components/shared/card/SealedPack';
import type { IPin, TPlaceFace } from '@/utils/kakao-map/pin';
import { getCardDate } from '@/utils/shared/card';

const LABELS: Record<TPlaceFace, string> = {
  card: '모은 카페',
  pack: '미개봉 팩이 있는 카페',
  bookmark: '북마크',
  recommendation: '추천',
  blank: '',
};

const ICONS = { bookmark: Bookmark, recommendation: ThumbsUp, blank: MapPin };

/** 목록에서 카페 앞에 놓는 표시. 지도의 핀과 같은 모양입니다 */
export default function PlaceMark({ pin }: { pin: IPin }) {
  const { place, face, card } = pin;

  const getMark = () => {
    if (face === 'card' && card)
      return (
        <CafeCard
          name={place.name}
          address={place.address}
          date={getCardDate(card)}
          material={card.material ?? ''}
          ratings={card.ratings}
          band="none"
        />
      );
    if (face === 'card' || face === 'pack')
      return <SealedPack name={undefined} />;

    const Icon = ICONS[face];
    return (
      <Icon
        aria-hidden
        strokeWidth={1.8}
        className="mx-auto size-6 text-ink-muted"
      />
    );
  };

  return (
    <div className="w-[30px]">
      {getMark()}
      {LABELS[face] && <span className="sr-only">{LABELS[face]}</span>}
    </div>
  );
}
