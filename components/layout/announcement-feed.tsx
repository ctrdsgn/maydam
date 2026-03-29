"use client";

import { useState } from "react";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Announcement, SessionUser } from "@/types";
import { AlertCircle, Megaphone, Clock, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface AnnouncementFeedProps {
  announcements: Announcement[];
  user: SessionUser | null;
}

export function AnnouncementFeed({ announcements, user }: AnnouncementFeedProps) {
  const [activeTab, setActiveTab] = useState<"all" | "rt">("all");

  // Filter announcements based on user's RT code
  const userRtCode = user?.rt_code;
  
  const rtAnnouncements = announcements.filter(
    (a) => a.target_rt === userRtCode
  );
  
  const kelurahanAnnouncements = announcements.filter(
    (a) => a.target_rt === null
  );

  const displayAnnouncements = activeTab === "rt" 
    ? [...rtAnnouncements, ...kelurahanAnnouncements]
    : announcements;

  const getPriorityColor = (priority: Announcement["priority"]) => {
    switch (priority) {
      case "urgent":
        return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";
      case "high":
        return "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400";
      case "normal":
        return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400";
      case "low":
        return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400";
    }
  };

  const getPriorityLabel = (priority: Announcement["priority"]) => {
    const labels = {
      urgent: "Urgent",
      high: "High",
      normal: "Normal",
      low: "Low",
    };
    return labels[priority];
  };

  if (!announcements || announcements.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <Megaphone className="mb-4 h-12 w-12 text-muted-foreground/50" />
          <h3 className="text-lg font-semibold">No Announcements</h3>
          <p className="text-sm text-muted-foreground">
            Check back later for updates from your RT and Kelurahan.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <section className="mb-6" aria-label="Community announcements">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <Megaphone className="h-5 w-5" />
          Announcements
        </h2>
        {userRtCode && (
          <span className="text-xs text-muted-foreground">
            RT: {userRtCode}
          </span>
        )}
      </div>

      {/* Tab filter for RT-specific vs all announcements */}
      {userRtCode && (
        <Tabs
          defaultValue="all"
          className="mb-4"
          onValueChange={(v) => setActiveTab(v as "all" | "rt")}
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="rt">My RT</TabsTrigger>
          </TabsList>
        </Tabs>
      )}

      <ScrollArea className="h-[400px] pr-4">
        <div className="space-y-3">
          {displayAnnouncements.map((announcement) => (
            <Card
              key={announcement.id}
              className={cn(
                "transition-colors hover:bg-muted/50",
                announcement.target_rt === userRtCode && "border-l-4 border-l-primary"
              )}
            >
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-base font-semibold leading-tight">
                    {announcement.title}
                  </CardTitle>
                  <span
                    className={cn(
                      "shrink-0 rounded px-2 py-0.5 text-xs font-medium",
                      getPriorityColor(announcement.priority)
                    )}
                  >
                    {getPriorityLabel(announcement.priority)}
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <p className="mb-3 line-clamp-2 text-sm text-muted-foreground">
                  {announcement.content}
                </p>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>
                      {format(new Date(announcement.published_at), "d MMM yyyy", {
                        locale: id,
                      })}
                    </span>
                  </div>
                  {announcement.target_rt ? (
                    <span className="flex items-center gap-1 text-primary">
                      <AlertCircle className="h-3 w-3" />
                      RT Only
                    </span>
                  ) : (
                    <span className="text-muted-foreground">Kelurahan-wide</span>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </ScrollArea>

      {/* View all link */}
      <button className="mt-3 flex w-full items-center justify-center gap-1 text-sm font-medium text-primary">
        View all announcements
        <ChevronRight className="h-4 w-4" />
      </button>
    </section>
  );
}
