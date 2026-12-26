import { appendFileSync } from 'node:fs';
import { errors, test, type Page, type Request } from '@playwright/test';

const KAKAO_HOST = /\.(kakao\.com|kakaocdn\.net|daumcdn\.net)$/;
const CSP_VIOLATION = 'Content Security Policy';
const KAKAO_TIMEOUT_MS = 20_000;

/** 쿼리에 든 앱 키는 기록에 남지 않게 주소의 앞부분만 씁니다 */
const getHost = (request: Request) => new URL(request.url()).hostname;
const getPath = (request: Request) => new URL(request.url()).pathname;

/** dapi.kakao.com 1건(/v2/maps/sdk.js 등) */
const summarize = (requests: Request[]): string =>
  [...Map.groupBy(requests, getHost)]
    .map(
      ([host, [first, ...rest]]) =>
        `${host} ${rest.length + 1}건(${getPath(first)} 등)`,
    )
    .join(', ');

/** 건너뛴 검사는 통과로 보이므로 실행 화면에 경고와 요약을 남깁니다 */
const skipAsUnreachable = (unfinished: Request[]): void => {
  const message = `검사 서버가 카카오에 연결하지 못함: ${summarize(unfinished)}`;

  if (process.env.GITHUB_ACTIONS)
    console.log(`::warning title=스모크 검사 건너뜀::${message}`);
  if (process.env.GITHUB_STEP_SUMMARY)
    appendFileSync(
      process.env.GITHUB_STEP_SUMMARY,
      `### ⚠️ 스모크 검사 건너뜀\n\n${message}\n`,
    );

  test.skip(true, message);
};

/**
 * 카카오로 나간 요청을 지켜보고, 지도가 뜨지 않은 이유를 판정합니다
 * @description 부른 후에 나간 요청만 봅니다. page.goto나 검색처럼 요청이 나가는 동작보다 먼저 부릅니다.
 */
export const watchKakao = (page: Page) => {
  const cspViolations: string[] = [];
  /** 끝까지 받지 못한 요청. 보낸 후 답이 없거나, 끊겼거나, 받다가 멈춘 것입니다 */
  const unfinished = new Set<Request>();
  /** 카카오가 4xx·5xx로 답한 요청 */
  const refused = new Map<Request, number>();

  page.on('console', message => {
    if (message.type() === 'error' && message.text().includes(CSP_VIOLATION))
      cspViolations.push(message.text());
  });
  page.on('request', request => unfinished.add(request));
  page.on('requestfinished', request => unfinished.delete(request));
  /* 지도를 옮기거나 화면을 떠날 때 브라우저가 취소한 요청은 연결 문제가 아닙니다 */
  page.on('requestfailed', request => {
    if (request.failure()?.errorText === 'net::ERR_ABORTED')
      unfinished.delete(request);
  });
  page.on('response', response => {
    if (
      response.status() >= 400 &&
      KAKAO_HOST.test(getHost(response.request()))
    )
      refused.set(response.request(), response.status());
  });

  /**
   * 조건이 맞을 때까지 기다립니다
   * @description 시간 안에 맞지 않으면 이유를 나눕니다.
   * CSP 위반이나 4xx·5xx 응답은 앱이나 카카오의 실제 변화이므로 실패이고, 카카오의 응답을 받지 못했으면 건너뜁니다.
   * 카카오에 요청하지 않았거나 모두 받았는데도 맞지 않으면 앱의 문제이므로 실패입니다.
   */
  const waitFor = async (condition: () => boolean): Promise<void> => {
    try {
      await page.waitForFunction(condition, undefined, {
        timeout: KAKAO_TIMEOUT_MS,
      });
    } catch (error) {
      if (!(error instanceof errors.TimeoutError)) throw error;

      if (cspViolations.length)
        throw new Error(`CSP가 카카오를 막음: ${cspViolations.join('\n')}`);
      if (refused.size)
        throw new Error(
          `카카오가 거절함(${[...new Set(refused.values())].join(', ')}): ${summarize([...refused.keys()])}`,
        );

      const pending = [...unfinished];
      const kakao = pending.filter(request =>
        KAKAO_HOST.test(getHost(request)),
      );
      if (kakao.length) skipAsUnreachable(kakao);

      throw new Error(
        `지도나 검색 결과가 나오지 않음. 받지 못한 요청: ${summarize(pending) || '없음'}`,
      );
    }
  };

  return { cspViolations, waitFor };
};
