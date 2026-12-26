import Image from 'next/image';
import { cn } from '@/lib/cn';
import { IMAGE_PATHS } from '@/lib/paths';
import type { AvatarKey } from '@/types/supabase/user';

export interface IAvatarImage {
  avatar: AvatarKey;
  /** 이름이 옆에 적혀 있으면 비웁니다 */
  alt?: string;
  /** 액자의 크기와 바탕 */
  className?: string;
}

/** 액자에 넣은 캐릭터. 26×26 픽셀 그림이라 정확히 3배로 키우고, 흐려지지 않게 최적화를 끕니다 */
export default function AvatarImage({
  avatar,
  alt = '',
  className,
}: IAvatarImage) {
  return (
    <span
      className={cn(
        'flex size-21 items-end justify-center overflow-hidden rounded-lg bg-[#4a5a85]',
        className,
      )}
    >
      <Image
        unoptimized
        src={IMAGE_PATHS.AVATAR(avatar)}
        alt={alt}
        width={78}
        height={78}
        className="size-[78px] max-w-none shrink-0 [image-rendering:pixelated]"
      />
    </span>
  );
}
