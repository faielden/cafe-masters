'use client';

import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { Session } from '@supabase/supabase-js';
import { createFixtures, TEST_USER } from '@/app/test/session/fixtures';
import { readTestSession } from '@/app/test/session/options';
import { APP_PATHS, INTERNAL_PATHS } from '@/lib/paths';
import { bookmarkCafeQuery } from '@/queries/supabase/bookmark';
import { collectionCafeQuery } from '@/queries/supabase/collection';
import { recommendationCafeQuery } from '@/queries/supabase/recommendation';
import { useUserStore } from '@/stores/user';
import { replacePath } from '@/utils/shared/navigation';
import { createBrowserSupabaseClient } from '@/utils/supabase/client';

/** 카드 상세를 새로고침했을 때 돌아갈 주소. /test/session이 적어 둡니다 */
export const TEST_SESSION_PATH_KEY = 'testSessionPath';

const CARD_DETAIL = '/collection/detail/';

/**
 * 시험 세션이 켜진 동안의 모든 요청
 * @description 조회는 고정 데이터로 답하고, 저장과 Supabase 요청은 보내지 않고 실패시킵니다.
 * 이 브라우저에 실제로 로그인되어 있어도 운영 데이터가 바뀌지 않습니다.
 */
const interceptFetch = (responses: Record<string, unknown>) => {
  const send = window.fetch.bind(window);

  window.fetch = async (input, init) => {
    const isRequest = input instanceof Request;
    const url = new URL(isRequest ? input.url : input, window.location.href);
    const method = init?.method ?? (isRequest ? input.method : 'GET');

    const isDevServer = url.pathname.startsWith('/__nextjs');
    if (
      url.hostname.endsWith('.supabase.co') ||
      (method !== 'GET' && !isDevServer)
    )
      throw new Error('시험 세션에서는 저장하지 않습니다.');

    if (url.pathname in responses)
      return Response.json(responses[url.pathname]);

    /* 서버에는 로그인한 사용자가 없어 카드 상세로 가는 Link가 로그인 화면으로 넘어갑니다.
       앱 화면의 page는 모두 비어 있으므로 목록의 응답을 대신 받습니다. 주소는 그대로 바뀝니다 */
    if (url.pathname.startsWith(CARD_DETAIL)) {
      url.pathname = APP_PATHS.COLLECTION;
      return send(url, init);
    }

    return send(input, init);
  };

  /* 로그인 클라이언트는 만들어질 때의 fetch를 기억합니다. 가입과 로그아웃도 나가지 않게 따로 바꿉니다 */
  Object.assign(createBrowserSupabaseClient().auth, { fetch: window.fetch });
};

/** 고정 데이터와 가짜 사용자를 넣습니다. 개발 서버에서만 Providers가 그립니다 */
export default function TestSession() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const options = readTestSession();
    if (!options || document.documentElement.dataset.testSession) return;

    const { collection, bookmark, recommendation } = createFixtures(options);
    interceptFetch({
      [INTERNAL_PATHS.API_COLLECTION]: { data: collection },
      [INTERNAL_PATHS.API_BOOKMARK]: { data: bookmark },
      [INTERNAL_PATHS.API_RECOMMENDATION]: { data: recommendation },
    });

    /* 서버가 미리 받아 둔 실제 추천 목록에 밀리지 않도록 더 새로운 값으로 넣습니다 */
    const updater = { updatedAt: Date.now() + 24 * 60 * 60 * 1000 };
    queryClient.setQueryData(
      collectionCafeQuery.all(TEST_USER.id),
      { data: collection },
      updater,
    );
    queryClient.setQueryData(
      bookmarkCafeQuery.all(TEST_USER.id),
      { data: bookmark },
      updater,
    );
    queryClient.setQueryData(
      recommendationCafeQuery.all(),
      recommendation,
      updater,
    );

    useUserStore.setState({
      session: {
        user: { id: TEST_USER.id, email: TEST_USER.email },
      } as Session,
      userId: TEST_USER.id,
      userEmail: TEST_USER.email,
      userNickname: TEST_USER.nickname,
      userAvatar: TEST_USER.avatar,
      isAdmin: options.isAdmin,
      isAuthReady: true,
    });

    /* /test/session에서도 이 컴포넌트가 떠 있습니다. 거기서 읽으면 목록으로 넘어가기 전에 지워집니다 */
    const path = sessionStorage.getItem(TEST_SESSION_PATH_KEY);
    if (path && window.location.pathname === APP_PATHS.COLLECTION) {
      sessionStorage.removeItem(TEST_SESSION_PATH_KEY);
      replacePath(path);
    }

    /* 캡처 스크립트가 기다리는 표시 */
    document.documentElement.dataset.testSession = 'ready';
  }, [queryClient]);

  return null;
}
