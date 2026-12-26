import StateMessage from '@/components/shared/StateMessage';

/**
 * 지도 탭의 찾기·필터·목록·카페 패널
 * @description 휴대폰에서는 지도 위에 겹칩니다. 셸이 이 칸의 누르기를 지도로 통과시키므로,
 * 눌러야 하는 요소에는 pointer-events-auto를 붙입니다.
 */
export default function MapPanel() {
  return (
    <div className="pointer-events-auto mx-4 mt-4 rounded-[20px] bg-panel md:m-0 md:bg-transparent">
      <StateMessage title="만들고 있는 화면입니다" />
    </div>
  );
}
