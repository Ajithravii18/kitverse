import React from "react";
import { cn } from "@/lib/utils";

export interface VerticalTestimonialItem {
  id: string;
  quote: string;
  authorName: string;
  authorTitle: string;
  rating?: string;
  initials?: string;
}

export interface TestimonialsVerticalMarqueeProps {
  kicker?: string;
  title?: string;
  subtitle?: string;
  items: VerticalTestimonialItem[];
  className?: string;
}

function VerticalMarqueeCard({ item }: { item: VerticalTestimonialItem }) {
  const initials =
    item.initials ||
    item.authorName
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  return (
    <article className="flex flex-col justify-between gap-4 p-5 sm:p-6 bg-[#ffffff] border border-[#e2e8f0] hover:border-[#090d16]/40 rounded-[14px] transition-colors">
      <div className="flex items-center justify-between gap-3">
        <span className="font-condensed text-[26px] font-bold leading-none text-[#090d16] tabular-nums">
          {item.rating || "5.0"}
        </span>
        <span className="text-[10px] font-semibold tracking-[0.06em] uppercase px-2.5 py-1 rounded-[24px] bg-[#090d16] text-[#ffffff]">
          VERIFIED
        </span>
      </div>

      <blockquote className="text-[#090d16] text-[14.5px] sm:text-[15px] leading-relaxed">
        &ldquo;{item.quote}&rdquo;
      </blockquote>

      <div className="flex items-center gap-3 pt-3 border-t border-[#e2e8f0]">
        <div
          aria-hidden="true"
          className="w-9 h-9 rounded-full bg-[#f8fafc] border border-[#e2e8f0] flex items-center justify-center font-condensed text-[13px] font-bold text-[#090d16] shrink-0"
        >
          {initials}
        </div>
        <div className="min-w-0">
          <h3 className="text-[13.5px] font-semibold text-[#090d16] truncate">{item.authorName}</h3>
          <p className="text-[12px] text-[#475569] truncate">{item.authorTitle}</p>
        </div>
      </div>
    </article>
  );
}

function VerticalColumn({
  items,
  reverse = false,
  duration = "28s",
  className,
}: {
  items: VerticalTestimonialItem[];
  reverse?: boolean;
  duration?: string;
  className?: string;
}) {
  return (
    <div className={cn("relative overflow-hidden group h-full", className)}>
      <div
        className={cn(
          "flex flex-col gap-4 group-hover:[animation-play-state:paused]",
          reverse ? "animate-scroll-vertical-reverse" : "animate-scroll-vertical"
        )}
        style={{ ["--vertical-duration" as string]: duration }}
      >
        <div className="flex flex-col gap-4">
          {items.map((item) => (
            <VerticalMarqueeCard key={`${item.id}-a`} item={item} />
          ))}
        </div>
        <div className="flex flex-col gap-4" aria-hidden="true">
          {items.map((item) => (
            <VerticalMarqueeCard key={`${item.id}-b`} item={item} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function TestimonialsVerticalMarquee({
  kicker = "08 — Collector Dispatch",
  title = "What fans say",
  subtitle = "Verified collector dispatches across Europe and India.",
  items,
  className,
}: TestimonialsVerticalMarqueeProps) {
  const colOneItems = items;
  const colTwoItems = [...items.slice(1), items[0]].filter(Boolean);

  return (
    <div className={cn("max-w-[1200px] mx-auto px-6", className)}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
        {/* Left Anchor: Heading + Summary Score */}
        <div className="lg:col-span-4 kv-section-header">
          <div className="kv-kicker inline-flex items-center gap-2 text-[#475569] mb-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0099ff]" aria-hidden="true" />
            <span>{kicker}</span>
          </div>
          <h2 className="kv-heading text-[#090d16]">{title}</h2>
          <p className="kv-body text-[#475569] mt-2 max-w-[36ch]">{subtitle}</p>

          <div className="mt-6 pt-5 border-t border-[#e2e8f0] flex items-baseline gap-3">
            <span className="font-condensed text-[52px] font-extrabold leading-none tracking-[-0.02em] text-[#090d16] tabular-nums">
              5.0
            </span>
            <div className="text-[13px] text-[#475569] leading-snug">
              <span className="block font-semibold text-[#090d16]">Verified Dispatches</span>
              <span>Crest, fabric &amp; fit rating</span>
            </div>
          </div>
        </div>

        {/* Right Stage: Alternating Vertical Marquee Columns */}
        <div
          className="kv-review-track lg:col-span-8 h-[420px] sm:h-[480px] overflow-hidden mask-fade-vertical grid grid-cols-1 sm:grid-cols-2 gap-4"
          role="region"
          aria-label="Collector reviews"
        >
          <VerticalColumn items={colOneItems} duration="24s" />
          <VerticalColumn items={colTwoItems} reverse duration="28s" className="hidden sm:block" />
        </div>
      </div>
    </div>
  );
}
