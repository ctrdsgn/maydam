import { getCurrentUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { BottomNav } from '@/components/layout/bottom-nav';

/**
 * Dashboard Layout
 * Shared layout for authenticated pages with bottom navigation
 */
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto pb-20">
        <div className="container mx-auto max-w-lg px-4 py-4">
          {children}
        </div>
      </main>

      {/* Bottom Navigation Bar (Mobile-First) */}
      <BottomNav />
    </div>
  );
}
