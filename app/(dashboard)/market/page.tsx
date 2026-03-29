import { MobileLayout } from "@/components/layout/mobile-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Store, Filter, Search, Plus } from "lucide-react";

const categories = ["Semua", "Makanan", "Jasa", "Elektronik", "Fashion", "Lainnya"];

export default function MarketPage() {
  return (
    <MobileLayout>
      <header className="mb-4">
        <h1 className="text-xl font-bold text-foreground">Marketplace</h1>
        <p className="text-sm text-muted-foreground">
          Produk dan layanan warga Mundam
        </p>
      </header>

      {/* Search and Filter */}
      <div className="mb-4 flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Cari produk..."
            className="h-10 w-full rounded-lg border bg-background pl-9 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <Button variant="outline" size="icon">
          <Filter className="h-4 w-4" />
        </Button>
      </div>

      {/* Categories */}
      <section className="mb-6">
        <ScrollArea className="w-full whitespace-nowrap">
          <div className="flex gap-2 pb-2">
            {categories.map((cat) => (
              <Button key={cat} variant="secondary" size="sm" className="rounded-full">
                {cat}
              </Button>
            ))}
          </div>
        </ScrollArea>
      </section>

      {/* Empty State */}
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <Store className="mb-4 h-12 w-12 text-muted-foreground/50" />
          <h3 className="text-lg font-semibold">Belum ada produk</h3>
          <p className="mb-4 text-sm text-muted-foreground">
            Jadilah yang pertama menjual produk di marketplace Mundam.
          </p>
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Jual Produk
          </Button>
        </CardContent>
      </Card>

      <div className="h-8" />
    </MobileLayout>
  );
}
