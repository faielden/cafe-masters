/**
 * 별점 광택을 숫자로 확인합니다. 화면과 같은 app/card-styles.css를 그려서 잽니다.
 *
 *   node assets/card-art/measure-gloss.mjs [재질 ...]
 *   WEBKIT=1 node assets/card-art/measure-gloss.mjs   # 'Chrome / WebKit'으로 나란히
 *
 * WEBKIT에 실행 파일의 경로를 적으면 그것을 씁니다. Safari는 투명도가 섞인 color-dodge를
 * 다르게 계산하므로, 광택의 구조를 고치면 두 엔진을 함께 잽니다.
 *
 * 1. 이웃한 점수의 평균 색 차이(CIE76 ΔE). 기준은 0→1점 1.0 이상, 이후 단계마다 2.5 이상입니다
 * 2. 이름이 놓이는 자리의 글자 대비(아래 5% 값). 기준은 4.5 이상입니다
 * 3. 크게 보는 카드의 깜빡임. 시간에 따라 밝기(L*)가 10 이상 바뀌는 픽셀의 비율입니다
 */
import { readFile } from 'node:fs/promises';
import { chromium, webkit } from '@playwright/test';
import sharp from 'sharp';

const ALL = [
  'obsidian',
  'amethyst',
  'emerald',
  'gold',
  'amber',
  'mica',
  'labradorite',
  'archive',
];
const args = process.argv.slice(2);
const MATERIALS = args.length > 0 ? args : ALL;
const LEVELS = [0, 1, 2, 3, 4, 5];

const WIDTH = 150;
const HEIGHT = 210;
const GAP = 10;
const MOTION = '/image/card-style/gloss_sparkles_motion.webp';
const IMAGES = [
  MOTION,
  '/image/card-style/gloss_sparkles.webp',
  '/image/card-style/gloss_foil.webp',
  '/image/card-style/gloss_diagonal.webp',
  '/image/card-style/material_labradorite.webp',
  '/image/card-style/texture_ancient.avif',
];
/** 36프레임 가운데 고르게 뽑아 잽니다 */
const FRAMES = Array.from({ length: 12 }, (_, index) => index * 3);

const root = new URL('../../', import.meta.url);

const renderPage = isAnimated => `
  <link rel="stylesheet" href="/card-styles.css" />
  <style>
    body { margin: 0; }
    *, ::before, ::after { box-sizing: border-box; }
    .row { display: flex; gap: ${GAP}px; margin-bottom: ${GAP}px; }
    .cafe-card-frame { width: ${WIDTH}px; }
    .cafe-card { border-radius: 0; box-shadow: none; }
    .cafe-card::after { content: none; }
  </style>
  ${MATERIALS.map(
    material =>
      `<div class="row">${LEVELS.map(
        level => `
      <div class="cafe-card-frame">
        <div class="cafe-card card-base-${material}">
          <i class="card-gloss card-gloss-${level} ${isAnimated ? 'card-gloss-animated' : ''}"></i>
        </div>
      </div>`,
      ).join('')}</div>`,
  ).join('')}`;

const toLinear = value => {
  const channel = value / 255;
  return channel <= 0.04045
    ? channel / 12.92
    : ((channel + 0.055) / 1.055) ** 2.4;
};
const LINEAR = Float64Array.from({ length: 256 }, (_, value) =>
  toLinear(value),
);
const luminance = (r, g, b) =>
  0.2126 * LINEAR[r] + 0.7152 * LINEAR[g] + 0.0722 * LINEAR[b];

const toLab = (r, g, b) => {
  const [lr, lg, lb] = [LINEAR[r], LINEAR[g], LINEAR[b]];
  const curve = t => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const x = curve((0.4124 * lr + 0.3576 * lg + 0.1805 * lb) / 0.95047);
  const y = curve(0.2126 * lr + 0.7152 * lg + 0.0722 * lb);
  const z = curve((0.0193 * lr + 0.1192 * lg + 0.9505 * lb) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
};

/** 카드 한 장의 픽셀을 잘라 옵니다. 영역은 카드 폭을 1로 본 비율입니다 */
const crop = async (image, row, column, [left, top, width, height]) => {
  const { data } = await sharp(image)
    .extract({
      left: Math.round(column * (WIDTH + GAP) + left * WIDTH),
      top: Math.round(row * (HEIGHT + GAP) + top * WIDTH),
      width: Math.round(width * WIDTH),
      height: Math.round(height * WIDTH),
    })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return data;
};
const BODY = [0.06, 0.06, 0.88, 1.28];
const NAME = [0.08, 0.08, 0.84, 0.3];

const { WEBKIT } = process.env;
const browsers = await Promise.all([
  chromium.launch({ channel: 'chrome' }),
  ...(WEBKIT
    ? [webkit.launch(WEBKIT === '1' ? {} : { executablePath: WEBKIT })]
    : []),
]);

/** 애니메이션 파일은 재생 시점을 고를 수 없으므로, 프레임을 낱장으로 풀어 끼워 넣습니다 */
const capture = async (browser, frame) => {
  const page = await browser.newPage({
    viewport: {
      width: LEVELS.length * (WIDTH + GAP),
      height: MATERIALS.length * (HEIGHT + GAP),
    },
  });

  await page.route('**/*', async route => {
    const { pathname } = new URL(route.request().url());

    if (pathname === '/')
      return route.fulfill({
        contentType: 'text/html',
        body: renderPage(frame !== undefined),
      });

    if (pathname === MOTION)
      return route.fulfill({
        contentType: 'image/png',
        body: await sharp(await readFile(new URL(`public${MOTION}`, root)), {
          page: frame,
        })
          .png()
          .toBuffer(),
      });

    return route.fulfill({
      contentType: pathname.endsWith('.css') ? 'text/css' : undefined,
      body: await readFile(
        new URL(
          pathname === '/card-styles.css'
            ? 'app/card-styles.css'
            : `public${pathname}`,
          root,
        ),
      ),
    });
  });

  await page.goto('http://card-art.local/');
  /* 배경 이미지가 다 그려지기 전에 찍으면 무늬가 빠진 화면이 섞입니다 */
  await page.evaluate(async sources => {
    await Promise.all(
      sources.map(async src => {
        const image = new Image();
        image.src = src;
        await image.decode();
      }),
    );
    await new Promise(resolve =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    );
  }, IMAGES);
  /* Chrome은 큰 이미지를 거칠게 줄여 먼저 그린 후 다시 그립니다 */
  await page.waitForTimeout(500);
  const colors = await page.evaluate(() =>
    [...document.querySelectorAll('.row')].map(row =>
      getComputedStyle(row.querySelector('.cafe-card'))
        .color.match(/\d+/g)
        .slice(0, 3)
        .map(Number),
    ),
  );
  const image = await page.screenshot();
  await page.close();
  return { image, colors };
};

const measureDelta = (still, row) =>
  Promise.all(LEVELS.map(level => crop(still.image, row, level, BODY))).then(
    cards =>
      LEVELS.slice(1).map(level => {
        const [before, after] = [cards[level - 1], cards[level]];
        let sum = 0;
        for (let i = 0; i < after.length; i += 3) {
          const p = toLab(before[i], before[i + 1], before[i + 2]);
          const q = toLab(after[i], after[i + 1], after[i + 2]);
          sum += Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
        }
        const delta = sum / (after.length / 3);
        return `${delta.toFixed(1)}${delta < (level === 1 ? 1 : 2.5) ? '(미달)' : ''}`;
      }),
  );

const measureContrast = (still, row) => {
  const text = luminance(...still.colors[row]);

  return Promise.all(
    LEVELS.map(async level => {
      const pixels = await crop(still.image, row, level, NAME);
      const ratios = [];
      for (let i = 0; i < pixels.length; i += 3) {
        const back = luminance(pixels[i], pixels[i + 1], pixels[i + 2]);
        ratios.push(
          (Math.max(back, text) + 0.05) / (Math.min(back, text) + 0.05),
        );
      }
      const low = ratios.sort((a, b) => a - b)[
        Math.floor(ratios.length * 0.05)
      ];
      return `${low.toFixed(1)}${low < 4.5 ? '(미달)' : ''}`;
    }),
  );
};

const measureTwinkle = (frames, row) =>
  Promise.all(
    LEVELS.slice(1).map(async level => {
      const series = await Promise.all(
        frames.map(({ image }) => crop(image, row, level, BODY)),
      );
      let twinkling = 0;
      for (let i = 0; i < series[0].length; i += 3) {
        const lightness = series.map(
          pixels => toLab(pixels[i], pixels[i + 1], pixels[i + 2])[0],
        );
        if (Math.max(...lightness) - Math.min(...lightness) >= 10) twinkling++;
      }
      return `${((twinkling / (series[0].length / 3)) * 100).toFixed(1)}%`;
    }),
  );

const results = await Promise.all(
  browsers.map(async browser => {
    const [still, ...frames] = await Promise.all([
      capture(browser),
      ...FRAMES.map(frame => capture(browser, frame)),
    ]);

    return Promise.all(
      MATERIALS.map((_, row) =>
        Promise.all([
          measureDelta(still, row),
          measureContrast(still, row),
          measureTwinkle(frames, row),
        ]),
      ),
    );
  }),
);

const printTable = (title, columns, index) => {
  console.log(`\n${title}\n`);
  console.log(`| 재질 | ${columns.join(' | ')} |`);
  console.log(`| --- |${' --- |'.repeat(columns.length)}`);
  MATERIALS.forEach((material, row) => {
    const cells = columns.map((_, column) =>
      results.map(engine => engine[row][index][column]).join(' / '),
    );
    console.log(`| ${material} | ${cells.join(' | ')} |`);
  });
};

printTable(
  '이웃한 점수의 평균 색 차이(ΔE)',
  ['0→1', '1→2', '2→3', '3→4', '4→5'],
  0,
);
printTable(
  '이름 자리의 글자 대비(아래 5%)',
  LEVELS.map(level => `${level}점`),
  1,
);
printTable(
  '깜빡임(밝기가 10 이상 바뀌는 픽셀)',
  LEVELS.slice(1).map(level => `${level}점`),
  2,
);

await Promise.all(browsers.map(browser => browser.close()));
