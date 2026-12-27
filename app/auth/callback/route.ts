import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/utils/supabase/server';
import { APP_PATHS } from '@/lib/paths';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code: string | null = searchParams.get('code');
  const type: string | null = searchParams.get('type');

  if (code) {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      // 비밀번호 재설정 플로우
      if (type === 'recovery') return NextResponse.redirect(`${origin}${APP_PATHS.RESET_PASSWORD}`);

      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: userData, error: userError } = await supabase
          .from('user')
          .select('nickname')
          .eq('user_id', user.id)
          .maybeSingle();

        /* 조회하지 못한 것은 닉네임이 없는 것이 아닙니다 */
        if (!userError && !userData?.nickname) return NextResponse.redirect(`${origin}${APP_PATHS.PROFILE_SETUP}`);
      }

      return NextResponse.redirect(`${origin}${APP_PATHS.COLLECT}`);
    }
  }

  return NextResponse.redirect(`${origin}${APP_PATHS.SIGNIN}?error=${type === 'recovery' ? 'recovery' : 'social'}`);
}