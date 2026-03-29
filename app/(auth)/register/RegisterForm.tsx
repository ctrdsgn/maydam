'use client';

import { useState, useTransition } from 'react';
import { registerUser, getValidRtCodes, type RegisterFormData, type RegisterErrors } from './actions';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

/**
 * Registration Form Component
 * 
 * Features:
 * - Email/Password authentication via Supabase Auth
 * - Optional NIK (National ID) for identity verification
 * - RT Code dropdown for automatic verification
 * - Mobile-first responsive design
 */
export function RegisterForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [successMessage, setSuccessMessage] = useState<string>('');
  const [validRtCodes, setValidRtCodes] = useState<string[]>([]);
  
  const [formData, setFormData] = useState<RegisterFormData>({
    email: '',
    password: '',
    full_name: '',
    nik: '',
    rt_code: '',
    phone: '',
    address: '',
  });

  const [showRtCodeField, setShowRtCodeField] = useState(false);

  // Load valid RT codes on mount
  useEffect(() => {
    getValidRtCodes().then(setValidRtCodes);
  }, []);

  /**
   * Handle input changes
   */
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name as keyof RegisterErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  /**
   * Handle RT Code toggle
   */
  const handleRtCodeToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
    setShowRtCodeField(e.target.checked);
    if (!e.target.checked) {
      setFormData((prev) => ({ ...prev, rt_code: '' }));
      setErrors((prev) => ({ ...prev, rt_code: undefined }));
    }
  };

  /**
   * Handle form submission
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage('');
    setErrors({});

    // Prepare form data (remove empty fields)
    const submitData: RegisterFormData = {
      email: formData.email,
      password: formData.password,
      full_name: formData.full_name,
      nik: formData.nik || undefined,
      rt_code: formData.rt_code || undefined,
      phone: formData.phone || undefined,
      address: formData.address || undefined,
    };

    startTransition(async () => {
      const result = await registerUser(submitData);

      if (result.success) {
        setSuccessMessage(result.message || 'Registration successful!');
        
        // Redirect after short delay
        setTimeout(() => {
          router.push('/login?registered=true');
        }, 2000);
      } else {
        setErrors(result.error || { general: 'Registration failed' });
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Full Name */}
      <div>
        <label htmlFor="full_name" className="block text-sm font-medium text-gray-700 mb-1">
          Full Name <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          id="full_name"
          name="full_name"
          value={formData.full_name}
          onChange={handleInputChange}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition ${
            errors.full_name ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="Enter your full name"
          disabled={isPending}
          required
        />
        {errors.full_name && (
          <p className="mt-1 text-sm text-red-500">{errors.full_name}</p>
        )}
      </div>

      {/* Email */}
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
          Email <span className="text-red-500">*</span>
        </label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleInputChange}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition ${
            errors.email ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="you@example.com"
          disabled={isPending}
          required
        />
        {errors.email && (
          <p className="mt-1 text-sm text-red-500">{errors.email}</p>
        )}
      </div>

      {/* Password */}
      <div>
        <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
          Password <span className="text-red-500">*</span>
        </label>
        <input
          type="password"
          id="password"
          name="password"
          value={formData.password}
          onChange={handleInputChange}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition ${
            errors.password ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="Min. 8 characters"
          disabled={isPending}
          required
          minLength={8}
        />
        {errors.password && (
          <p className="mt-1 text-sm text-red-500">{errors.password}</p>
        )}
        <p className="mt-1 text-xs text-gray-500">
          Must be at least 8 characters long
        </p>
      </div>

      {/* NIK (Optional) */}
      <div>
        <label htmlFor="nik" className="block text-sm font-medium text-gray-700 mb-1">
          NIK (National ID) <span className="text-gray-400">(Optional)</span>
        </label>
        <input
          type="text"
          id="nik"
          name="nik"
          value={formData.nik}
          onChange={handleInputChange}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition ${
            errors.nik ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="16-digit NIK number"
          disabled={isPending}
          maxLength={16}
          pattern="\d{16}"
        />
        {errors.nik && (
          <p className="mt-1 text-sm text-red-500">{errors.nik}</p>
        )}
        <p className="mt-1 text-xs text-gray-500">
          Enter your 16-digit KTP number for verification
        </p>
      </div>

      {/* RT Code Checkbox */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <label className="flex items-start space-x-3 cursor-pointer">
          <input
            type="checkbox"
            checked={showRtCodeField}
            onChange={handleRtCodeToggle}
            className="mt-1 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            disabled={isPending}
          />
          <div className="flex-1">
            <span className="block text-sm font-medium text-gray-900">
              I have an RT Code
            </span>
            <span className="block text-xs text-gray-600">
              Enter your Unique RT Code (e.g., MUNDAM-01) for instant verification
            </span>
          </div>
        </label>
      </div>

      {/* RT Code Dropdown (conditional) */}
      {showRtCodeField && (
        <div className="animate-in fade-in slide-in-from-top-2 duration-200">
          <label htmlFor="rt_code" className="block text-sm font-medium text-gray-700 mb-1">
            Select Your RT Code <span className="text-red-500">*</span>
          </label>
          <select
            id="rt_code"
            name="rt_code"
            value={formData.rt_code}
            onChange={handleInputChange}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition ${
              errors.rt_code ? 'border-red-500' : 'border-gray-300'
            }`}
            disabled={isPending}
          >
            <option value="">Select your RT</option>
            {validRtCodes.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
          {errors.rt_code && (
            <p className="mt-1 text-sm text-red-500">{errors.rt_code}</p>
          )}
          <p className="mt-1 text-xs text-green-600 font-medium">
            ✓ Selecting an RT Code will auto-verify your account
          </p>
        </div>
      )}

      {/* Phone (Optional) */}
      <div>
        <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
          Phone Number <span className="text-gray-400">(Optional)</span>
        </label>
        <input
          type="tel"
          id="phone"
          name="phone"
          value={formData.phone}
          onChange={handleInputChange}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition ${
            errors.phone ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="08xx-xxxx-xxxx"
          disabled={isPending}
        />
      </div>

      {/* Address (Optional) */}
      <div>
        <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
          Address <span className="text-gray-400">(Optional)</span>
        </label>
        <textarea
          id="address"
          name="address"
          value={formData.address}
          onChange={handleInputChange}
          rows={3}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition ${
            errors.address ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="Your full address"
          disabled={isPending}
        />
      </div>

      {/* General Error */}
      {errors.general && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-sm text-red-600">{errors.general}</p>
        </div>
      )}

      {/* Success Message */}
      {successMessage && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-sm text-green-600">{successMessage}</p>
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isPending}
        className={`w-full py-3 px-4 rounded-lg font-medium text-white transition ${
          isPending
            ? 'bg-blue-400 cursor-not-allowed'
            : 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800'
        }`}
      >
        {isPending ? (
          <span className="flex items-center justify-center">
            <svg
              className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            Creating Account...
          </span>
        ) : (
          'Create Account'
        )}
      </button>

      {/* Terms */}
      <p className="text-xs text-gray-500 text-center">
        By creating an account, you agree to our{' '}
        <a href="/terms" className="text-blue-600 hover:underline">
          Terms of Service
        </a>{' '}
        and{' '}
        <a href="/privacy" className="text-blue-600 hover:underline">
          Privacy Policy
        </a>
      </p>
    </form>
  );
}
