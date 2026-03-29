import { MobileLayout } from "@/components/layout/mobile-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Plus } from "lucide-react";

export default function ReportPage() {
  return (
    <MobileLayout>
      <header className="mb-4">
        <h1 className="text-xl font-bold text-foreground">Lapor RT</h1>
        <p className="text-sm text-muted-foreground">
          Laporkan masalah ke RT Anda
        </p>
      </header>

      {/* New Report Button */}
      <Button className="mb-4 w-full gap-2">
        <Plus className="h-4 w-4" />
        Buat Laporan Baru
      </Button>

      {/* Empty State */}
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <FileText className="mb-4 h-12 w-12 text-muted-foreground/50" />
          <h3 className="text-lg font-semibold">Belum ada laporan</h3>
          <p className="text-sm text-muted-foreground">
            Anda belum memiliki laporan. Buat laporan baru untuk melaporkan masalah ke RT.
          </p>
        </CardContent>
      </Card>

      <div className="h-8" />
    </MobileLayout>
  );
}
