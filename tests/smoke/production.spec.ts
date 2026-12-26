import { expect, test } from '@playwright/test';
import { watchKakao } from '@/tests/smoke/kakao';

/**
 * 운영 스모크 검사
 * @description 배포하지 않아도 외부 변화로 운영이 깨질 수 있어 핵심 경로만 주기적으로 확인합니다.
 * 2026-10-11 카카오가 지도 SDK 리소스를 kakaocdn.net으로 옮기면서 CSP에 막혀 지도와 검색이 멈춘 장애가 출발점입니다.
 */

/* 카카오가 답하지 않으면 load가 오지 않아, 이유를 나누기 전에 시간 초과로 실패합니다 */
const GOTO_OPTIONS = { waitUntil: 'domcontentloaded' } as const;

test('옛 검색 주소가 새 화면으로 이어지고 지도와 장소 검색이 동작한다', async ({
  page,
}) => {
  const kakao = watchKakao(page);

  await page.goto('/search', GOTO_OPTIONS);
  await expect(page).toHaveURL(/\/map\/search$/);

  /* SDK 본체가 막히면 kakao.maps.load 콜백이 실행되지 않아 services가 생기지 않습니다 */
  await kakao.waitFor(() => !!window.kakao?.maps?.services);
  await kakao.waitFor(() =>
    [...document.querySelectorAll<HTMLImageElement>('#map img')].some(
      ({ src, naturalWidth }) => src.includes('/tile/') && naturalWidth > 0,
    ),
  );

  /* 지도에서 멈춘 요청을 검색이 실패한 이유로 보지 않도록 새로 지켜봅니다 */
  const search = watchKakao(page);
  await page.getByRole('textbox', { name: '카페 이름' }).fill('성수 카페');
  await page.keyboard.press('Enter');
  await search.waitFor(() => !!document.querySelector('li button'));

  expect(kakao.cspViolations).toEqual([]);
});

test('수집 탭이 열린다', async ({ page }) => {
  await page.goto('/main', GOTO_OPTIONS);

  await expect(
    page
      .getByRole('navigation', { name: '하단 탭' })
      .getByRole('link', { name: '수집' }),
  ).toHaveAttribute('aria-current', 'page');
});
