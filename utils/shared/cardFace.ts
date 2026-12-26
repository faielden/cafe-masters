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

/**
 * 이름을 화면 카드의 CSS로 놓아 보고, 브라우저가 나눈 줄과 글자색을 읽습니다
 * @description 줄을 바꾸는 자리(word-break: keep-all)가 브라우저마다 달라 직접 계산하면 화면 카드와 어긋납니다.
 */
const layOutName = (
  name: string,
  material: DrawnMaterial,
  em: number,
): { lines: string[]; color: string } => {
  const card = document.createElement('div');
  card.className = `cafe-card ${getMaterialClass(material)}`;
  card.style.cssText = `position: fixed; visibility: hidden; font-size: ${em}px`;

  const text = document.createElement('p');
  text.className = 'cafe-card-name';
  text.style.webkitLineClamp = 'none';
  text.textContent = name.trim().replace(/\s+/g, ' ');
  card.append(text);
  document.body.append(card);

  const range = document.createRange();
  const lines: string[] = [];
  let lineBottom = -Infinity;
  let offset = 0;
  for (const letter of text.textContent) {
    range.setStart(text.firstChild!, offset);
    offset += letter.length;
    range.setEnd(text.firstChild!, offset);
    /* 줄이 바뀐 자리에서는 상자가 두 줄에 하나씩 나올 수 있습니다. 글자는 마지막 상자에 있고,
       줄 끝의 띄어쓰기는 다음 줄에도 상자가 있어 줄을 가리는 데 쓰지 않습니다 */
    const box = [...range.getClientRects()].at(-1);
    if (letter !== ' ' && box && box.top >= lineBottom - em / 2) {
      lines.push('');
      lineBottom = box.bottom;
    }
    lines[lines.length - 1] += letter;
  }

  const { color } = getComputedStyle(text);
  card.remove();
  return { lines, color };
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

/**
 * 글자를 줄이고 끝에 …를 붙여 그립니다
 * @description …는 따로 그립니다. 한글에 이어서 그리면 글꼴이 점을 가운데로 올려 화면 카드와 달라집니다.
 */
const fillTruncatedText = (
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
): void => {
  const letters = [...text.trimEnd()];
  const getWidth = () => context.measureText(letters.join('')).width;
  const ellipsisWidth = context.measureText('…').width;
  while (letters.length && getWidth() + ellipsisWidth > maxWidth) letters.pop();

  context.fillText(letters.join(''), x, y);
  context.fillText('…', x + getWidth(), y);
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
  const { lines, color } = layOutName(name, material, em);
  context.font = `${nameSize}px ${pixelFont}`;
  context.fillStyle = color;
  const nameBaseline = 0.72 * nameSize + getBaseline(context, nameLineHeight);
  lines.slice(0, NAME_MAX_LINES).forEach((line, index) => {
    const y = nameBaseline + index * nameLineHeight;
    const isCut = index === NAME_MAX_LINES - 1 && lines.length > NAME_MAX_LINES;
    if (!isCut) return context.fillText(line, nameLeft, y);
    fillTruncatedText(context, line, nameLeft, y, canvas.width - nameLeft * 2);
  });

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
  const placeWidth = context.measureText(place).width;
  if (placeWidth <= placeMaxWidth)
    context.fillText(place, placeRight - placeWidth, bandBaseline);
  else
    fillTruncatedText(
      context,
      place,
      placeRight - placeMaxWidth,
      bandBaseline,
      placeMaxWidth,
    );

  return canvas;
};
