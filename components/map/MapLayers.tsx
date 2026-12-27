'use client';

import { Bookmark, LayoutGrid, ThumbsUp } from 'lucide-react';
import Chip from '@/components/shared/Chip';
import { useMapPlaces } from '@/hooks/kakao-map/useMapPlaces';
import { useFilterStore, type TMapLayer } from '@/stores/filter';

export const LAYER_LABELS: Record<TMapLayer, string> = {
  collection: '모은 카페',
  bookmark: '북마크',
  recommendation: '추천',
};

const LAYERS = [
  { layer: 'collection', Icon: LayoutGrid },
  { layer: 'bookmark', Icon: Bookmark },
  { layer: 'recommendation', Icon: ThumbsUp },
] as const;

/** 지도에 보일 종류를 켜고 끄는 필터 */
export default function MapLayers() {
  const mapLayers = useFilterStore(state => state.mapLayers);
  const toggleMapLayer = useFilterStore(state => state.toggleMapLayer);
  const { counts, isPending } = useMapPlaces();

  return (
    <div
      role="group"
      aria-label="지도에 보일 카페"
      className="pointer-events-auto flex w-fit max-w-full gap-1.5 overflow-x-auto px-3 pt-1 pb-3 [scrollbar-width:none] md:px-4"
    >
      {LAYERS.map(({ layer, Icon }) => (
        <Chip
          key={layer}
          isOn={mapLayers[layer]}
          count={isPending ? undefined : counts[layer]}
          onClick={() => toggleMapLayer(layer)}
          className="shrink-0 gap-1 rounded-full pr-2.5 pl-2 text-sm shadow-[0_2px_8px_rgba(28,34,51,.16)] md:shadow-none"
        >
          <Icon aria-hidden strokeWidth={1.8} className="size-[17px]" />
          {LAYER_LABELS[layer]}
        </Chip>
      ))}
    </div>
  );
}
