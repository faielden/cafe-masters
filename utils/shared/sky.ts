/** 라이트 테마의 하늘. 다크 테마는 시간과 상관없이 밤입니다 */
export const SKY = {
  /** 시간대가 시작하는 시각(기기의 시간). 16시부터 다음 날 5시까지는 노을입니다 */
  startsAt: { dawn: 5, day: 10, dusk: 16 },
  /** 브라우저의 주소창 색. 하늘의 맨 위 색(app/backdrop-styles.css의 --sky-top)과 같습니다 */
  themeColors: {
    dawn: '#b1dafd',
    day: '#76c4f6',
    dusk: '#b6adf0',
    night: '#10163a',
    landing: '#1c2233',
  },
} as const;

/**
 * 지금 시간의 하늘을 <html data-sky>에, 그 맨 위 색을 주소창에 적습니다
 * @description 서버는 기기의 시간을 모르므로 app/layout.tsx의 스크립트가 첫 그림 전에, 그 후에는 Providers가 부릅니다.
 * 스크립트에는 이 함수를 글자로 바꿔 넣습니다. import한 것이나 함수 밖의 값을 쓰면 안 됩니다.
 */
export function applySky({ startsAt, themeColors }: typeof SKY): void {
  const root = document.documentElement;
  const hour = new Date().getHours();

  let sky: 'dawn' | 'day' | 'dusk' = 'day';
  if (hour < startsAt.dawn || hour >= startsAt.dusk) sky = 'dusk';
  else if (hour < startsAt.day) sky = 'dawn';
  root.dataset.sky = sky;

  let color: string = themeColors[sky];
  if (root.dataset.theme === 'dark') color = themeColors.night;
  if (window.location.pathname === '/') color = themeColors.landing;

  /* JSX로 그리면 hydration이 바뀐 색을 찾지 못해 하나를 더 만듭니다 */
  let meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute('name', 'theme-color');
    document.head.append(meta);
  }
  meta.setAttribute('content', color);
}
