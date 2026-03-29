"use client";

import Image from "next/image";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { AdBanner } from "@/types";

interface AdCarouselProps {
  ads: AdBanner[];
}

export function AdCarousel({ ads }: AdCarouselProps) {
  if (!ads || ads.length === 0) {
    return null;
  }

  return (
    <section className="mb-6" aria-label="Sponsored advertisements">
      <Carousel
        opts={{
          align: "start",
          loop: true,
        }}
        className="w-full"
      >
        <CarouselContent>
          {ads.map((ad) => (
            <CarouselItem key={ad.id}>
              <Link href={ad.target_url || "#"} className="block">
                <Card className="overflow-hidden border-0 shadow-md">
                  <CardContent className="relative aspect-[16/6] p-0">
                    <Image
                      src={ad.image_url || "/placeholder-ad.svg"}
                      alt={ad.title}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 640px"
                    />
                    {/* Ad label */}
                    <span className="absolute left-2 top-2 rounded bg-black/60 px-2 py-0.5 text-xs text-white">
                      Ad
                    </span>
                  </CardContent>
                </Card>
              </Link>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="left-2 -ml-2 h-7 w-7 md:left-4" />
        <CarouselNext className="right-2 -mr-2 h-7 w-7 md:right-4" />
      </Carousel>

      {/* Carousel indicators */}
      <div className="mt-3 flex justify-center gap-2">
        {ads.map((_, index) => (
          <button
            key={index}
            className="h-1.5 w-1.5 rounded-full bg-muted-foreground/30 transition-all data-[active]:w-4 data-[active]:bg-primary"
            aria-label={`Go to slide ${index + 1}`}
            data-active={index === 0}
          />
        ))}
      </div>
    </section>
  );
}
