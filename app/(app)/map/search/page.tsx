import { Metadata } from 'next';

export const metadata: Metadata = {
  title: '카페 이름으로 찾기',
  description: '이름으로 카페를 찾아보세요. 가까운 순으로 보여 드립니다.',
  alternates: {
    canonical: 'https://www.cafe-masters.com/map/search',
  },
};

export default function MapSearchPage() {
  return null;
}
