'use client';

import { useEffect, type ReactNode } from 'react';
import BottomSheet from '@/components/shared/BottomSheet';
import Button from '@/components/shared/Button';
import { useCurrentLocation } from '@/hooks/ui/useCurrentLocation';
import { useOverlay } from '@/hooks/ui/useOverlay';
import type { ICoordinates } from '@/utils/shared/geo';
import type { TLocationFailure } from '@/utils/shared/geolocation';

export interface ILocationReason {
  /** 위치를 얻은 후. 얻지 못하면 부르지 않습니다 */
  onLocated?: (coords: ICoordinates) => void;
  buttonText?: string;
}

export interface ILocationFailure {
  /** '위치 다시 찾기'를 눌렀을 때. 비우면 위치만 다시 잽니다 */
  onRetry?: () => void;
}

/**
 * 권한 창을 띄우기 전에 보여 주는 이유와 버튼
 * @description 제목은 쓰는 화면이 정합니다. 위치를 얻지 못했으면 화면이 LocationFailure로 바꿉니다.
 */
export function LocationReason({
  onLocated,
  buttonText = '내 위치로 근처 카페 보기',
}: ILocationReason) {
  const { status, locate } = useCurrentLocation();

  const handleLocate = async () => {
    const coords = await locate();
    if (coords) onLocated?.(coords);
  };

  return (
    <div className="flex w-full flex-col gap-6 text-center">
      <p className="text-base text-ink-muted">
        위치는 근처 카페를 찾고 방문을 확인할 때만 쓰고, 저장하지 않습니다.
      </p>
      <Button
        text={buttonText}
        pendingText="위치 확인 중…"
        isPending={status === 'locating'}
        onClick={handleLocate}
      />
    </div>
  );
}

const isIPhone = (): boolean => /iPhone|iPod/.test(navigator.userAgent);

/** iPhone의 다른 브라우저와 앱 안의 브라우저는 이 사이에 자기 이름을 넣거나 Version이 없습니다 */
const isIPhoneSafari = (): boolean =>
  isIPhone() && /Version\/\S+ Mobile\/\S+ Safari\//.test(navigator.userAgent);

const getFailureGuide = (
  failure: TLocationFailure | null,
): { reason: string; steps: ReactNode } => {
  switch (failure) {
    case 'denied':
      return {
        reason: '위치 권한이 꺼져 있습니다.',
        steps: isIPhone() ? (
          <>
            {isIPhoneSafari()
              ? '설정 앱에서 앱 → Safari → 위치를 ‘허용’으로 바꿔 주세요.'
              : '설정 앱에서 지금 쓰는 앱의 위치를 허용으로 바꿔 주세요.'}{' '}
            그래도 안 되면 개인정보 보호 및 보안 → 위치 서비스가 켜져 있는지
            확인해 주세요.
          </>
        ) : (
          '브라우저의 사이트 설정에서 위치를 허용으로 바꿔 주세요. 기기의 위치 서비스도 켜져 있어야 합니다.'
        ),
      };
    case 'timeout':
      return {
        reason: '위치를 확인하는 데 시간이 너무 오래 걸립니다.',
        steps: 'Wi-Fi를 켜거나 창가로 옮긴 후 다시 찾아 주세요.',
      };
    case 'unsupported':
      return {
        reason: '이 브라우저에서는 위치를 확인할 수 없습니다.',
        steps: 'Safari나 Chrome 같은 다른 브라우저로 열어 주세요.',
      };
    default:
      return {
        reason: '기기에서 위치를 받지 못했습니다.',
        steps: '기기 설정에서 위치 서비스가 켜져 있는지 확인해 주세요.',
      };
  }
};

/** 위치를 얻지 못했을 때의 원인과 해결 방법, 다시 찾는 버튼 */
export function LocationFailure({ onRetry }: ILocationFailure) {
  const { status, failure, locate } = useCurrentLocation();
  const { reason, steps } = getFailureGuide(failure);

  return (
    <div className="flex w-full flex-col gap-6 text-center">
      <div role="alert">
        <p className="text-xl font-bold tracking-[-.015em]">
          위치를 찾지 못했습니다
        </p>
        <p className="mt-2 text-base text-ink-muted">
          {reason} {steps}
        </p>
      </div>
      {/* 지원하지 않는 브라우저에서는 다시 찾아도 같으므로 버튼을 두지 않습니다 */}
      {failure !== 'unsupported' && (
        <Button
          text="위치 다시 찾기"
          pendingText="위치 확인 중…"
          isPending={status === 'locating'}
          onClick={onRetry ?? (() => void locate({ isFresh: true }))}
        />
      )}
    </div>
  );
}

/** 위치를 허용한 적 없는 사용자가 위치가 필요한 버튼을 눌렀을 때의 창(?overlay=location) */
export function LocationSheet() {
  const { overlay, closeOverlay } = useOverlay();
  const { status, failure } = useCurrentLocation();
  const isOpen = overlay === 'location';
  const isLocated = status === 'ready';

  /* 재는 동안 창을 닫거나 다른 창을 열 수 있어, 버튼의 응답이 아니라 지금 상태를 보고 닫습니다 */
  useEffect(() => {
    if (isOpen && isLocated) closeOverlay();
  }, [isOpen, isLocated, closeOverlay]);

  return (
    <BottomSheet isOpen={isOpen} onCloseAction={closeOverlay} title="내 위치">
      {failure ? <LocationFailure /> : <LocationReason />}
    </BottomSheet>
  );
}
