import { getCurrentUser, getUserRtCode } from '@/lib/auth';
import { createServerClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { AdCarousel } from '@/components/layout/ad-carousel';
import { AnnouncementFeed } from '@/components/layout/announcement-feed';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Store, Building2, Plus, Megaphone } from 'lucide-react';
import type { AdBanner, Announcement, SessionUser } from '@/types';

// Quick action buttons data
const quickActions = [
  {
    label: "Lapor RT",
    icon: AlertTriangle,
    href: "/report",
    color: "bg-red-500 hover:bg-red-600",
  },
  {
    label: "Jual Produk",
    icon: Plus,
    href: "/market/sell",
    color: "bg-green-500 hover:bg-green-600",
  },
  {
    label: "Pasar",
    icon: Store,
    href: "/market",
    color: "bg-blue-500 hover:bg-blue-600",
  },
  {
    label: "Kelurahan",
    icon: Building2,
    href: "/kelurahan",
    color: "bg-purple-500 hover:bg-purple-600",
  },
];

/**
 * Home Page - Main dashboard for authenticated users
 */
export default async function HomePage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  const userRtCode = await getUserRtCode();

  // Fetch announcements and ads
  const [announcements, ads] = await Promise.all([
    getAnnouncements(userRtCode),
    getActiveAds(),
  ]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="mb-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-foreground">
              Mundam Portal
            </h1>
            <p className="text-sm text-muted-foreground">
              Selamat datang, {user.full_name}
            </p>
          </div>
          <Button variant="outline" size="sm" className="gap-2">
            <Megaphone className="h-4 w-4" />
            <span className="hidden sm:inline">Info</span>
          </Button>
        </div>
      </header>

      {/* Ad Carousel */}
      {ads.length > 0 && <AdCarousel ads={ads} />}

      {/* Quick Actions */}
      <section className="mb-6" aria-label="Quick actions">
        <div className="grid grid-cols-4 gap-2">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <a
                key={action.label}
                href={action.href}
                className="flex flex-col items-center gap-2"
              >
                <button
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl ${action.color} text-white shadow-lg transition-transform active:scale-95`}
                >
                  <Icon className="h-6 w-6" />
                </button>
                <span className="text-xs font-medium text-center leading-tight">
                  {action.label}
                </span>
              </a>
            );
          })}
        </div>
      </section>

      {/* Announcement Feed */}
      <AnnouncementFeed 
        announcements={announcements} 
        user={{ ...user, rt_code: userRtCode }} 
      />

      {/* Emergency Contacts Preview */}
      <section className="mb-6" aria-label="Emergency contacts">
        <Card className="bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-950/20 dark:to-orange-950/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-500 text-white">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">
                    Panic Button
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Kontak darurat 24/7
                  </p>
                </div>
              </div>
              <Button variant="outline" size="sm" className="gap-1">
                Buka
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Footer spacing for bottom nav */}
      <div className="h-8" />
    </div>
  );
}

/**
 * Fetch announcements for user's RT
 */
async function getAnnouncements(rtCode: string | null) {
  try {
    const supabase = await createServerClient();

    let query = supabase
      .from('announcements')
      .select('*')
      .eq('visibility', 'public')
      .order('published_at', { ascending: false })
      .limit(10);

    if (rtCode) {
      query = supabase
        .from('announcements')
        .select('*')
        .or(`target_rt.is.null,target_rt.eq.${rtCode}`)
        .eq('visibility', 'public')
        .order('published_at', { ascending: false })
        .limit(10);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching announcements:', error);
      return [];
    }

    return (data || []) as Announcement[];
  } catch (error) {
    console.error('Error fetching announcements:', error);
    return [];
  }
}

/**
 * Fetch active ad banners
 */
async function getActiveAds() {
  try {
    const supabase = await createServerClient();

    const { data, error } = await supabase
      .from('ad_banners')
      .select('*')
      .eq('is_active', true)
      .lte('start_date', new Date().toISOString())
      .gte('end_date', new Date().toISOString())
      .order('created_at', { ascending: false })
      .limit(5);

    if (error) {
      console.error('Error fetching ads:', error);
      return [];
    }

    return (data || []) as AdBanner[];
  } catch (error) {
    console.error('Error fetching ads:', error);
    return [];
  }
}
