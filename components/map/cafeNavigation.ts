import { APP_PATHS } from '@/lib/paths';
import type { IPlace } from '@/types/shared/place';
import { goBack, pushPath, replacePath } from '@/utils/shared/navigation';

const getCurrentPath = (): string =>
  window.location.pathname + window.location.search;

/**
 * 지도 화면 바로 위에 연 패널의 주소
 * @description 닫을 때 뒤로 가면 지도인지 판단합니다. 브라우저는 앞 화면이 어디인지 알려 주지 않습니다.
 */
let pathOverMap: string | null = null;

/** 지도 탭에서 카페를 골라 패널을 엽니다. 다른 카페로 바꿔 가며 봐도 뒤로 한 번이면 처음 화면입니다 */
export const openCafe = ({
  placeId,
  name,
}: Pick<IPlace, 'placeId' | 'name'>): void => {
  const { pathname, search } = window.location;
  const isMapScreen = pathname === APP_PATHS.MAP;
  const isOverMap = isMapScreen || getCurrentPath() === pathOverMap;

  const isPanelOpen = pathname.startsWith(`${APP_PATHS.MAP}/detail/`);
  /* 휴대폰의 목록(?overlay=places)은 지도 위에 뜬 창이라 그 기록을 패널로 바꿉니다 */
  const isListOpen = isMapScreen && new URLSearchParams(search).has('overlay');

  const move = isPanelOpen || isListOpen ? replacePath : pushPath;
  move(APP_PATHS.MAP_DETAIL(placeId, name));

  if (isOverMap) pathOverMap = getCurrentPath();
};

/** 패널을 닫습니다. 컬렉션이나 공유한 주소에서 바로 들어왔어도 항상 지도에 남습니다 */
export const closeCafe = (): void =>
  getCurrentPath() === pathOverMap
    ? goBack(APP_PATHS.MAP)
    : replacePath(APP_PATHS.MAP);
