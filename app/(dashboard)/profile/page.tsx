import { getCurrentUser, getUserRtCode } from '@/lib/auth';
import { signOut } from '@/lib/auth-actions';
import { redirect } from 'next/navigation';
import { MobileLayout } from "@/components/layout/mobile-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User, Settings, LogOut, Bell, Shield, ChevronRight } from "lucide-react";

const menuItems = [
  { icon: Bell, label: "Notifikasi", href: "/profile/notifications" },
  { icon: Shield, label: "Privasi", href: "/profile/privacy" },
  { icon: Settings, label: "Pengaturan", href: "/profile/settings" },
];

/**
 * Profile Page - User profile and settings
 */
export default async function ProfilePage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  const rtCode = await getUserRtCode();

  return (
    <MobileLayout>
      <header className="mb-4">
        <h1 className="text-xl font-bold text-foreground">Profil</h1>
      </header>

      {/* Profile Card */}
      <Card className="mb-4">
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <User className="h-8 w-8" />
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-semibold">{user.full_name}</h2>
              <p className="text-sm text-muted-foreground">{user.email}</p>
              <div className="mt-1 flex items-center gap-2">
                {rtCode && (
                  <span className="rounded bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                    {rtCode}
                  </span>
                )}
                {user.is_verified && (
                  <span className="rounded bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                    Terverifikasi
                  </span>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Menu Items */}
      <Card className="mb-4">
        <CardContent className="p-0">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.label}
                href={item.href}
                className="flex items-center justify-between border-b p-4 last:border-b-0 hover:bg-muted/50"
              >
                <div className="flex items-center gap-3">
                  <Icon className="h-5 w-5 text-muted-foreground" />
                  <span className="font-medium">{item.label}</span>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </a>
            );
          })}
        </CardContent>
      </Card>

      {/* Logout Button */}
      <form action={signOut}>
        <Button variant="outline" className="w-full gap-2 text-destructive">
          <LogOut className="h-4 w-4" />
          Keluar
        </Button>
      </form>

      <div className="h-8" />
    </MobileLayout>
  );
}
