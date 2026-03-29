import { LoginForm } from './LoginForm';
import Link from 'next/link';

export default function LoginPage() {
  return (
    <div className="min-h-full flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h1 className="text-3xl font-bold text-center text-gray-900">
          Welcome Back
        </h1>
        <p className="mt-2 text-center text-sm text-gray-600">
          Sign in to your Mundam Community account
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 border border-gray-200">
          <LoginForm />

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">
                  Don&apos;t have an account?
                </span>
              </div>
            </div>

            <div className="mt-6">
              <Link
                href="/register"
                className="w-full flex justify-center py-3 px-4 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition"
              >
                Create account
              </Link>
            </div>
          </div>
        </div>

        {/* Info Cards */}
        <div className="mt-6 space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-amber-900">
              📧 Email Verification Required
            </h3>
            <p className="mt-2 text-xs text-amber-800">
              After registration, please check your email to verify your account.
              Some features may be limited until verification is complete.
            </p>
          </div>

          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-purple-900">
              🔐 User Roles
            </h3>
            <ul className="mt-2 text-xs text-purple-800 space-y-1">
              <li>• <strong>Resident:</strong> Browse marketplace, submit reports</li>
              <li>• <strong>RT Admin:</strong> Manage announcements, view reports</li>
              <li>• <strong>Super Admin:</strong> Full platform access</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
