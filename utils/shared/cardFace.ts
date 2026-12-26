import { IMAGE_PATHS } from '@/lib/paths';
import { formatRegion } from '@/utils/shared/card';
import { formatCollectedDate } from '@/utils/shared/date';
import { getMaterialClass, type DrawnMaterial } from '@/utils/shared/material';

/** 3D 카드의 앞면에 그리는 값. CafeCard에 넘기는 값과 같습니다 */
export interface ICardFace {
  name: string;
  /** 카드의 날짜(ISO) */
  date: string;
  address: string;
  material: DrawnMaterial;
}

const NAME_MAX_LINES = 2;

const loadImage = (src: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image();
    /* 이 설정이 없으면 다른 출처의 이미지를 그린 캔버스를 텍스처로 쓸 수 없습니다 */
    image.crossOrigin = 'anonymous';
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`이미지를 받지 못했습니다: ${src}`));
    image.src = src;
  });

/** next/font가 글꼴 이름을 바꾸므로 body의 변수에서 읽습니다 */
const getFontFamily = (variable: string): string =>
  getComputedStyle(document.body).getPropertyValue(variable);

/** 재질마다 다른 이름의 색. 화면 카드와 같은 클래스에서 읽습니다 */
const getNameColor = (material: DrawnMaterial): string => {
  const probe = document.createElement('i');
  probe.className = getMaterialClass(material);
  document.body.append(probe);
  const { color } = getComputedStyle(probe);
  probe.remove();
  return color;
};

/** 줄의 위쪽에서 글자의 기준선까지. CSS처럼 글자를 줄 높이의 가운데에 놓습니다 */
const getBaseline = (
  context: CanvasRenderingContext2D,
  lineHeight: number,
): number => {
  const { fontBoundingBoxAscent: ascent, fontBoundingBoxDescent: descent } =
    context.measureText('가');
  return (lineHeight - ascent - descent) / 2 + ascent;
};

/** 끝에 …를 붙이고, 넘치면 글자를 줄입니다 */
const addEllipsis = (
  context: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string => {
  const letters = [...text.trimEnd()];
  while (
    letters.length &&
    context.measureText(`${letters.join('')}…`).width > maxWidth
  )
    letters.pop();
  return `${letters.join('')}…`;
};

/**
 * 이름을 줄로 나눕니다
 * @description CafeCard와 같은 규칙입니다. 띄어쓰기와 붙임표 뒤에서만 줄을 바꾸고(word-break: keep-all),
 * 한 단어가 한 줄보다 길 때만 단어 안에서 자릅니다(overflow-wrap: anywhere).
 */
const wrapName = (
  context: CanvasRenderingContext2D,
  name: string,
  maxWidth: number,
): string[] => {
  const isFit = (line: string) =>
    context.measureText(line.trimEnd()).width <= maxWidth;
  const words = name.trim().match(/\S+?(?:-(?=[^\s\d])|\s+|$)/g) ?? [];

  const lines = words.reduce<string[]>(
    (wrapped, word) => {
      const line = wrapped[wrapped.length - 1];
      if (isFit(line + word)) return [...wrapped.slice(0, -1), line + word];

      const next = line ? [...wrapped, ''] : wrapped;
      for (const letter of word) {
        if (!isFit(next[next.length - 1] + letter)) next.push('');
        next[next.length - 1] += letter;
      }
      return next;
    },
    [''],
  );

  if (lines.length <= NAME_MAX_LINES) return lines;
  const shown = lines.slice(0, NAME_MAX_LINES);
  return [
    ...shown.slice(0, -1),
    addEllipsis(context, shown[NAME_MAX_LINES - 1], maxWidth),
  ];
};

/**
 * 재질 면 위에 이름 · 날짜 · 지역을 그립니다
 * @description 화면 카드(app/card-styles.css의 .cafe-card)와 같은 비율입니다. 1em은 폭의 1/10이고,
 * 아래의 숫자는 모두 그 파일의 값입니다. 고칠 때는 두 곳을 함께 고칩니다.
 * 재질 면은 같은 CSS를 찍은 이미지라 안쪽 테두리선까지 들어 있습니다(assets/card-art/bake.mjs).
 */
export const drawCardFace = async ({
  name,
  date,
  address,
  material,
}: ICardFace): Promise<HTMLCanvasElement> => {
  const pixelFont = getFontFamily('--font-dunggeunmo');
  const textFont = getFontFamily('--font-pretendard');
  const [year, month, day] = formatCollectedDate(date).split('.');
  const place = `${year} ${formatRegion(address)}`;

  const [image] = await Promise.all([
    loadImage(IMAGE_PATHS.CARD_ART(material)),
    /* 글꼴을 받지 못했으면 화면 카드처럼 대체 글꼴로 그립니다 */
    Promise.allSettled([
      document.fonts.load(`16px ${pixelFont}`, name),
      document.fonts.load(`550 16px ${textFont}`, place),
    ]),
  ]);

  const canvas = document.createElement('canvas');
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('카드 면을 그릴 수 없습니다.');

  context.drawImage(image, 0, 0);
  const em = canvas.width / 10;

  /* 이름. 여백의 em은 카드가 아니라 이름의 글자 크기입니다 */
  const nameSize = 1.13 * em;
  const nameLineHeight = 1.28 * nameSize;
  const nameLeft = 0.7 * nameSize;
  context.font = `${nameSize}px ${pixelFont}`;
  context.fillStyle = getNameColor(material);
  const nameBaseline = 0.72 * nameSize + getBaseline(context, nameLineHeight);
  wrapName(context, name, canvas.width - nameLeft * 2).forEach((line, index) =>
    context.fillText(line, nameLeft, nameBaseline + index * nameLineHeight),
  );

  /* 띠. 날짜와 지역은 기준선을 맞춥니다 */
  const lineHeight = 1.45;
  const daySize = 1.05 * em;
  const placeSize = 0.68 * em;
  const dayFont = `${daySize}px ${pixelFont}`;
  const placeFont = `550 ${placeSize}px ${textFont}`;

  context.font = placeFont;
  const placeAbove = getBaseline(context, lineHeight * placeSize);
  context.font = dayFont;
  const dayAbove = getBaseline(context, lineHeight * daySize);
  const above = Math.max(dayAbove, placeAbove);
  const below = Math.max(
    lineHeight * daySize - dayAbove,
    lineHeight * placeSize - placeAbove,
  );

  const bandLeft = 0.32 * em;
  const bandRight = canvas.width - bandLeft;
  const bandHeight = 0.2 * em + above + below + 0.24 * em;
  const bandTop = canvas.height - 0.9 * em - bandHeight;
  const bandBaseline = bandTop + 0.2 * em + above;
  context.fillStyle = '#fff';
  context.fillRect(bandLeft, bandTop, bandRight - bandLeft, bandHeight);

  const dayText = `${month}.${day}`;
  const dayLeft = bandLeft + 0.5 * em;
  const dayRight = dayLeft + context.measureText(dayText).width;
  context.fillStyle = '#1d2226';
  context.fillText(dayText, dayLeft, bandBaseline);

  const placeRight = bandRight - 0.5 * em;
  const placeMaxWidth = placeRight - dayRight - 0.2 * em;
  context.font = placeFont;
  context.letterSpacing = `${-0.01 * placeSize}px`;
  context.fillStyle = '#4b545b';
  context.textAlign = 'right';
  context.fillText(
    context.measureText(place).width > placeMaxWidth
      ? addEllipsis(context, place, placeMaxWidth)
      : place,
    placeRight,
    bandBaseline,
  );

  return canvas;
};
