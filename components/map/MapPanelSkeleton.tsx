/** 목록을 받는 동안 보이는 줄 */
export function PlaceListSkeleton() {
  return (
    <div
      role="status"
      aria-label="카페를 불러오는 중"
      className="overflow-hidden px-[22px] motion-safe:animate-pulse"
    >
      {Array.from({ length: 5 }, (_, index) => (
        <div
          key={index}
          className="grid h-[78px] grid-cols-[30px_1fr] items-center gap-3.5 border-t border-line first:border-t-0"
        >
          <div className="h-[42px] rounded-[3px] bg-pocket" />
          <div className="flex flex-col gap-2">
            <div className="h-4 w-1/2 rounded bg-pocket" />
            <div className="h-3.5 w-3/4 rounded bg-pocket" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** 지도 탭의 코드를 받는 동안. 휴대폰에서는 지도 위에 찾기 칸과 손잡이의 자리만 보입니다 */
export default function MapPanelSkeleton() {
  return (
    <>
      <div className="mx-4 mt-1.5 h-[50px] shrink-0 rounded-full bg-panel" />
      <div className="mt-3 hidden min-h-0 md:block">
        <PlaceListSkeleton />
      </div>
      <div className="mt-auto h-16 shrink-0 rounded-t-[20px] bg-panel md:hidden" />
    </>
  );
}
