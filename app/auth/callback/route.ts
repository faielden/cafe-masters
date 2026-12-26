import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/utils/supabase/server';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code: string | null = searchParams.get('code');
  const type: string | null = searchParams.get('type');

  if (code) {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      // 비밀번호 재설정 플로우
      if (type === 'recovery') return NextResponse.redirect(`${origin}/reset-password`);

      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: userData, error: userError } = await supabase
          .from('user')
          .select('nickname')
          .eq('user_id', user.id)
          .maybeSingle();

        /* 조회하지 못한 것은 닉네임이 없는 것이 아닙니다 */
        if (!userError && !userData?.nickname) return NextResponse.redirect(`${origin}/onboarding/profile-setup`);
      }

      return NextResponse.redirect(`${origin}/main`);
    }
  }

  return NextResponse.redirect(`${origin}/signin?error=${type === 'recovery' ? 'recovery' : 'social'}`);
}