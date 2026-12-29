/*
 * 팩을 뜯는 화면의 배경. 도트로 그린 카페 실내입니다.
 * 모든 길이의 단위는 칸입니다. 칸 하나가 이미지의 1px이고, 화면에서는 CAFE_CELL배로 키웁니다.
 * 뒤에 있는 것부터 차례로 덮어 그립니다. 난수를 부르는 순서가 바뀌면 도시와 책장의 모습이 달라집니다.
 */

/** 칸 하나의 화면 크기(px) */
export const CAFE_CELL = 3;

export type TCafeTime = 'dawn' | 'day' | 'dusk' | 'night';

export interface ICafeScene {
  columns: number;
  rows: number;
  time: TCafeTime;
  /** 화면에 보이는 팩의 가운데와 폭의 절반 */
  packX: number;
  packHalfWidth: number;
  /** 테이블 윗면의 뒤쪽 끝 */
  tableY: number;
  /** 천장이 가려야 하는 높이. 닫기 버튼이 천장 안에 다 들어갑니다 */
  minCeilingHeight: number;
}

/** 0xBBGGRR. ImageData를 32비트 정수로 볼 때의 순서입니다 */
type TColor = number;

const hex = (code: string): TColor => {
  const value = parseInt(code.slice(1), 16);
  return ((value & 0xff) << 16) | (value & 0xff00) | (value >> 16);
};

/** from에 to를 amount(0~1)만큼 섞습니다 */
const mix = (from: TColor, to: TColor, amount: number): TColor => {
  let mixed = 0;
  for (let shift = 0; shift <= 16; shift += 8) {
    const a = (from >> shift) & 0xff;
    const b = (to >> shift) & 0xff;
    mixed |= Math.round(a + (b - a) * amount) << shift;
  }
  return mixed;
};

const darken = (color: TColor, amount: number) => mix(color, 0, amount);
const lighten = (color: TColor, amount: number) => mix(color, 0xffffff, amount);

export interface ICafePalette {
  /** 위에서 아래로 */
  sky: TColor[];
  cloud: TColor | null;
  star: TColor | null;
  frontBuilding: TColor;
  backBuilding: TColor;
  /** 건물의 창과, 창이 보이는 비율 */
  window: TColor;
  windowChance: number;
  bridgeLight: TColor | null;
  /** 먼 쪽에서 가까운 쪽으로 */
  river: TColor[];
  glint: TColor;
  /** 창으로 든 빛이 실내의 어두운 색을 밝히는 정도 */
  ambient: number;
  /** 책장이 그늘지는 정도 */
  shelfShade: number;
  /** 조명 둘레의 빛의 세기 */
  lampGlow: number;
}

/** 시간대마다 다른 색. 나머지는 네 시간대가 같습니다 */
const PALETTES: Record<TCafeTime, ICafePalette> = {
  dawn: {
    sky: [
      '#9cc8f0',
      '#b3d2f0',
      '#cbdaec',
      '#e2dde2',
      '#f3dccd',
      '#fad8b8',
      '#fdd3a5',
    ].map(hex),
    cloud: hex('#ffffff'),
    star: null,
    frontBuilding: hex('#b9b3c2'),
    backBuilding: hex('#9a98b0'),
    window: hex('#fff0c8'),
    windowChance: 0.16,
    bridgeLight: hex('#ffdf9a'),
    river: ['#d8c0b8', '#bcaebb', '#a09cb6'].map(hex),
    glint: hex('#fff3dc'),
    ambient: 0.09,
    shelfShade: 0.02,
    lampGlow: 0.55,
  },
  day: {
    sky: [
      '#4fa9e6',
      '#63b5ec',
      '#7cc3f0',
      '#96d0f3',
      '#b0dcf5',
      '#c8e7f6',
      '#dcf0f7',
    ].map(hex),
    cloud: hex('#ffffff'),
    star: null,
    frontBuilding: hex('#c3d3de'),
    backBuilding: hex('#9fb6c8'),
    window: hex('#7f9bb3'),
    windowChance: 0.5,
    bridgeLight: null,
    river: ['#8fbad0', '#79a9c4', '#6699b8'].map(hex),
    glint: hex('#e6f4fa'),
    ambient: 0.12,
    shelfShade: 0.12,
    lampGlow: 0.28,
  },
  dusk: {
    sky: [
      '#8f86d8',
      '#a990dc',
      '#c79ad8',
      '#e4a0c6',
      '#f3aaa8',
      '#f8bd92',
      '#fbd09a',
    ].map(hex),
    cloud: hex('#ffe9de'),
    star: null,
    frontBuilding: hex('#8a6f9e'),
    backBuilding: hex('#6f5a8c'),
    window: hex('#ffe2a0'),
    windowChance: 0.3,
    bridgeLight: hex('#ffdf9a'),
    river: ['#d99aa8', '#b985ac', '#9474aa'].map(hex),
    glint: hex('#ffe0b0'),
    ambient: 0.06,
    shelfShade: 0.02,
    lampGlow: 0.55,
  },
  night: {
    sky: [
      '#0f1536',
      '#151b45',
      '#1d2354',
      '#2a2a63',
      '#40336f',
      '#5d4380',
      '#80588c',
    ].map(hex),
    cloud: null,
    star: hex('#cfd3f0'),
    frontBuilding: hex('#232a55'),
    backBuilding: hex('#1a2047'),
    window: hex('#ffd489'),
    windowChance: 0.42,
    bridgeLight: hex('#ffdf9a'),
    river: ['#2c2f63', '#232856', '#1a1f47'].map(hex),
    glint: hex('#e8b878'),
    ambient: 0,
    shelfShade: 0.02,
    lampGlow: 0.55,
  },
};

const BOOK_COLORS = [
  '#e9e2d2',
  '#2f5d78',
  '#c8402f',
  '#e8e8ea',
  '#3c3a46',
  '#5d8a6b',
  '#d8a53a',
  '#7a4e8c',
  '#a9c4cf',
  '#f1f0ea',
  '#24324f',
  '#b86b4b',
].map(hex);

const RED_STOOL = hex('#d8512f');
const DARK_STOOL = hex('#2b2f3a');

/** 기둥의 폭. 창은 기둥에서 끝나고 책장은 기둥에서 시작합니다 */
const PILLAR_WIDTH = 12;
/** 테이블 윗면의 두께. 그 아래 두 칸은 모서리의 그늘입니다 */
const TABLE_THICKNESS = 9;

export interface IRoom extends ICafeScene {
  palette: ICafePalette;
  /** 0 이상 1 미만. 씨앗이 고정돼 같은 크기에서는 늘 같은 그림입니다 */
  random: () => number;
  fill: (
    x: number,
    y: number,
    width: number,
    height: number,
    color: TColor,
  ) => void;
  /** 이미 그린 칸 위에 반투명하게 겹칩니다 */
  blend: (x: number, y: number, color: TColor, opacity: number) => void;
  ceilingBottom: number;
  /** 창의 오른쪽 끝 */
  windowRight: number;
  /** 하늘과 강의 경계 */
  horizon: number;
  /** 창과 책장의 아래 끝 */
  benchTop: number;
}

const createRandom = (seed: number) => {
  let state = seed;
  return () => (state = (state * 16807) % 2147483647) / 2147483647;
};

const createRoom = (scene: ICafeScene, image: ImageData): IRoom => {
  const { columns, rows, time, packX, tableY, minCeilingHeight } = scene;
  const pixels = new Uint32Array(image.data.buffer);

  const ceilingBottom = Math.max(Math.round(rows * 0.082), minCeilingHeight);
  const benchTop = tableY - Math.round(rows * 0.13);

  return {
    ...scene,
    palette: PALETTES[time],
    random: createRandom(77),
    ceilingBottom,
    benchTop,
    windowRight: packX + 4,
    horizon: benchTop - Math.round((benchTop - ceilingBottom) * 0.13),
    fill: (x, y, width, height, color) => {
      const left = Math.max(0, x);
      const right = Math.min(columns, x + width);
      if (left >= right) return;

      const bottom = Math.min(rows, y + height);
      for (let row = Math.max(0, y); row < bottom; row++)
        pixels.fill(
          0xff000000 | color,
          row * columns + left,
          row * columns + right,
        );
    },
    blend: (x, y, color, opacity) => {
      if (x < 0 || x >= columns || y < 0 || y >= rows) return;
      const index = y * columns + x;
      pixels[index] =
        0xff000000 | mix(pixels[index] & 0xffffff, color, opacity);
    },
  };
};

/** 실내의 어두운 색. 낮에는 창으로 든 빛에 조금 밝아집니다 */
const lit = ({ palette }: IRoom, code: string): TColor =>
  mix(hex(code), hex('#cfd6e4'), palette.ambient);

const drawSky = (room: IRoom) => {
  const { columns, fill, random, palette } = room;
  const { ceilingBottom, horizon, windowRight } = room;
  const height = horizon - ceilingBottom;

  /* 이웃한 두 색을 바둑판처럼 섞어 도트로 그러데이션을 만듭니다 */
  const thresholds = [
    [0.1, 0.6],
    [0.85, 0.35],
  ];
  const lastBand = palette.sky.length - 1;
  for (let y = ceilingBottom; y < horizon; y++) {
    const position = ((y - ceilingBottom) / height) * lastBand;
    const band = Math.floor(position);
    for (let x = 0; x < windowRight; x++) {
      const isNext = position - band > thresholds[y & 1][x & 1];
      fill(
        x,
        y,
        1,
        1,
        palette.sky[Math.min(lastBand, band + (isNext ? 1 : 0))],
      );
    }
  }

  if (palette.star !== null)
    for (let count = 0; count < columns / 5; count++) {
      const x = Math.floor(random() * windowRight);
      const y = ceilingBottom + 2 + Math.floor(random() * height * 0.45);
      fill(x, y, 1, 1, palette.star);
    }

  if (palette.cloud !== null)
    for (let count = 0; count < Math.max(2, windowRight / 45); count++) {
      const x = Math.floor(random() * windowRight * 0.8);
      const y = ceilingBottom + 10 + Math.floor(random() * height * 0.35);
      const width = 16 + Math.floor(random() * 10);
      fill(x + 4, y - 3, width - 10, 2, palette.cloud);
      fill(x + 2, y - 1, width - 4, 2, palette.cloud);
      fill(x, y + 1, width, 2, palette.cloud);
    }
};

const drawCity = (room: IRoom) => {
  const { fill, random, palette } = room;
  const { ceilingBottom, horizon, windowRight } = room;
  const skyHeight = horizon - ceilingBottom;

  const lines = [
    { color: palette.backBuilding, min: 0.14, max: 0.3, start: 0 },
    { color: palette.frontBuilding, min: 0.08, max: 0.22, start: -3 },
  ];
  for (const { color, min, max, start } of lines) {
    let left = start;
    while (left < windowRight) {
      const width = 5 + Math.floor(random() * 7);
      const height = Math.round(skyHeight * (min + random() * (max - min)));
      const top = horizon - height;
      const right = left + width;
      fill(left, top, Math.min(width, windowRight - left), height, color);
      fill(right - 1, top, 1, height, darken(color, 0.12));

      for (let y = top + 2; y < horizon - 2; y += 3)
        for (let x = left + 1; x < right - 2; x += 2)
          if (x < windowRight && random() < palette.windowChance)
            fill(x, y, 1, 1, palette.window);

      left = right + (random() < 0.3 ? 2 : 0);
    }
  }
};

const drawRiver = (room: IRoom) => {
  const { fill, random, palette } = room;
  const { horizon, windowRight, benchTop } = room;

  const bridgeTop = horizon - 3;
  fill(0, bridgeTop, windowRight, 1, darken(palette.backBuilding, 0.25));
  fill(0, bridgeTop + 1, windowRight, 1, lighten(palette.backBuilding, 0.15));
  for (let x = 4; x < windowRight; x += 13) {
    fill(x, bridgeTop + 2, 2, 3, darken(palette.backBuilding, 0.3));
    if (palette.bridgeLight !== null)
      fill(x, bridgeTop - 1, 1, 1, palette.bridgeLight);
  }

  const height = benchTop - horizon;
  for (let y = horizon; y < benchTop; y++) {
    const band = Math.min(2, Math.floor(((y - horizon) / height) * 3));
    fill(0, y, windowRight, 1, palette.river[band]);
  }
  for (let count = 0; count < windowRight / 2; count++) {
    const x = Math.floor(random() * windowRight);
    const y = horizon + 1 + Math.floor(random() * (height - 2));
    const width = 2 + Math.floor(random() * 4);
    const glint = mix(palette.river[1], palette.glint, 0.35 + random() * 0.4);
    fill(x, y, width, 1, glint);
  }
};

const drawWindowFrame = (room: IRoom) => {
  const { fill, ceilingBottom, windowRight, benchTop } = room;
  const height = benchTop - ceilingBottom;
  const frame = lit(room, '#1d212c');
  const highlight = lit(room, '#3a4152');

  for (let x = windowRight - 5; x > -7; x -= 27) {
    fill(x, ceilingBottom, 3, height, frame);
    fill(x, ceilingBottom, 1, height, highlight);
  }
  for (const position of [0.17, 0.5, 0.86]) {
    const y = ceilingBottom + Math.round(height * position);
    fill(0, y, windowRight, 2, frame);
    fill(0, y, windowRight, 1, highlight);
  }
};

const drawShelves = (room: IRoom) => {
  const { columns, fill, random, palette } = room;
  const { ceilingBottom, benchTop, windowRight } = room;
  const left = windowRight + PILLAR_WIDTH - 1;
  const width = columns - left;
  const cell = { width: 10, height: 14 };

  /* 칸마다 위는 밝고 아래와 양옆은 그늘집니다. 모든 칸이 같아 한 칸의 색만 계산합니다 */
  const shades = Array.from({ length: cell.height }, (_, y) =>
    Array.from({ length: cell.width }, (_, x) => {
      const fromCenter = Math.abs(x / cell.width - 0.5) * 2;
      const depth = Math.min(1, (y / cell.height) * 0.75 + fromCenter * 0.3);
      const wood = mix(hex('#ffbe55'), hex('#c2701f'), depth);
      return mix(wood, hex('#6b3a12'), palette.shelfShade);
    }),
  );
  for (let y = ceilingBottom; y < benchTop; y++)
    for (let x = left; x < columns; x++) {
      const shade = shades[(y - ceilingBottom) % cell.height];
      fill(x, y, 1, 1, shade[(x - left) % cell.width]);
    }

  const pickColor = () =>
    BOOK_COLORS[Math.floor(random() * BOOK_COLORS.length)];
  for (let shelf = ceilingBottom; shelf < benchTop - 3; shelf += cell.height)
    for (let x = left + 3; x < columns + 3; x += cell.width) {
      const cover = pickColor();
      const label = pickColor();
      const y = shelf + 5;
      if (y + 7 >= benchTop) continue;
      fill(x, y, 5, 7, cover);
      fill(x + 1, y + 2, 3, 3, label);
      fill(x, y, 1, 7, lighten(cover, 0.25));
      fill(x + 4, y, 1, 7, darken(cover, 0.22));
    }

  for (
    let y = ceilingBottom + cell.height - 2;
    y < benchTop;
    y += cell.height
  ) {
    fill(left, y, width, 2, hex('#2a1a14'));
    fill(left, y, width, 1, hex('#573420'));
  }
  for (let x = left; x < columns; x += cell.width)
    fill(x, ceilingBottom, 1, benchTop - ceilingBottom, hex('#33201a'));
};

const drawPillar = (room: IRoom) => {
  const { fill, ceilingBottom, benchTop, windowRight } = room;
  const left = windowRight - 1;
  const right = left + PILLAR_WIDTH;
  const height = benchTop - ceilingBottom + 6;

  fill(left, ceilingBottom, PILLAR_WIDTH, height, lit(room, '#3b404d'));
  fill(left, ceilingBottom, 2, height, lit(room, '#565d6e'));
  fill(right - 4, ceilingBottom, 4, height, lit(room, '#262a34'));
  fill(right - 6, ceilingBottom, 1, height, lit(room, '#1b1e26'));
  /* 이음매와 나사 */
  for (let y = ceilingBottom + 8; y < benchTop; y += 17) {
    fill(left + 2, y, PILLAR_WIDTH - 6, 1, lit(room, '#23272f'));
    fill(left + 3, y + 2, 1, 1, lit(room, '#6d7588'));
    fill(right - 3, y + 2, 1, 1, lit(room, '#596073'));
  }
};

const drawCeiling = (room: IRoom) => {
  const { columns, fill, ceilingBottom } = room;

  fill(0, 0, columns, ceilingBottom, lit(room, '#14161d'));
  for (let y = 5; y < ceilingBottom - 3; y += 6)
    fill(0, y, columns, 1, lit(room, '#1c1f28'));
  fill(0, ceilingBottom - 2, columns, 2, lit(room, '#262a35'));
  fill(0, ceilingBottom - 1, columns, 1, lit(room, '#0e1015'));
  /* 매립등 */
  for (let x = 14; x < columns; x += 31) {
    fill(x, ceilingBottom - 1, 3, 4, lit(room, '#2f3440'));
    fill(x, ceilingBottom + 3, 3, 1, hex('#fff2cf'));
  }
};

/** 창가의 벤치와 황동 난간 */
const drawBench = (room: IRoom) => {
  const { columns, fill, tableY, benchTop, windowRight } = room;
  const height = tableY - benchTop;

  fill(0, benchTop, columns, height, lit(room, '#1b1d25'));
  fill(0, benchTop, columns, 2, lit(room, '#343945'));
  fill(0, benchTop + 2, columns, 1, lit(room, '#101217'));
  for (let x = 6; x < columns; x += 22)
    fill(x, benchTop + 4, 1, height, lit(room, '#23262f'));

  const railTop = benchTop - 6;
  for (let x = 2; x < windowRight - 12; x += 34) {
    fill(x, railTop, 28, 1, hex('#d9ac57'));
    fill(x, railTop + 1, 28, 1, hex('#8d6428'));
    fill(x, railTop, 1, 7, hex('#c99a48'));
    fill(x + 27, railTop, 1, 7, hex('#c99a48'));
  }
};

const drawStool = ({ fill, benchTop }: IRoom, x: number, color: TColor) => {
  const y = benchTop + 4;
  const shade = darken(color, 0.35);
  const highlight = lighten(color, 0.22);

  /* 등받이 */
  fill(x + 1, y, 12, 2, highlight);
  fill(x, y + 1, 14, 4, color);
  fill(x + 1, y + 4, 12, 1, shade);
  fill(x + 1, y + 5, 1, 8, shade);
  fill(x + 12, y + 5, 1, 8, shade);
  /* 앉는 자리 */
  fill(x - 1, y + 13, 16, 2, highlight);
  fill(x - 1, y + 14, 16, 1, color);
  /* 다리. 테이블에 가려질 때까지 내려갑니다 */
  fill(x, y + 15, 2, 40, shade);
  fill(x + 12, y + 15, 2, 40, shade);
  fill(x + 1, y + 15, 1, 40, color);
  fill(x + 2, y + 27, 10, 1, color);
};

/** 갓의 가운데에서 가장자리까지의 폭. 위에서 아래로 */
const LAMP_SHADE = [2, 3, 3, 5, 7, 9, 10];
const GLOW_RADIUS = 34;

const drawLamp = (room: IRoom, x: number, drop: number) => {
  const { fill, blend, ceilingBottom, palette } = room;
  const y = ceilingBottom + drop;

  const glowY = y + 9;
  const core = 2 / CAFE_CELL;
  for (let row = glowY - GLOW_RADIUS; row < glowY + GLOW_RADIUS; row++)
    for (let column = x - GLOW_RADIUS; column < x + GLOW_RADIUS; column++) {
      const distance = Math.hypot(column + 0.5 - x, row + 0.5 - glowY);
      if (distance >= GLOW_RADIUS) continue;
      const fade = Math.max(0, (distance - core) / (GLOW_RADIUS - core));
      blend(column, row, hex('#ffc46e'), palette.lampGlow * (1 - fade));
    }

  /* 줄과 고리 */
  fill(x, ceilingBottom, 1, drop, hex('#0c0d12'));
  fill(x - 1, y - 3, 3, 3, hex('#8f2417'));
  LAMP_SHADE.forEach((halfWidth, index) => {
    const row = y + index;
    const bright = Math.max(1, Math.round(halfWidth * 0.5));
    const dark = Math.round(halfWidth * 0.55);
    fill(x - halfWidth, row, halfWidth * 2 + 1, 1, hex('#d23a22'));
    fill(x - halfWidth, row, bright, 1, hex('#ee5a37'));
    fill(x + dark, row, halfWidth - dark + 1, 1, hex('#a62a18'));
  });
  /* 테두리와 전구, 받침 고리 */
  fill(x - 10, y + 7, 21, 1, hex('#7d1e12'));
  fill(x - 2, y + 7, 5, 2, hex('#fff3c4'));
  fill(x - 1, y + 9, 3, 1, hex('#ffd978'));
  fill(x - 8, y + 8, 1, 2, hex('#5a1a12'));
  fill(x + 8, y + 8, 1, 2, hex('#5a1a12'));
  fill(x - 6, y + 10, 13, 1, hex('#5a1a12'));
};

/** 팩을 올려놓는 테이블. 앞면은 안내 문구가 놓이도록 비워 둡니다 */
const drawTable = (room: IRoom) => {
  const { columns, rows, fill, tableY, packX, packHalfWidth } = room;

  for (let y = 0; y < TABLE_THICKNESS; y++) {
    const wood = mix(hex('#c98a50'), hex('#8a5229'), y / TABLE_THICKNESS);
    const grain = mix(wood, hex('#5d3318'), 0.12);
    fill(0, tableY + y, columns, 1, wood);
    for (let x = 0; x < columns; x++)
      if ((x * 3 + y * 11) % 29 < 2) fill(x, tableY + y, 1, 1, grain);
  }
  fill(0, tableY, columns, 1, hex('#efc088'));

  const edge = tableY + TABLE_THICKNESS;
  fill(0, edge, columns, 2, hex('#4a2a18'));
  for (let y = edge + 2; y < rows; y++) {
    const depth = Math.min(1, (y - edge) / (rows - edge));
    fill(0, y, columns, 1, mix(hex('#2c1e22'), hex('#150f17'), depth));
  }
  for (let x = Math.round(packX % 26); x < columns; x += 26) {
    fill(x, edge + 2, 1, rows, hex('#1a1218'));
    fill(x + 1, edge + 2, 1, rows, hex('#34252a'));
  }

  /* 팩의 그림자 */
  const left = packX - packHalfWidth;
  fill(left, tableY + 4, packHalfWidth * 2, 2, hex('#6d3f20'));
  fill(left + 4, tableY + 6, packHalfWidth * 2 - 6, 1, hex('#7d4a27'));
};

const STEAM = [
  [4, -3],
  [5, -4],
  [5, -5],
  [4, -6],
  [8, -2],
  [7, -3],
  [7, -4],
  [8, -5],
];

const drawCup = ({ fill, blend, tableY }: IRoom, x: number) => {
  const y = tableY - 6;

  /* 받침 */
  fill(x - 3, y + 9, 19, 2, hex('#e9e2d5'));
  fill(x - 1, y + 11, 15, 1, hex('#b9ae9e'));
  /* 잔과 커피 */
  fill(x, y, 12, 8, hex('#fbf7ee'));
  fill(x + 1, y + 8, 10, 1, hex('#d9cfc0'));
  fill(x + 9, y, 3, 8, hex('#dcd2c3'));
  fill(x + 1, y, 10, 1, hex('#5b3420'));
  /* 손잡이 */
  fill(x + 12, y + 2, 3, 1, hex('#fbf7ee'));
  fill(x + 14, y + 2, 1, 4, hex('#fbf7ee'));
  fill(x + 12, y + 5, 3, 1, hex('#dcd2c3'));

  STEAM.forEach(([column, row]) => blend(x + column, y + row, 0xffffff, 0.55));
};

export interface IFurniture {
  lamps: { x: number; drop: number }[];
  stools: { x: number; color: TColor }[];
  cupX: number;
}

/** 팩의 오른쪽 빈 자리가 이보다 좁으면 휴대폰의 배치입니다 */
const NARROW_MARGIN = 60;

/**
 * 조명, 의자, 커피잔의 자리
 * @description 팩의 가장자리에서 잰 거리로 놓아 어느 화면에서나 팩과의 간격이 같습니다. 넓은 화면은 양옆으로
 * 되풀이하고, 화면 끝에서 잘리는 것은 놓지 않습니다.
 */
const arrangeFurniture = (room: IRoom): IFurniture => {
  const { columns, packX, packHalfWidth, benchTop, ceilingBottom } = room;
  const packLeft = packX - packHalfWidth;
  const packRight = packX + packHalfWidth;

  /* 낮은 화면에서 조명이 벤치까지 내려오지 않게 합니다 */
  const maxDrop = Math.round((benchTop - ceilingBottom) * 0.31);
  const hang = (x: number, drop: number) => ({
    x,
    drop: Math.min(drop, maxDrop),
  });

  if (columns - packRight < NARROW_MARGIN)
    return {
      lamps: [
        hang(packLeft - 11, 34),
        hang(packX - 14, 18),
        hang(packRight + 8, 30),
      ],
      stools: [
        { x: packLeft - 24, color: RED_STOOL },
        { x: packRight + 11, color: DARK_STOOL },
      ],
      cupX: packRight + 8,
    };

  const lamps: IFurniture['lamps'] = [];
  const leftDrops = [52, 30, 46];
  for (let index = 0; packLeft - 13 - index * 64 >= 16; index++)
    lamps.unshift(hang(packLeft - 13 - index * 64, leftDrops[index % 3]));
  const rightDrops = [36, 54];
  for (let index = 0; packRight + 21 + index * 74 <= columns - 16; index++)
    lamps.push(hang(packRight + 21 + index * 74, rightDrops[index % 2]));

  const stools: IFurniture['stools'] = [];
  const leftColors = [DARK_STOOL, DARK_STOOL, RED_STOOL];
  /* 왼쪽은 팩에서 떨어뜨려 놓고, 그럴 자리가 없으면 하나만 가까이 둡니다 */
  if (packLeft < 96) stools.push({ x: packLeft - 24, color: RED_STOOL });
  for (let index = 0; packLeft - 91 - index * 38 >= 5; index++)
    stools.push({
      x: packLeft - 91 - index * 38,
      color: leftColors[index % 3],
    });
  const rightColors = [DARK_STOOL, RED_STOOL, DARK_STOOL];
  for (let index = 0; packRight + 33 + index * 42 <= columns - 30; index++)
    stools.push({
      x: packRight + 33 + index * 42,
      color: rightColors[index % 3],
    });

  return { lamps, stools, cupX: packRight + 25 };
};

/** 카페 실내를 그립니다. 같은 값이면 늘 같은 그림입니다 */
export function drawCafeInterior(scene: ICafeScene): ImageData {
  const image = new ImageData(scene.columns, scene.rows);
  const room = createRoom(scene, image);
  const { lamps, stools, cupX } = arrangeFurniture(room);

  drawSky(room);
  drawCity(room);
  drawRiver(room);
  drawWindowFrame(room);
  drawShelves(room);
  drawPillar(room);
  drawCeiling(room);
  drawBench(room);
  stools.forEach(({ x, color }) => drawStool(room, x, color));
  lamps.forEach(({ x, drop }) => drawLamp(room, x, drop));
  drawTable(room);
  drawCup(room, cupX);

  return image;
}
