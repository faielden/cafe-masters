import { APP_PATHS } from '@/lib/paths';
import { useMapStore } from '@/stores/map';
import type { IPlace } from '@/types/shared/place';
import {
  getHistoryMark,
  goBack,
  pushPath,
  replacePath,
} from '@/utils/shared/navigation';

/* 카페 패널과 이름으로 찾기는 여러 화면에서 열립니다. 바로 앞이 지도인지는 그 기록에 표시해 둡니다.
   브라우저는 앞 기록이 어디인지 알려 주지 않고, 주소만으로는 어디에서 열었는지 알 수 없습니다 */

const isMapScreen = (): boolean => window.location.pathname === APP_PATHS.MAP;

/** 지도 탭에서 카페를 골라 패널을 엽니다. 다른 카페로 바꿔 가며 봐도 뒤로 한 번이면 처음 화면입니다 */
export const openCafe = ({
  placeId,
  name,
}: Pick<IPlace, 'placeId' | 'name'>): void => {
  const { pathname, search } = window.location;
  const path = APP_PATHS.MAP_DETAIL(placeId, name);

  /* 휴대폰의 목록(?overlay=places)은 지도 위에 뜬 창이라 그 기록을 패널로 바꿉니다 */
  if (isMapScreen() && new URLSearchParams(search).has('overlay'))
    replacePath(path, { isOverMap: true });
  else if (pathname.startsWith(`${APP_PATHS.MAP}/detail/`))
    replacePath(path, getHistoryMark());
  else pushPath(path, { isOverMap: isMapScreen() });

  useMapStore.getState().countPick();
};

export const openSearch = (): void =>
  pushPath(APP_PATHS.MAP_SEARCH(), { isOverMap: isMapScreen() });

/** 검색어를 바꿔도 기록을 더하지 않습니다. 뒤로 한 번이면 찾기를 열기 전의 화면입니다 */
export const searchByName = (keyword: string): void =>
  replacePath(APP_PATHS.MAP_SEARCH(keyword), getHistoryMark());

/** 뒤로 가는 중인지. 뒤로 가기는 비동기라 그동안 주소가 그대로입니다 */
let isReturning = false;

/**
 * 카페 패널이나 이름으로 찾기를 닫고 지도로 갑니다
 * @description 다른 탭이나 공유한 주소에서 바로 들어왔어도 항상 지도에 남습니다.
 * 이미 지도이거나 가는 중이면 아무것도 하지 않습니다. 연달아 불러도 앞 화면까지 넘어가지 않습니다.
 */
export const returnToMap = (): void => {
  if (isReturning || isMapScreen()) return;
  if (!getHistoryMark().isOverMap) return replacePath(APP_PATHS.MAP);

  goBack(APP_PATHS.MAP);

  isReturning = !isMapScreen();
  if (isReturning)
    window.addEventListener('popstate', () => (isReturning = false), {
      once: true,
    });
};
