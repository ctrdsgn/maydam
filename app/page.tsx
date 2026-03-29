import { MobileLayout } from "@/components/layout/mobile-layout";
import { AdCarousel } from "@/components/layout/ad-carousel";
import { AnnouncementFeed } from "@/components/layout/announcement-feed";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Megaphone, 
  AlertTriangle, 
  Store, 
  Building2,
  ChevronRight,
  Plus
} from "lucide-react";
import type { AdBanner, Announcement, SessionUser } from "@/types";

// Sample data - replace with actual API calls
const sampleAds: AdBanner[] = [
  {
    id: "1",
    title: "Toko Bangunan Jaya Abadi",
    image_url: "https://images.unsplash.com/photo-1581783342308-f792ca438912?w=800&h=300&fit=crop",
    target_url: "/market/1",
    position: "header",
    target_rt: null,
    advertiser_name: "Jaya Abadi",
    advertiser_contact: "081234567890",
    start_date: "2025-01-01",
    end_date: "2025-12-31",
    is_active: true,
    clicks_count: 0,
    impressions_count: 0,
    created_at: "2025-01-01T00:00:00Z",
    updated_at: "2025-01-01T00:00:00Z",
  },
  {
    id: "2",
    title: "Bengkel Motor Maju Jaya",
    image_url: "https://images.unsplash.com/photo-1599256621730-d3ae2c8f3b5d?w=800&h=300&fit=crop",
    target_url: "/market/2",
    position: "header",
    target_rt: null,
    advertiser_name: "Maju Jaya",
    advertiser_contact: "081234567891",
    start_date: "2025-01-01",
    end_date: "2025-12-31",
    is_active: true,
    clicks_count: 0,
    impressions_count: 0,
    created_at: "2025-01-01T00:00:00Z",
    updated_at: "2025-01-01T00:00:00Z",
  },
  {
    id: "3",
    title: "Warung Makan Bu Siti",
    image_url: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&h=300&fit=crop",
    target_url: "/market/3",
    position: "header",
    target_rt: null,
    advertiser_name: "Bu Siti",
    advertiser_contact: "081234567892",
    start_date: "2025-01-01",
    end_date: "2025-12-31",
    is_active: true,
    clicks_count: 0,
    impressions_count: 0,
    created_at: "2025-01-01T00:00:00Z",
    updated_at: "2025-01-01T00:00:00Z",
  },
];

const sampleAnnouncements: Announcement[] = [
  {
    id: "1",
    title: "Kerja Bakti Minggu Ini",
    content: "Diharapkan kehadiran seluruh warga RT 01 untuk kerja bakti membersihkan selokan dan lingkungan sekitar pada hari Minggu pukul 07.00 WIB.",
    target_rt: "MUNDAM-01",
    priority: "high",
    visibility: "rt_only",
    image_url: null,
    author_id: "admin-1",
    published_at: "2025-01-15T08:00:00Z",
    expires_at: null,
    created_at: "2025-01-15T08:00:00Z",
    updated_at: "2025-01-15T08:00:00Z",
  },
  {
    id: "2",
    title: "Posyandu Bulan Ini",
    content: "Posyandu untuk balita dan lansia akan dilaksanakan pada tanggal 20 Januari di balai kelurahan. Diharapkan kehadiran ibu-ibu dengan balitanya.",
    target_rt: null,
    priority: "normal",
    visibility: "public",
    image_url: null,
    author_id: "admin-2",
    published_at: "2025-01-14T08:00:00Z",
    expires_at: null,
    created_at: "2025-01-14T08:00:00Z",
    updated_at: "2025-01-14T08:00:00Z",
  },
  {
    id: "3",
    title: "Jadwal Ronda Malam",
    content: "Berikut jadwal ronda malam untuk minggu ini. Dimohon kepada warga yang mendapat giliran untuk hadir tepat waktu.",
    target_rt: "MUNDAM-01",
    priority: "normal",
    visibility: "rt_only",
    image_url: null,
    author_id: "admin-1",
    published_at: "2025-01-13T08:00:00Z",
    expires_at: null,
    created_at: "2025-01-13T08:00:00Z",
    updated_at: "2025-01-13T08:00:00Z",
  },
  {
    id: "4",
    title: "Peringatan Dini Cuaca",
    content: "BMKG memperingatkan kemungkinan hujan lebat dalam 3 hari ke depan. Dimohon warga untuk tetap waspada terhadap banjir dan longsor.",
    target_rt: null,
    priority: "urgent",
    visibility: "public",
    image_url: null,
    author_id: "admin-2",
    published_at: "2025-01-12T08:00:00Z",
    expires_at: null,
    created_at: "2025-01-12T08:00:00Z",
    updated_at: "2025-01-12T08:00:00Z",
  },
];

// Quick action buttons data
const quickActions = [
  {
    label: "Lapor RT",
    icon: AlertTriangle,
    href: "/report/new",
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

// Mock user - replace with actual auth
const mockUser: SessionUser | null = {
  id: "user-1",
  email: "user@example.com",
  role: "resident",
  rt_code: "MUNDAM-01",
  is_verified: true,
  full_name: "John Doe",
};

export default function HomePage() {
  return (
    <MobileLayout>
      {/* Header */}
      <header className="mb-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-foreground">
              Mundam Portal
            </h1>
            <p className="text-sm text-muted-foreground">
              Selamat datang, {mockUser?.full_name || "Tamu"}
            </p>
          </div>
          <Button variant="outline" size="sm" className="gap-2">
            <Megaphone className="h-4 w-4" />
            <span className="hidden sm:inline">Info</span>
          </Button>
        </div>
      </header>

      {/* Ad Carousel */}
      <AdCarousel ads={sampleAds} />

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
        announcements={sampleAnnouncements} 
        user={mockUser} 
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
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Footer spacing for bottom nav */}
      <div className="h-8" />
    </MobileLayout>
  );
}
