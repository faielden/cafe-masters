import { MetadataRoute } from 'next';
import { APP_PATHS } from '@/lib/paths';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://www.cafe-masters.com';

  const staticPages: MetadataRoute.Sitemap = [
    // 랜딩페이지
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    },
    // 수집
    {
      url: baseUrl + APP_PATHS.COLLECT,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    // 컬렉션
    {
      url: baseUrl + APP_PATHS.COLLECTION,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.7,
    },
    // 지도
    {
      url: baseUrl + APP_PATHS.MAP,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.8,
    },
    // 카페 이름으로 찾기
    {
      url: baseUrl + APP_PATHS.MAP_SEARCH(),
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.6,
    },
    // 개인정보 처리방침
    {
      url: baseUrl + APP_PATHS.PRIVACY,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ];

  return staticPages;
}