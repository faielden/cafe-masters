/**
 * 화면에서 쓰는 카페 한 곳
 * @description 카카오 검색 결과에서 약관상 쓸 수 있는 값만 남긴 모양입니다.
 */
export interface IPlace {
  /** 카카오 장소 ID. 카드 ID와 다릅니다 */
  placeId: string;
  name: string;
  address: string;
  /** 경도 */
  coordX: number;
  /** 위도 */
  coordY: number;
}
