import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import '@/app/card-styles.css';

export interface IPocket {
  children?: ReactNode;
  /** 카드가 없는 칸. 꽂힌 칸과 높이가 같고, children은 가운데에 놓입니다 */
  isEmpty?: boolean;
  /** 지금 고른 카드의 칸 */
  isPicked?: boolean;
  /** 여백과 모서리. 기본값은 두 장씩 놓는 칸입니다 */
  className?: string;
}

/** 카드나 팩을 꽂는 투명 포켓. 반사가 꽂힌 카드 위를 지나가지만 누르기를 막지 않습니다 */
export default function Pocket({
  children,
  isEmpty = false,
  isPicked = false,
  className,
}: IPocket) {
  return (
    <div
      className={cn(
        'pocket rounded-[10px] p-2 pb-2.5',
        isEmpty && 'pocket-empty isolate',
        isPicked && 'pocket-picked',
        className,
      )}
    >
      {isEmpty ? (
        /* 글은 반사보다 위에 둡니다. 아래에 두면 반사가 지나는 자리에서 읽기 어렵습니다 */
        <div className="cafe-card-frame relative z-1 flex flex-col items-center justify-center gap-3.5 text-center">
          {children}
        </div>
      ) : (
        children
      )}
    </div>
  );
}
