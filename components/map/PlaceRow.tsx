import PlaceMark from '@/components/map/PlaceMark';
import { cn } from '@/lib/cn';
import type { IPin } from '@/utils/kakao-map/pin';
import { formatDistance } from '@/utils/shared/geo';

export interface IPlaceRow {
  pin: IPin;
  /** 위치를 모르면 null */
  distance: number | null;
  isPicked?: boolean;
  onClick: () => void;
}

/** 목록의 카페 한 줄 */
export default function PlaceRow({
  pin,
  distance,
  isPicked = false,
  onClick,
}: IPlaceRow) {
  const { name, address } = pin.place;

  return (
    <li className="border-t border-line first:border-t-0">
      <button
        type="button"
        aria-current={isPicked || undefined}
        onClick={onClick}
        className={cn(
          '-mx-3 grid min-h-[78px] w-[calc(100%+1.5rem)] cursor-pointer grid-cols-[30px_1fr_auto] items-center gap-3.5 rounded-xl px-3 text-left',
          isPicked && 'bg-pocket',
        )}
      >
        <PlaceMark pin={pin} />
        <span className="min-w-0">
          <span className="block truncate text-[16.5px] font-[650]">
            {name}
          </span>
          <span className="mt-0.5 block truncate text-[14.5px] text-ink-muted">
            {address}
          </span>
        </span>
        {distance !== null && (
          <span className="text-[15px] text-ink-muted tabular-nums">
            {formatDistance(distance)}
          </span>
        )}
      </button>
    </li>
  );
}
