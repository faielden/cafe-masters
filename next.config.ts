import { NextConfig } from 'next';
import withPWA from 'next-pwa';

const pwaConfig = withPWA({
  dest: 'public',
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === 'development',
});

const nextConfig: NextConfig = {
  /* 켜 두면 next dev가 시작할 때마다 AGENTS.md를 만들고 고칩니다. 이 저장소의 규칙은 .claude/에 있습니다 */
  agentRules: false,
  experimental: {
    turbopackFileSystemCacheForDev: true,
    agentUpgrade: false,
  },
  turbopack: {},
  reactCompiler: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    qualities: [75, 100],
    dangerouslyAllowSVG: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'postfiles.pstatic.net',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'blogfiles.pstatic.net',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'via.placeholder.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'vsemazasjbizehcambul.supabase.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
    ],
  },
  compress: true,
  /* 이미 공유한 옛 주소를 새 화면으로 잇습니다. 쿼리(?name=)는 그대로 넘어갑니다.
     영구 이동으로 두면 브라우저가 기억해, 배포를 되돌렸을 때 옛 화면을 열 수 없습니다 */
  redirects: async () =>
    [
      { source: '/search', destination: '/map/search' },
      { source: '/search/detail/:id', destination: '/map/detail/:id' },
      { source: '/bookmark', destination: '/map?layer=bookmark' },
      { source: '/bookmark/detail/:id', destination: '/map/detail/:id' },
      { source: '/recommendation', destination: '/map?layer=recommendation' },
      { source: '/recommendation/detail/:id', destination: '/map/detail/:id' },
      /* 시험 세션(/test/session)에서 카드 상세를 새로고침할 때. 배포본에는 없습니다 */
      ...(process.env.NODE_ENV === 'development'
        ? [
            {
              source: '/collection/detail/:path*',
              has: [{ type: 'cookie' as const, key: 'testSession' }],
              destination: '/test/session?to=/collection/detail/:path*',
            },
          ]
        : []),
    ].map(redirect => ({ ...redirect, permanent: false })),
  webpack: (
    config,
    { isServer }: { isServer: boolean },
  ) => {
    if (!isServer && config.resolve) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        'chrome-aws-lambda': false,
        'puppeteer-core': false,
      };
    }

    if (config.module) {
      if (!config.module.rules) config.module.rules = [];

      config.module.rules.push({
        test: /\.node$/,
        use: 'node-loader',
      });

      config.module.rules.push({
        test: /\.svg$/,
        issuer: /\.[jt]sx?$/,
        use: ['@svgr/webpack'],
      });
    }

    config.optimization.moduleIds = 'deterministic';
    config.optimization.chunkIds = 'deterministic';

    return config;
  },
};

export default pwaConfig(nextConfig);