'use server';

import { createServerClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';

/**
 * Login form data type
 */
export interface LoginFormData {
  email: string;
  password: string;
}

/**
 * Login errors type
 */
export interface LoginErrors {
  email?: string;
  password?: string;
  general?: string;
}

/**
 * Main login action
 */
export async function loginUser(formData: LoginFormData): Promise<{
  success: boolean;
  error?: LoginErrors;
  redirect?: string;
}> {
  const errors: LoginErrors = {};

  // Validate email
  if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
    errors.email = 'Valid email is required';
  }

  // Validate password
  if (!formData.password) {
    errors.password = 'Password is required';
  }

  // Return if there are validation errors
  if (Object.keys(errors).length > 0) {
    return { success: false, error: errors };
  }

  try {
    const supabase = await createServerClient();

    // Attempt sign in
    const { data, error } = await supabase.auth.signInWithPassword({
      email: formData.email.toLowerCase(),
      password: formData.password,
    });

    if (error) {
      if (error.message.includes('Invalid login credentials')) {
        return {
          success: false,
          error: { email: 'Invalid email or password' },
        };
      }
      if (error.message.includes('Email not confirmed')) {
        return {
          success: false,
          error: { email: 'Please verify your email address' },
        };
      }
      return {
        success: false,
        error: { general: error.message },
      };
    }

    if (!data.user) {
      return {
        success: false,
        error: { general: 'Login failed' },
      };
    }

    // Get user profile to determine redirect
    const { data: profile } = await supabase
      .from('users')
      .select('role, is_verified')
      .eq('auth_id', data.user.id)
      .single();

    // Determine redirect based on role
    let redirectUrl = '/home';
    if (profile?.role === 'super_admin') {
      redirectUrl = '/admin';
    } else if (profile?.role === 'rt_admin') {
      redirectUrl = '/dashboard';
    }

    return {
      success: true,
      redirect: redirectUrl,
    };
  } catch (error) {
    console.error('Login error:', error);
    return {
      success: false,
      error: { general: 'An unexpected error occurred. Please try again.' },
    };
  }
}

/**
 * Sign out action
 */
export async function signOut() {
  const supabase = await createServerClient();
  await supabase.auth.signOut();
  redirect('/login');
}
