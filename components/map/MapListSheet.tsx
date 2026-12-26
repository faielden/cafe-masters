'use client';

import type { KeyboardEvent, Ref } from 'react';
import { LAYER_LABELS } from '@/components/map/MapLayers';
import MapList from '@/components/map/MapList';
import SheetHandle from '@/components/map/SheetHandle';
import { useMapPlaces } from '@/hooks/kakao-map/useMapPlaces';
import { useCurrentLocation } from '@/hooks/ui/useCurrentLocation';
import { useOverlay } from '@/hooks/ui/useOverlay';
import { cn } from '@/lib/cn';
import { useFilterStore, type TMapLayer } from '@/stores/filter';

export interface IMapListSheet {
  handleRef: Ref<HTMLButtonElement>;
}

/** 지도 아래의 손잡이와 목록(?overlay=places). 휴대폰에서만 씁니다 */
export default function MapListSheet({ handleRef }: IMapListSheet) {
  const { overlay, openOverlay, closeOverlay } = useOverlay();
  const { places, isPending } = useMapPlaces();
  const { coords } = useCurrentLocation();
  const mapLayers = useFilterStore(state => state.mapLayers);

  const isOpen = overlay === 'places';
  const layers = (Object.keys(mapLayers) as TMapLayer[]).filter(
    layer => mapLayers[layer],
  );

  const getTitle = () => {
    if (isPending) return '카페를 불러오는 중';
    if (layers.length === 1)
      return `${LAYER_LABELS[layers[0]]} ${places.length}곳`;
    return `${coords ? '가까운 카페' : '카페'} ${places.length}곳`;
  };

  const open = () => openOverlay('places');
  const handleSwipe = (direction: 'up' | 'down') => {
    if (direction === 'down') closeOverlay();
    else if (!isOpen) open();
  };
  const handleKeyDown = ({ key }: KeyboardEvent) => {
    if (key === 'Escape') closeOverlay();
  };

  return (
    <section
      aria-label="카페 목록"
      onKeyDown={handleKeyDown}
      className={cn(
        'pointer-events-auto mt-auto flex shrink-0 flex-col overflow-hidden rounded-t-[20px] bg-panel shadow-[0_-8px_26px_rgba(28,34,51,.18)] motion-safe:transition-[height] motion-safe:duration-200 motion-safe:ease-out',
        isOpen ? 'h-[min(500px,60dvh)]' : 'h-16',
      )}
    >
      <SheetHandle
        ref={handleRef}
        isExpanded={isOpen}
        onClick={isOpen ? closeOverlay : open}
        onSwipeAction={handleSwipe}
        className="h-16 px-[22px] pt-2"
      >
        <span className="text-lg font-bold tracking-[-.015em]">
          {getTitle()}
        </span>
        <span className="text-[15px] font-semibold text-ink-muted">
          {!isOpen ? '목록 보기' : coords ? '가까운 순' : '이름순'}
        </span>
      </SheetHandle>
      {isOpen && <MapList />}
    </section>
  );
}
