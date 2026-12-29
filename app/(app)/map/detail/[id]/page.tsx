import { Metadata } from 'next';

export interface IMapDetailPage {
  searchParams: Promise<{ name?: string | string[] }>;
}

export async function generateMetadata({
  searchParams,
}: IMapDetailPage): Promise<Metadata> {
  const { name } = await searchParams;

  return {
    title: typeof name === 'string' ? name : '카페',
    /* 카카오에서 받은 장소 정보라 검색 엔진에 색인하지 않습니다 */
    robots: { index: false },
  };
}

export default function MapDetailPage() {
  return null;
}
