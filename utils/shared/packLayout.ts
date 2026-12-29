/** Blender 카메라의 종횡비. 이보다 좁은 화면에서는 가로 화각을 이 기준으로 고정합니다 */
const BLENDER_ASPECT = 0.75;

/** 팩의 아래 끝에서 다 올라온 카드의 위 끝까지가 Blender 화면 높이에서 차지하는 비율. 화면 가운데가 중심입니다 */
const ACTION_HEIGHT = 0.86;

/** 안내와 건너뛰기가 놓이는 아래쪽 높이(px). OpeningStage의 배치와 같습니다. 글자를 키워도 바뀌지 않습니다 */
const CONTROLS_HEIGHT = 165;
const TOP_MARGIN = 16;

/**
 * 화면에 보이는 팩의 외곽. Blender 화면 높이에 대한 비율입니다
 * @description 팩이 비스듬히 서 있어 식으로 나오지 않습니다. 360×640부터 2320×1245까지 재서 정했습니다.
 * 팩의 모델이나 카메라를 바꾸면 다시 잽니다.
 */
const VISIBLE_PACK = { width: 0.4175, centerX: -0.0053, bottom: -0.0135 };

export interface IPackLayout {
  /** Blender의 화각에서 넓히는 배율 */
  zoomOut: number;
  /** 아래의 안내와 겹치지 않도록 장면을 올리는 거리(px) */
  lift: number;
  /** 화면에 보이는 팩(px). bottom은 가장 낮은 왼쪽 아래 모서리입니다 */
  pack: { width: number; centerX: number; bottom: number };
}

/**
 * 뜯는 화면에서 팩이 놓이는 자리
 * @description 3D 카메라, 준비하는 동안의 팩 이미지, 배경의 테이블이 함께 씁니다. 따로 계산하면 팩이 테이블에서 뜹니다.
 * 좁은 화면에서는 화각을 넓혀 Blender의 가로 구도를 지키고, 낮은 화면에서는 팩이 안내와 겹치지 않을 만큼만
 * 위로 올립니다. 올려도 카드가 잘리면 화각을 더 넓힙니다.
 */
export function getPackLayout(width: number, height: number): IPackLayout {
  const zoomOut = Math.max(
    1,
    (BLENDER_ASPECT * height) / width,
    (ACTION_HEIGHT * height) / (height - CONTROLS_HEIGHT - TOP_MARGIN),
  );
  const actionBottom = (height / 2) * (1 + ACTION_HEIGHT / zoomOut);
  const lift = Math.max(0, actionBottom - (height - CONTROLS_HEIGHT));

  const blenderHeight = height / zoomOut;

  return {
    zoomOut,
    lift,
    pack: {
      width: VISIBLE_PACK.width * blenderHeight,
      centerX: width / 2 + VISIBLE_PACK.centerX * blenderHeight,
      bottom: actionBottom - lift + VISIBLE_PACK.bottom * blenderHeight,
    },
  };
}
