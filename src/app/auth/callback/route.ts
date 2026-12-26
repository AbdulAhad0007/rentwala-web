import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';

/** OAuth (PKCE) callback: exchange the code, then route by profile completion. */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get('code');
  const nextParam = searchParams.get('next') ?? '/dashboard';
  const next = nextParam.startsWith('/') && !nextParam.startsWith('//') ? nextParam : '/dashboard';

  if (!code) return NextResponse.redirect(`${origin}/login?error=missing_code`);

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) return NextResponse.redirect(`${origin}/login?error=oauth`);

  const { data: profile } = await supabase
    .from('profiles')
    .select('profile_completed_at')
    .eq('id', data.user.id)
    .maybeSingle<{ profile_completed_at: string | null }>();

  return NextResponse.redirect(`${origin}${profile?.profile_completed_at ? next : '/onboarding'}`);
}
