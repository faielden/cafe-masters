import { cn } from '@/lib/cn';
import '@/app/backdrop-styles.css';

/** [꼭짓점, 밝기의 단계(1~5), 세로 위치(0~1)]. 세로 위치만큼 아래쪽 색상으로 기웁니다 */
const TRIANGLES: [points: string, level: 1 | 2 | 3 | 4 | 5, depth: number][] = [
  ['0,0 620,0 430,260', 5, 0.09],
  ['0,0 430,260 0,330', 2, 0.2],
  ['620,0 1000,0 1000,300', 1, 0.1],
  ['620,0 1000,300 760,420', 4, 0.24],
  ['620,0 760,420 430,260', 3, 0.23],
  ['0,330 430,260 300,640', 4, 0.41],
  ['0,330 300,640 0,720', 2, 0.56],
  ['430,260 760,420 610,760', 1, 0.48],
  ['430,260 610,760 300,640', 2, 0.55],
  ['760,420 1000,300 1000,700', 1, 0.47],
  ['760,420 1000,700 610,760', 5, 0.63],
  ['0,720 300,640 420,1000', 1, 0.79],
  ['0,720 420,1000 0,1000', 3, 0.91],
  ['300,640 610,760 420,1000', 4, 0.8],
  ['610,760 1000,700 1000,1000', 5, 0.82],
  ['610,760 1000,1000 420,1000', 3, 0.92],
];

export interface IFacets {
  /** 뽑힌 재질. 미개봉이면 이 컴포넌트 대신 하늘이 보입니다 */
  material: string;
  /** 놓는 방법. 스크롤하는 요소의 밖에 둡니다 */
  className: string;
}

/**
 * 뽑은 카드의 결정면
 * @description 모양은 모든 재질이 같고 색만 다릅니다. 색은 app/backdrop-styles.css가 재질과 테마로 정합니다.
 * 카드를 바꿀 때 다시 만들지 않습니다. 다시 만들면 그 사이에 하늘이 비칩니다.
 */
export default function Facets({ material, className }: IFacets) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1000 1000"
      preserveAspectRatio="none"
      className={cn(`facets-${material} pointer-events-none`, className)}
    >
      {TRIANGLES.map(([points, level, depth]) => {
        const color = `oklch(var(--facet-${level}) var(--facet-chroma) calc(var(--facet-top) + (var(--facet-bottom) - var(--facet-top)) * ${depth}))`;

        /* 같은 색의 테두리가 면 사이의 가는 틈을 메웁니다 */
        return (
          <polygon
            key={points}
            points={points}
            fill={color}
            stroke={color}
            strokeWidth={1.5}
          />
        );
      })}
    </svg>
  );
}
