'use server';

import { createServerClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

/**
 * Valid RT Codes - in production, fetch from database or config
 */
const VALID_RT_CODES = process.env.NEXT_PUBLIC_VALID_RT_CODES?.split(',') || [
  'MUNDAM-01',
  'MUNDAM-02',
  'MUNDAM-03',
  'MUNDAM-04',
];

/**
 * Registration form data type
 */
export interface RegisterFormData {
  email: string;
  password: string;
  full_name: string;
  nik?: string;
  rt_code?: string;
  phone?: string;
  address?: string;
}

/**
 * Validation errors type
 */
export interface RegisterErrors {
  email?: string;
  password?: string;
  full_name?: string;
  nik?: string;
  rt_code?: string;
  phone?: string;
  address?: string;
  general?: string;
}

/**
 * Validate RT Code format and existence
 * RT Code format: MUNDAM-XX where XX is 01-99
 */
function validateRtCode(rtCode: string): { valid: boolean; message?: string } {
  if (!rtCode || rtCode.trim() === '') {
    return { valid: false, message: 'RT Code is required' };
  }

  const normalizedCode = rtCode.trim().toUpperCase();
  
  // Check format: PREFIX-NN (e.g., MUNDAM-01)
  const rtCodePattern = /^[A-Z]+-\d{2}$/;
  if (!rtCodePattern.test(normalizedCode)) {
    return { 
      valid: false, 
      message: 'Invalid format. Use format: MUNDAM-01, MUNDAM-02, etc.' 
    };
  }

  // Check if RT code exists in valid list
  if (!VALID_RT_CODES.includes(normalizedCode)) {
    return { 
      valid: false, 
      message: 'RT Code not found. Please contact your RT administrator.' 
    };
  }

  return { valid: true };
}

/**
 * Validate NIK (National ID) format
 * NIK is 16 digits
 */
function validateNik(nik: string): { valid: boolean; message?: string } {
  if (!nik || nik.trim() === '') {
    return { valid: false, message: 'NIK is required' };
  }

  const nikPattern = /^\d{16}$/;
  if (!nikPattern.test(nik)) {
    return { valid: false, message: 'NIK must be 16 digits' };
  }

  return { valid: true };
}

/**
 * Main registration action
 * Handles both regular resident registration and RT Code-based verification
 */
export async function registerUser(formData: RegisterFormData): Promise<{
  success: boolean;
  error?: RegisterErrors;
  message?: string;
}> {
  const errors: RegisterErrors = {};

  // Validate email
  if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
    errors.email = 'Valid email is required';
  }

  // Validate password
  if (!formData.password || formData.password.length < 8) {
    errors.password = 'Password must be at least 8 characters';
  }

  // Validate full name
  if (!formData.full_name || formData.full_name.trim().length < 2) {
    errors.full_name = 'Full name is required';
  }

  // Validate RT Code if provided
  if (formData.rt_code) {
    const rtValidation = validateRtCode(formData.rt_code);
    if (!rtValidation.valid) {
      errors.rt_code = rtValidation.message;
    }
  }

  // Validate NIK if provided
  if (formData.nik) {
    const nikValidation = validateNik(formData.nik);
    if (!nikValidation.valid) {
      errors.nik = nikValidation.message;
    }
  }

  // Return if there are validation errors
  if (Object.keys(errors).length > 0) {
    return { success: false, error: errors };
  }

  try {
    const supabase = await createServerClient();

    // Check if email already exists in users table
    const { data: existingUser } = await supabase
      .from('users')
      .select('email')
      .eq('email', formData.email.toLowerCase())
      .single();

    if (existingUser) {
      return {
        success: false,
        error: { email: 'This email is already registered' },
      };
    }

    // Check if NIK already exists (if provided)
    if (formData.nik) {
      const { data: existingNik } = await supabase
        .from('users')
        .select('nik')
        .eq('nik', formData.nik)
        .single();

      if (existingNik) {
        return {
          success: false,
          error: { nik: 'This NIK is already registered' },
        };
      }
    }

    // Create auth user
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: formData.email.toLowerCase(),
      password: formData.password,
      options: {
        data: {
          full_name: formData.full_name.trim(),
        },
        emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/api/auth/callback`,
      },
    });

    if (authError) {
      // Handle specific auth errors
      if (authError.message.includes('User already registered')) {
        return {
          success: false,
          error: { email: 'This email is already registered' },
        };
      }
      return {
        success: false,
        error: { general: authError.message },
      };
    }

    if (!authData.user) {
      return {
        success: false,
        error: { general: 'Failed to create account' },
      };
    }

    // Determine verification status and role
    // Auto-verify if RT Code is valid
    const isVerified = !!formData.rt_code;
    const normalizedRtCode = formData.rt_code ? formData.rt_code.trim().toUpperCase() : null;

    // Update user profile in users table
    // Note: The trigger sync_user_from_auth creates a basic record, we update it here
    const { error: profileError } = await supabase
      .from('users')
      .update({
        nik: formData.nik || null,
        full_name: formData.full_name.trim(),
        phone: formData.phone || null,
        rt_code: normalizedRtCode,
        is_verified: isVerified,
        role: 'resident',
      })
      .eq('auth_id', authData.user.id);

    if (profileError) {
      console.error('Error updating profile:', profileError);
      // Don't fail the registration, just log the error
    }

    // If RT Code was provided, user is auto-verified
    if (isVerified && normalizedRtCode) {
      return {
        success: true,
        message: `Registration successful! You've been verified as a resident of RT ${normalizedRtCode}.`,
      };
    }

    return {
      success: true,
      message: 'Registration successful! Please check your email to verify your account.',
    };
  } catch (error) {
    console.error('Registration error:', error);
    return {
      success: false,
      error: { general: 'An unexpected error occurred. Please try again.' },
    };
  }
}

/**
 * Get list of valid RT Codes (for dropdown, if needed)
 */
export async function getValidRtCodes(): Promise<string[]> {
  return VALID_RT_CODES;
}
