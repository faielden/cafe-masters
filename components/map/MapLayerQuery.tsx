'use client';

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { APP_PATHS } from '@/lib/paths';
import { useFilterStore } from '@/stores/filter';
import { replacePath } from '@/utils/shared/navigation';

/** 옛 북마크·추천 주소에서 온 ?layer=를 지도 필터에 한 번 반영하고 주소에서 뺍니다 */
export default function MapLayerQuery() {
  const layer = useSearchParams().get('layer');
  const showOnlyMapLayer = useFilterStore(state => state.showOnlyMapLayer);

  useEffect(() => {
    if (!layer) return;
    if (layer === 'bookmark' || layer === 'recommendation')
      showOnlyMapLayer(layer);
    replacePath(APP_PATHS.MAP);
  }, [layer, showOnlyMapLayer]);

  return null;
}
