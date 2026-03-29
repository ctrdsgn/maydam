"use client";

import { ReactNode } from "react";
import { BottomNav } from "./bottom-nav";
import { ScrollArea } from "@/components/ui/scroll-area";

interface MobileLayoutProps {
  children: ReactNode;
}

export function MobileLayout({ children }: MobileLayoutProps) {
  return (
    <div className="relative flex min-h-screen flex-col">
      {/* Main content area with bottom padding for nav bar */}
      <main className="flex-1 pb-16">
        <ScrollArea className="h-full">
          <div className="container mx-auto max-w-lg px-4 py-4">
            {children}
          </div>
        </ScrollArea>
      </main>

      {/* Bottom Navigation Bar */}
      <BottomNav />
    </div>
  );
}
