/** 이 단계까지 확대하면 묶지 않습니다. 화면의 1px이 약 1m입니다 */
export const UNGROUPED_LEVEL = 3;

/** 핀 하나가 차지하는 칸(px). 묶음의 더미와 숫자까지 넣은 크기입니다 */
const PIN_BOX = { width: 60, height: 76 };

/** 이보다 가까우면 같은 자리로 봅니다(px). 확대해도 한 핀이 다른 핀을 가립니다 */
const SAME_SPOT_PX = 8;

export interface IClusterPoint {
  id: string;
  /** 지도 위의 자리(px). 지도를 끌어도 같고 확대 단계가 바뀔 때만 달라집니다 */
  x: number;
  y: number;
}

export interface ICluster extends IClusterPoint {
  /** 자기를 포함한 모든 핀. 하나면 묶음이 아닙니다 */
  memberIds: string[];
  /** 같은 자리에 먼저 놓인 핀의 수. 그만큼 옆으로 옮겨 그립니다 */
  shift: number;
}

const isWithin = (
  from: IClusterPoint,
  to: IClusterPoint,
  width: number,
  height: number,
): boolean =>
  Math.abs(from.x - to.x) < width && Math.abs(from.y - to.y) < height;

/**
 * 화면에서 겹치는 핀을 모읍니다
 * @description 먼저 나온 핀이 묶음의 자리와 모양을 정합니다. 새 묶음은 앞의 어느 묶음과도 겹치지 않는 핀에서만
 * 시작하므로 묶음끼리 겹치지 않습니다.
 * @param points 앞에 둘 핀부터
 * @param level 지도의 확대 단계. 작을수록 가깝습니다
 * @param pickedId 고른 카페. 묶지 않습니다
 */
export const clusterPoints = (
  points: IClusterPoint[],
  { level, pickedId }: { level: number; pickedId: string | null },
): ICluster[] => {
  const clusters: ICluster[] = [];
  /* 고른 핀을 먼저 놓습니다. 제자리에 남고, 같은 자리의 다른 핀이 옆으로 비켜납니다 */
  const ordered = points.toSorted(
    (a, b) => Number(b.id === pickedId) - Number(a.id === pickedId),
  );

  for (const point of ordered) {
    const group =
      level > UNGROUPED_LEVEL && point.id !== pickedId
        ? clusters.find(
            cluster =>
              cluster.id !== pickedId &&
              isWithin(cluster, point, PIN_BOX.width, PIN_BOX.height),
          )
        : undefined;

    if (group) group.memberIds.push(point.id);
    else
      clusters.push({
        ...point,
        memberIds: [point.id],
        shift: clusters.filter(cluster =>
          isWithin(cluster, point, SAME_SPOT_PX, SAME_SPOT_PX),
        ).length,
      });
  }

  return clusters;
};
