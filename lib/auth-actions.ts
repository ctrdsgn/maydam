'use server';

import { createServerClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

/**
 * Sign out action
 * Can be used from any page to log out the user
 */
export async function signOut() {
  const supabase = await createServerClient();
  await supabase.auth.signOut();
  redirect('/login');
}
