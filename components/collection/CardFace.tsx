import CafeCard, { type ICafeCard } from '@/components/shared/card/CafeCard';
import SealedPack from '@/components/shared/card/SealedPack';
import type { ISupabaseCollectionCafe } from '@/types/supabase/collection';
import { getCardDate } from '@/utils/shared/card';

export interface ICardFace extends Pick<ICafeCard, 'band' | 'isAnimated'> {
  card: ISupabaseCollectionCafe;
}

/** 모은 카드의 앞면. 아직 열지 않았으면 팩입니다 */
export default function CardFace({ card, band, isAnimated }: ICardFace) {
  if (!card.material) return <SealedPack name={card.name} />;

  return (
    <CafeCard
      name={card.name}
      date={getCardDate(card)}
      address={card.address}
      material={card.material}
      ratings={card.ratings}
      image={card.image}
      band={band}
      isAnimated={isAnimated}
    />
  );
}
