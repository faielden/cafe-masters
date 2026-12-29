import { Metadata } from 'next';
import MapLayerQuery from '@/components/map/MapLayerQuery';

export const metadata: Metadata = {
  title: '지도',
  description: '모은 카페, 북마크, 추천 카페를 지도에서 확인해보세요.',
  alternates: {
    canonical: 'https://www.cafe-masters.com/map',
  },
};

export default function MapPage() {
  return <MapLayerQuery />;
}
