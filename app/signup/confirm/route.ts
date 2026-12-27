import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/utils/supabase/server';
import { APP_PATHS } from '@/lib/paths';

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');

  if (code) {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${requestUrl.origin}${APP_PATHS.COLLECT}`);
  }

  /* 다른 기기에서 열면 여기서 로그인할 수는 없지만 이메일 인증은 끝나 있습니다 */
  return NextResponse.redirect(`${requestUrl.origin}${APP_PATHS.SIGNIN}?error=confirm`);
}