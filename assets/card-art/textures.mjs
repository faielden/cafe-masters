/**
 * 별점 광택의 무늬를 원본에서 줄여 만듭니다.
 *
 *   node assets/card-art/textures.mjs
 *
 * 컬렉션은 카드를 한 번에 많이 그리므로 정지 이미지를 쓰고,
 * 크게 보는 카드에서만 반짝이 무늬를 애니메이션 파일로 바꿉니다(app/card-styles.css).
 */
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const toPath = name =>
  fileURLToPath(
    new URL(`../../public/image/card-style/${name}`, import.meta.url),
  );

/** 36프레임 가운데 반짝임이 가장 고르게 퍼진 프레임 */
const SPARKLES_STILL_PAGE = 8;

const jobs = {
  'gloss_sparkles.webp': sharp(toPath('texture_sparkles.webp'), {
    page: SPARKLES_STILL_PAGE,
  }).webp({ quality: 80 }),
  'gloss_sparkles_motion.webp': sharp(toPath('texture_sparkles.webp'), {
    animated: true,
  })
    .resize(420)
    .webp({ quality: 50, effort: 6 }),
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
