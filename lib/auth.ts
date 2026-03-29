import { createServerClient } from '@/lib/supabase/server';
import type { UserRole, UserProfile, SessionUser } from '@/types';

/**
 * Get the current authenticated user with profile data
 * Returns null if not authenticated
 */
export async function getCurrentUser(): Promise<SessionUser | null> {
  try {
    const supabase = await createServerClient();
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      return null;
    }

    // Get user profile from database
    const { data: profile, error } = await supabase
      .from('users')
      .select('id, role, rt_code, is_verified, full_name')
      .eq('auth_id', session.user.id)
      .single();

    if (error || !profile) {
      return null;
    }

    return {
      id: profile.id,
      email: session.user.email!,
      role: profile.role as UserRole,
      rt_code: profile.rt_code,
      is_verified: profile.is_verified,
      full_name: profile.full_name,
    };
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
}

/**
 * Get the full user profile with all fields
 */
export async function getUserProfile(): Promise<UserProfile | null> {
  try {
    const supabase = await createServerClient();
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      return null;
    }

    const { data: profile, error } = await supabase
      .from('users')
      .select('*')
      .eq('auth_id', session.user.id)
      .single();

    if (error || !profile) {
      return null;
    }

    return profile as UserProfile;
  } catch (error) {
    console.error('Error getting user profile:', error);
    return null;
  }
}

/**
 * Check if user has a specific role
 */
export async function hasRole(requiredRole: UserRole | UserRole[]): Promise<boolean> {
  const user = await getCurrentUser();
  if (!user) return false;

  const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
  return roles.includes(user.role);
}

/**
 * Check if user is a verified resident
 */
export async function isVerifiedResident(): Promise<boolean> {
  const user = await getCurrentUser();
  return user?.is_verified === true && user.role === 'resident';
}

/**
 * Check if user is an RT admin
 */
export async function isRtAdmin(): Promise<boolean> {
  const user = await getCurrentUser();
  return user?.role === 'rt_admin';
}

/**
 * Check if user is a super admin
 */
export async function isSuperAdmin(): Promise<boolean> {
  const user = await getCurrentUser();
  return user?.role === 'super_admin';
}

/**
 * Get user's RT code
 */
export async function getUserRtCode(): Promise<string | null> {
  const user = await getCurrentUser();
  return user?.rt_code || null;
}
