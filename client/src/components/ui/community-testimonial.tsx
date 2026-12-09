import React from "react";
import { cn } from "@/lib/utils";

export interface TestimonialItem {
  id: string;
  quote: string;
  authorName: string;
  authorTitle: string;
  rating?: string;
  avatarUrl?: string;
  initials?: string;
}

export interface TestimonialRow {
  id: string;
  speed?: string;
  direction?: "left" | "right";
  testimonials: TestimonialItem[];
}

export interface TestimonialsData {
  kicker?: string;
  title: string;
  subtitle: string;
  rows: TestimonialRow[];
}

export const TestimonialCard: React.FC<TestimonialItem & { className?: string }> = ({
  quote,
  authorName,
  authorTitle,
  rating = "5.0",
  avatarUrl,
  initials,
  className,
}) => {
  const fallbackInitials =
    initials ||
    authorName
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  return (
    <article
      className={cn(
        "testimonial-card flex flex-col justify-between gap-5 p-6 bg-[#ffffff] border border-[#e2e8f0] hover:border-[#090d16]/40 rounded-[14px] w-[320px] sm:w-[380px] flex-shrink-0 transition-colors",
        className
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="font-condensed text-[28px] font-bold leading-none text-[#090d16] tabular-nums">
          {rating}
        </span>
        <span className="text-[11px] font-semibold tracking-[0.06em] uppercase px-3 py-1 rounded-[24px] bg-[#090d16] text-[#ffffff]">
          VERIFIED
        </span>
      </div>

      <blockquote className="text-[#090d16] text-[15px] sm:text-[16px] leading-relaxed">
        &ldquo;{quote}&rdquo;
      </blockquote>

      <div className="flex items-center gap-3 pt-4 border-t border-[#e2e8f0]">
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={authorName}
            width={40}
            height={40}
            loading="lazy"
            className="w-10 h-10 rounded-full bg-[#f8fafc] border border-[#e2e8f0] object-cover shrink-0"
          />
        ) : (
          <div
            aria-hidden="true"
            className="w-10 h-10 rounded-full bg-[#f8fafc] border border-[#e2e8f0] flex items-center justify-center font-condensed text-[14px] font-bold text-[#090d16] shrink-0"
          >
            {fallbackInitials}
          </div>
        )}
        <div className="min-w-0">
          <h3 className="text-[14px] font-semibold text-[#090d16] truncate">{authorName}</h3>
          <p className="text-[12.5px] text-[#475569] truncate">{authorTitle}</p>
        </div>
      </div>
    </article>
  );
};

export interface HorizontalScrollerProps {
  children: React.ReactNode;
  speed?: string;
  direction?: "left" | "right";
}

export const HorizontalScroller: React.FC<HorizontalScrollerProps> = ({
  children,
  speed = "40s",
  direction = "left",
}) => {
  const animationClass =
    direction === "right" ? "animate-scroll-horizontal-reverse" : "animate-scroll-horizontal";

  return (
    <div className="w-full overflow-hidden group relative mask-fade">
      <div
        className={`flex w-max ${animationClass} group-hover:[animation-play-state:paused]`}
        style={{ ["--scroll-duration" as string]: speed }}
      >
        <div className="flex items-stretch gap-5 px-2.5">{children}</div>
        <div className="flex items-stretch gap-5 px-2.5" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
};

export default function TestimonialsSection({ data }: { data: TestimonialsData }) {
  return (
    <div className="testimonials-section relative flex flex-col gap-6 w-full max-w-[1200px] mx-auto px-6">
      <div className="kv-section-header flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="min-w-0">
          {data.kicker && (
            <div className="kv-kicker inline-flex items-center gap-2 text-[#475569] mb-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0099ff]" aria-hidden="true" />
              <span>{data.kicker}</span>
            </div>
          )}
          <h2 className="kv-heading text-[#090d16]">{data.title}</h2>
          <p className="kv-body text-[#475569] mt-1.5 max-w-[54ch]">{data.subtitle}</p>
        </div>
        <div className="flex items-baseline gap-3 shrink-0">
          <span className="font-condensed text-[44px] font-extrabold leading-none tracking-[-0.02em] text-[#090d16] tabular-nums">
            5.0
          </span>
          <div className="text-[13px] text-[#475569] leading-snug">
            <span className="block font-semibold text-[#090d16]">Verified Dispatches</span>
            <span>Crest, fabric &amp; fit rating</span>
          </div>
        </div>
      </div>

      <div className="kv-review-track flex flex-col gap-5 w-full">
        {data.rows.map((row) => (
          <HorizontalScroller key={row.id} speed={row.speed} direction={row.direction}>
            {row.testimonials.map((t) => (
              <TestimonialCard
                key={t.id}
                id={t.id}
                quote={t.quote}
                authorName={t.authorName}
                authorTitle={t.authorTitle}
                rating={t.rating}
                avatarUrl={t.avatarUrl}
                initials={t.initials}
              />
            ))}
          </HorizontalScroller>
        ))}
      </div>
    </div>
  );
}
