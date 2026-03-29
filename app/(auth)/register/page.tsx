import { RegisterForm } from './RegisterForm';
import Link from 'next/link';

export default function RegisterPage() {
  return (
    <div className="min-h-full flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h1 className="text-3xl font-bold text-center text-gray-900">
          Create Account
        </h1>
        <p className="mt-2 text-center text-sm text-gray-600">
          Join the Mundam Community Portal
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 border border-gray-200">
          <RegisterForm />

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">
                  Already have an account?
                </span>
              </div>
            </div>

            <div className="mt-6">
              <Link
                href="/login"
                className="w-full flex justify-center py-3 px-4 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition"
              >
                Sign in instead
              </Link>
            </div>
          </div>
        </div>

        {/* Info Cards */}
        <div className="mt-6 space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-blue-900">
              🏘️ Verified Resident Benefits
            </h3>
            <ul className="mt-2 text-xs text-blue-800 space-y-1">
              <li>• Post products in the marketplace</li>
              <li>• View seller contact information</li>
              <li>• Submit reports to your RT</li>
              <li>• See RT-specific announcements</li>
            </ul>
          </div>

          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-green-900">
              ✓ Get Verified Instantly
            </h3>
            <p className="mt-2 text-xs text-green-800">
              If you have a <strong>Unique RT Code</strong> (e.g., MUNDAM-01), 
              select the checkbox during registration to get instant verification.
            </p>
            <p className="mt-2 text-xs text-green-800">
              Don&apos;t have a code? Contact your local RT administrator or 
              verify later using your NIK.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
