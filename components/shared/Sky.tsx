/* 서버 컴포넌트로 두면 404 화면에 든 이 그림이 모든 페이지의 HTML에 함께 실립니다 */
'use client';

import { cn } from '@/lib/cn';
import '@/app/backdrop-styles.css';

/** 도트 그림. 칸 하나가 1입니다 */
const CLOUDS = {
  big: {
    columns: 23,
    rows: 7,
    body: 'M7 0h4v1h-4zM5 1h8v1h-8zM16 1h3v1h-3zM4 2h11v1h-11zM16 2h4v1h-4zM2 3h20v1h-20zM1 4h22v1h-22zM0 5h23v1h-23z',
    shade: 'M1 6h20v1h-20z',
  },
  middle: {
    columns: 22,
    rows: 6,
    body: 'M9 0h3v1h-3zM3 1h3v1h-3zM8 1h6v1h-6zM2 2h14v1h-14zM18 2h2v1h-2zM1 3h21v1h-21zM0 4h22v1h-22z',
    shade: 'M2 5h18v1h-18z',
  },
  small: {
    columns: 14,
    rows: 5,
    body: 'M4 0h4v1h-4zM2 1h7v1h-7zM10 1h2v1h-2zM1 2h13v1h-13zM0 3h14v1h-14z',
    shade: 'M2 4h10v1h-10z',
  },
} as const;

const MOON =
  'M3 0h4v1h-4zM1 1h6v1h-6zM1 2h4v1h-4zM0 3h4v4h-4zM1 7h4v1h-4zM8 7h1v1h-1zM1 8h8v1h-8zM3 9h4v1h-4z';

export interface ICloud {
  shape: keyof typeof CLOUDS;
  /** 칸 하나의 크기(px). 정수여야 도트가 고르게 보입니다 */
  cell: number;
  className: string;
}

/* 화면의 내용처럼 위에서부터 px로 놓습니다. 비율로 놓으면 낮은 화면에서 필터와 정렬 뒤로 올라옵니다 */
const NARROW_CLOUDS: ICloud[] = [
  { shape: 'big', cell: 7, className: 'top-[110px] -right-[46px]' },
  { shape: 'small', cell: 7, className: 'top-[194px] -left-[32px]' },
  { shape: 'middle', cell: 6, className: 'top-[296px] -right-[60px]' },
  { shape: 'small', cell: 7, className: 'top-[334px] -left-[40px]' },
];

const WIDE_CLOUDS: ICloud[] = [
  { shape: 'big', cell: 9, className: 'top-[7.5%] left-[11%]' },
  { shape: 'middle', cell: 11, className: 'top-[12%] right-[10%]' },
  { shape: 'middle', cell: 9, className: 'top-[72%] left-[3%]' },
  { shape: 'big', cell: 10, className: 'right-[1.5%] bottom-[11%]' },
  { shape: 'small', cell: 11, className: 'bottom-[5%] left-[25%]' },
];

function Cloud({ shape, cell, className }: ICloud) {
  const { columns, rows, body, shade } = CLOUDS[shape];

  return (
    <svg
      width={columns * cell}
      height={rows * cell}
      viewBox={`0 0 ${columns} ${rows}`}
      shapeRendering="crispEdges"
      className={cn('absolute', className)}
    >
      <path d={body} fill="var(--cloud)" />
      <path d={shade} fill="var(--cloud-shade)" />
    </svg>
  );
}

/** [x, y, 크기]. x가 음수면 오른쪽 끝에서 잰 값입니다 */
type TStar = [x: number | string, y: number | string, size: 2 | 4];

/* 별이 글자나 아이콘 옆에 오면 마침표처럼 보입니다. 앱의 모든 화면에서 비어 있는 자리만 골랐습니다.
   제목과 아이콘의 사이, 제목 줄의 바로 아래, 포켓의 구석입니다 */
const NARROW_STARS: TStar[] = [
  [232, 8, 4],
  [250, 36, 2],
  [186, 51, 2],
  [112, 4, 2],
  [-84, 3, 2],
  [-10, 6, 4],
  [-104, 54, 4],
  [-20, 100, 4],
  [-70, 104, 2],
  [3, 152, 4],
  [-9, 186, 2],
  [2, 236, 2],
  [-8, 238, 4],
  [-9, 306, 4],
  [3, 338, 2],
];

const WIDE_STARS: TStar[] = [
  ['3%', '3%', 4],
  ['9%', '5.5%', 2],
  ['17%', '2.5%', 2],
  ['24%', '4.5%', 4],
  ['33%', '3%', 2],
  ['42%', '5%', 2],
  ['51%', '2%', 4],
  ['60%', '4.5%', 2],
  ['69%', '3%', 2],
  ['77%', '5%', 4],
  ['86%', '2.5%', 2],
  ['92%', '5.5%', 2],
  ['97%', '10%', 4],
  ['1.5%', '14%', 2],
  ['98.5%', '27%', 2],
  ['1%', '31%', 4],
  ['98.8%', '43%', 4],
  ['1.4%', '52%', 2],
];

/** 큰 화면에서는 가운데의 내용 위와 양옆이 더 비어 있습니다 */
const EXTRA_WIDE_STARS: TStar[] = [
  ['6%', '11%', 2],
  ['5%', '19%', 4],
  ['29%', '12%', 2],
  ['31%', '18%', 2],
  ['23%', '19.5%', 4],
  ['70%', '9%', 2],
  ['73%', '18.5%', 2],
  ['94%', '19%', 2],
];

function Stars({ stars, className }: { stars: TStar[]; className?: string }) {
  return (
    <svg
      shapeRendering="crispEdges"
      fill="var(--star)"
      className={cn('absolute inset-0 size-full', className)}
    >
      {stars.map(([x, y, size]) => (
        <rect
          key={`${x} ${y}`}
          x={typeof x === 'number' && x < 0 ? '100%' : x}
          y={y}
          width={size}
          height={size}
          transform={
            typeof x === 'number' && x < 0 ? `translate(${x})` : undefined
          }
          opacity={size === 4 ? 0.8 : 0.55}
        />
      ))}
    </svg>
  );
}

export interface ISky {
  /** 앱의 셸. 데스크톱에서는 왼쪽 390px 칸이 휴대폰과 같은 하늘이고 그 오른쪽이 넓은 하늘입니다 */
  isShell?: boolean;
  /** 놓는 방법. 스크롤하는 요소의 밖에 둡니다 */
  className: string;
}

/**
 * 시간에 따라 바뀌는 하늘
 * @description 모양만 그립니다. 색은 app/backdrop-styles.css가 정하므로 테마와 시간을 알지 못합니다.
 * 한 화면에 한 번만 그립니다. 겹쳐 그리면 구름과 색의 자리가 어긋납니다.
 */
export default function Sky({ isShell = false, className }: ISky) {
  return (
    <div
      aria-hidden
      className={cn('sky pointer-events-none overflow-hidden', className)}
    >
      <div
        className={cn(
          'absolute inset-0',
          isShell
            ? 'md:top-[49px] md:right-auto md:w-[390px]'
            : 'mx-auto max-w-[390px] md:hidden',
        )}
      >
        <Stars stars={NARROW_STARS} />
        {/* 거리와 버튼이 촘촘한 화면(data-hides-clouds)에서는 구름이 글과 엉켜 보여 숨깁니다 */}
        <div className="group-has-data-hides-clouds/shell:hidden">
          {NARROW_CLOUDS.map(cloud => (
            <Cloud key={cloud.className} {...cloud} />
          ))}
        </div>
      </div>

      <div
        className={cn(
          'absolute inset-0 hidden md:block',
          isShell && 'left-[390px]',
        )}
      >
        <Stars stars={WIDE_STARS} />
        <Stars stars={EXTRA_WIDE_STARS} className="hidden lg:block" />
        {WIDE_CLOUDS.map(cloud => (
          <Cloud key={cloud.className} {...cloud} />
        ))}
        <svg
          width={80}
          height={80}
          viewBox="0 0 10 10"
          shapeRendering="crispEdges"
          className="absolute top-[8%] right-[13%]"
        >
          <path d={MOON} fill="var(--star)" />
        </svg>
      </div>
    </div>
  );
}
