/**
 * 별점 광택의 무늬를 원본에서 줄여 만듭니다.
 *
 *   node assets/card-art/textures.mjs
 *
 * 광택의 무늬는 모두 정지 이미지입니다. 크게 보는 카드에만 깜빡이는 점(gloss_twinkle)을
 * 한 층 더 얹습니다(app/card-styles.css).
 */
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const toPath = name =>
  fileURLToPath(
    new URL(`../../public/image/card-style/${name}`, import.meta.url),
  );

/** 36프레임 가운데 반짝임이 가장 고르게 퍼진 프레임 */
const SPARKLES_STILL_PAGE = 8;

/** 이보다 어두운 곳은 검게 만듭니다. screen으로 얹으므로 검은 곳은 아래의 광택을 바꾸지 않습니다 */
const TWINKLE_FLOOR = 90;
/** 점의 밝기를 끌어올리는 배율. 아카이브처럼 밝은 재질은 더 밝아질 여유가 적어 끝까지 밝혀야 보입니다 */
const TWINKLE_GAIN = 3;

/** 반짝이 애니메이션에서 밝은 점만 흰색으로 남깁니다 */
const makeTwinkle = async () => {
  const { data, info } = await sharp(toPath('texture_sparkles.webp'), {
    animated: true,
  })
    .resize(420)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  for (let i = 0; i < data.length; i += info.channels) {
    const peak = Math.max(data[i], data[i + 1], data[i + 2]);
    const light = (peak - TWINKLE_FLOOR) / (255 - TWINKLE_FLOOR);
    data.fill(
      255 * Math.min(Math.max(light * TWINKLE_GAIN, 0), 1),
      i,
      i + info.channels,
    );
  }

  const { delay } = await sharp(toPath('texture_sparkles.webp'), {
    animated: true,
  }).metadata();

  return sharp(data, {
    raw: { ...info, pageHeight: info.pageHeight },
  }).webp({ quality: 50, effort: 6, delay, loop: 0 });
};

const jobs = {
  'gloss_sparkles.webp': sharp(toPath('texture_sparkles.webp'), {
    page: SPARKLES_STILL_PAGE,
  }).webp({ quality: 80 }),
  'gloss_twinkle.webp': await makeTwinkle(),
  'gloss_foil.webp': sharp(toPath('texture_foil.avif'))
    .resize(560)
    .greyscale()
    .webp({ quality: 60 }),
  'gloss_diagonal.webp': sharp(toPath('holo_diagonal.gif'), { page: 0 })
    .flatten({ background: '#000' })
    .webp({ quality: 80 }),
};

await Promise.all(
  Object.entries(jobs).map(async ([name, image]) => {
    const { size } = await image.toFile(toPath(name));
    console.log(`${name} ${Math.round(size / 1024)}KB`);
  }),
);
