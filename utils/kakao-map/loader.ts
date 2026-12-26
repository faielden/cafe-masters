import { EXTERNAL_PATHS } from '@/lib/paths';

/* 카카오가 타입을 제공하지 않습니다 */
/* eslint-disable @typescript-eslint/no-explicit-any */
declare global {
  interface Window {
    kakao: any;
    /** SDK가 kakao와 함께 만드는 옛 이름. 같은 객체입니다 */
    daum: any;
  }
}

/** SDK 본체가 막히면 load 콜백이 오류 없이 영영 불리지 않습니다. 그때 실패로 보는 시간 */
const LOAD_TIMEOUT_MS = 15_000;

let mapsPromise: Promise<any> | null = null;

/**
 * 카카오 지도 SDK
 * @description 여러 곳에서 불러도 스크립트는 한 번만 받습니다. 실패하면 거절하고, 다시 부르면 새로 받습니다.
 * @returns window.kakao.maps. 장소 검색(services)을 포함합니다
 */
export const loadKakaoMaps = (): Promise<any> => {
  mapsPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = EXTERNAL_PATHS.KAKAO_MAP;
    script.async = true;

    const fail = () => {
      clearTimeout(timeout);
      script.remove();
      /* 본체만 받지 못하면 SDK가 '받는 중'으로 남아, 스크립트를 다시 받아도 본체를 요청하지 않습니다 */
      delete window.kakao;
      delete window.daum;
      mapsPromise = null;
      reject(new Error('카카오 지도를 불러오지 못했습니다.'));
    };
    const timeout = setTimeout(fail, LOAD_TIMEOUT_MS);

    script.onerror = fail;
    script.onload = () =>
      window.kakao.maps.load(() => {
        clearTimeout(timeout);
        /* 이미 실패로 끝난 후에 늦게 도착하면 window.kakao가 없습니다 */
        resolve(window.kakao?.maps);
      });

    document.head.appendChild(script);
  });

  return mapsPromise;
};
