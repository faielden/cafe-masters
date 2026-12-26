/**
 * 흑요석과 라브라도라이트의 바탕을 한 장으로 합치고, 3D 카드의 앞면을 화면 카드의 CSS 그대로 찍고,
 * 팩 인쇄면에서 앞면을 잘라 냅니다.
 *
 *   node assets/card-art/bake.mjs
 *
 * app/card-styles.css의 재질을 고쳤다면 다시 찍어 Storage에 올립니다.
 * 이미 올린 파일은 덮어쓰지 않습니다. 1년 동안 캐시되므로 경로의 버전을 올립니다
 * (lib/paths.ts의 CARD_ART).
 *
 * 이름 · 날짜 · 지역은 카드마다 다르므로 찍지 않고 웹이 위에 그립니다.
 * 모서리는 GLB의 메시가 자르므로 직사각형 그대로 둡니다.
 */
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const MATERIALS = [
  'mica',
  'amber',
  'gold',
  'emerald',
  'amethyst',
  'obsidian',
  'labradorite',
  'archive',
];

/* 재질의 결은 px 단위라 카드가 클수록 가늘어 보입니다. 화면에 놓이는 크기(폭 200px)로 그리고 4배로 찍습니다 */
const CARD_WIDTH = 200;
const SCALE = 4;

/* pack_art.png(2048x1485)의 왼쪽 절반이 앞면입니다. 위아래의 압착 실링은 뺍니다 */
const PACK_FRONT = { left: 0, top: 25, width: 1024, height: 1373 };

const root = new URL('../../', import.meta.url);
const toPath = name => fileURLToPath(new URL(name, import.meta.url));

const renderPage = (materials, head = '') => `
  <link rel="stylesheet" href="/app/card-styles.css" />
  <style>
    body { margin: 0; }
    *, ::before, ::after { box-sizing: border-box; }
    .cafe-card-frame { width: ${CARD_WIDTH}px; }
    .cafe-card { border-radius: 0; box-shadow: none; }
  </style>
  ${head}
  ${materials
    .map(
      material => `
    <div class="cafe-card-frame" id="${material}">
      <div class="cafe-card card-base-${material}"></div>
    </div>`,
    )
    .join('')}`;

/** 혼합이 엔진마다 다르게 그려져 한 장으로 합쳐 쓰는 재질. 원본은 이 폴더의 <재질>.css입니다 */
const COMPOSITED = ['labradorite', 'obsidian'];

/* 카드 면도 합친 이미지가 아니라 원본 CSS에서 찍습니다. 두 번 압축되지 않습니다 */
const SOURCES = COMPOSITED.map(
  material =>
    `<link rel="stylesheet" href="/assets/card-art/${material}.css" />`,
).join('');

const PAGES = {
  '/faces': renderPage(MATERIALS, SOURCES),
  /* 안쪽 테두리선은 화면 카드가 따로 그립니다 */
  '/composited': renderPage(
    COMPOSITED,
    `${SOURCES}<style>.cafe-card::after { content: none; }</style>`,
  ),
};

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ deviceScaleFactor: SCALE });

await page.route('**/*', async route => {
  const { pathname } = new URL(route.request().url());

  if (pathname in PAGES)
    return route.fulfill({ contentType: 'text/html', body: PAGES[pathname] });

  return route.fulfill({
    path: fileURLToPath(
      new URL(
        pathname.endsWith('.css') ? `.${pathname}` : `public${pathname}`,
        root,
      ),
    ),
  });
});

const bake = async (material, output) => {
  const png = await page.locator(`#${material}`).screenshot();
  const { width, height, size } = await sharp(png)
    .webp({ quality: 90 })
    .toFile(toPath(output));

  console.log(`${output} ${width}x${height} ${Math.round(size / 1024)}KB`);
};

await page.goto('http://card-art.local/composited');
for (const material of COMPOSITED)
  await bake(
    material,
    `../../public/image/card-style/material_${material}.webp`,
  );

await page.goto('http://card-art.local/faces');
for (const material of MATERIALS) await bake(material, `${material}.webp`);

await browser.close();

/* 도트 그림이라 손실 압축은 경계를 번지게 합니다 */
const pack = await sharp(toPath('../blender/pack_art.png'))
  .extract(PACK_FRONT)
  .webp({ lossless: true })
  .toFile(toPath('pack_front.webp'));

console.log(
  `pack_front.webp ${pack.width}x${pack.height} ${Math.round(pack.size / 1024)}KB`,
);
