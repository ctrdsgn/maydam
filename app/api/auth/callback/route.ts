import { createServerClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Auth callback handler
 * Called by Supabase after email confirmation or OAuth sign-in
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') || '/home';

  if (code) {
    try {
      const supabase = await createServerClient();
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);

      if (error) {
        console.error('Error exchanging code for session:', error);
        return NextResponse.redirect(new URL('/login?error=auth', request.url));
      }

      if (data.user) {
        // Get user profile to check verification status
        const { data: profile } = await supabase
          .from('users')
          .select('is_verified, role')
          .eq('auth_id', data.user.id)
          .single();

        // Determine redirect based on verification status and role
        let redirectUrl = next;
        
        if (!profile?.is_verified && profile?.role === 'resident') {
          // Unverified residents should complete verification
          redirectUrl = '/profile/verify';
        } else if (profile?.role === 'rt_admin') {
          redirectUrl = '/dashboard';
        } else if (profile?.role === 'super_admin') {
          redirectUrl = '/admin';
        }

        return NextResponse.redirect(new URL(redirectUrl, request.url));
      }
    } catch (error) {
      console.error('Auth callback error:', error);
      return NextResponse.redirect(new URL('/login?error=unknown', request.url));
    }
  }

  // No code, redirect to login
  return NextResponse.redirect(new URL('/login', request.url));
}
