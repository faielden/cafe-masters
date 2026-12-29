import type { ICoordinates } from '@/utils/shared/geo';

/* 카카오가 타입을 제공하지 않아 쓰는 것만 적습니다 */
export interface IKakaoLatLng {
  getLat: () => number;
  getLng: () => number;
}

export interface IKakaoPoint {
  x: number;
  y: number;
}

export interface IKakaoMap {
  getNode: () => HTMLElement;
  getCenter: () => IKakaoLatLng;
  setCenter: (center: IKakaoLatLng) => void;
  panTo: (center: IKakaoLatLng) => void;
  /** 작을수록 가깝습니다 */
  getLevel: () => number;
  setLevel: (level: number) => void;
  /** 확대와 가운데를 함께 바꿉니다 */
  jump: (
    center: IKakaoLatLng,
    level: number,
    options: { animate: boolean },
  ) => void;
  getBounds: () => { contain: (position: IKakaoLatLng) => boolean };
  getProjection: () => {
    pointFromCoords: (position: IKakaoLatLng) => IKakaoPoint;
    coordsFromPoint: (point: IKakaoPoint) => IKakaoLatLng;
  };
  relayout: () => void;
  addControl: (control: unknown, position: unknown) => void;
  removeControl: (control: unknown) => void;
}

/** 지도 위에 그린 것(CustomOverlay, Circle). null이면 지도에서 뺍니다 */
export interface IKakaoOverlay {
  setMap: (map: IKakaoMap | null) => void;
  /** 다시 만들지 않고 자리만 옮깁니다. Circle은 가운데입니다 */
  setPosition: (position: IKakaoLatLng) => void;
}

export const toLatLng = ({ lat, lng }: ICoordinates): IKakaoLatLng =>
  new window.kakao.maps.LatLng(lat, lng);

export interface IMapMove {
  /** 지도 칸의 가운데에서 얼마나 떨어진 곳에 둘지(px). 패널에 가리지 않게 할 때 씁니다 */
  offset?: IKakaoPoint;
  /** 비우면 지금 확대를 유지합니다 */
  level?: number;
  /** 화면을 처음 보여 줄 때처럼 움직임 없이 바로 옮깁니다 */
  isInstant?: boolean;
}

/** 지도를 옮깁니다. 움직임 줄이기를 켠 기기에서는 바로 옮깁니다 */
export const moveMap = (
  map: IKakaoMap,
  coords: ICoordinates,
  { offset, level, isInstant = false }: IMapMove = {},
): void => {
  const isAnimated =
    !isInstant &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (level !== undefined && !offset)
    return map.jump(toLatLng(coords), level, { animate: isAnimated });

  if (level !== undefined) map.setLevel(level);

  /* 확대를 바꾼 후에 계산합니다. 화면의 px은 단계마다 다릅니다 */
  const projection = map.getProjection();
  const { x, y } = projection.pointFromCoords(toLatLng(coords));
  const center = projection.coordsFromPoint(
    new window.kakao.maps.Point(x - (offset?.x ?? 0), y - (offset?.y ?? 0)),
  );

  if (isAnimated) map.panTo(center);
  else map.setCenter(center);
};

/** 지금 보이는 곳인지 */
export const isInView = (map: IKakaoMap, coords: ICoordinates): boolean =>
  map.getBounds().contain(toLatLng(coords));
