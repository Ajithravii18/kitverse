'use client';

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import type { CategoryBladeItem } from './home-hero-landing-scroll-animation';

interface FocusCardProps {
  card: CategoryBladeItem;
  index: number;
  hovered: number | null;
  setHovered: React.Dispatch<React.SetStateAction<number | null>>;
  onNavigate?: (link: string) => void;
  cardRef?: (el: HTMLDivElement | null) => void;
}

const FocusCard = React.memo(
  ({
    card,
    index,
    hovered,
    setHovered,
    onNavigate,
    cardRef,
  }: FocusCardProps) => {
    const isFocused = hovered === index;
    const isDimmed = hovered !== null && hovered !== index;

    return (
      <div
        ref={cardRef}
        onMouseEnter={() => setHovered(index)}
        onMouseLeave={() => setHovered(null)}
        onFocus={() => setHovered(index)}
        onBlur={() => setHovered(null)}
        onClick={() => onNavigate?.(card.link)}
        role="button"
        tabIndex={0}
        aria-label={`Explore ${card.name} — ${card.subtitle}`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onNavigate?.(card.link);
          }
        }}
        className={cn(
          'kv-focus-card relative overflow-hidden rounded-[16px] bg-[#1d1d1f] h-[136px] sm:h-[175px] lg:h-[clamp(140px,22dvh,192px)] w-full cursor-pointer select-none shadow-[0_4px_18px_rgba(0,0,0,0.06)] transition-all duration-300 ease-out',
          isFocused && 'shadow-[0_16px_36px_rgba(0,0,0,0.14)] scale-[1.015] z-10',
          isDimmed && 'blur-[2px] scale-[0.98] opacity-65'
        )}
      >
        <img
          src={card.image}
          alt={card.name}
          loading="lazy"
          className={cn(
            'absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out',
            isFocused ? 'scale-105' : 'scale-100'
          )}
        />
        <div
          className={cn(
            'absolute inset-0 transition-opacity duration-300',
            isFocused
              ? 'bg-gradient-to-t from-black/90 via-black/45 to-black/15 opacity-100'
              : 'bg-gradient-to-t from-black/80 via-black/30 to-transparent opacity-90'
          )}
        />

        {/* Top Tag Pill */}
        <div className="relative z-10 flex items-center justify-between p-3.5 sm:p-4">
          <span className="text-[10px] font-normal uppercase tracking-[0.1em] text-[#cecece]">
            0{index + 1}
          </span>
          <span
            className={cn(
              'px-2.5 py-0.5 rounded-[24px] text-[10px] font-medium uppercase tracking-[0.06em] transition-colors duration-300',
              isFocused
                ? 'bg-[#ffffff] text-[#0c0c0c]'
                : 'bg-[#0c0c0c]/75 text-[#ffffff] border border-[#ffffff]/20'
            )}
          >
            {card.tag}
          </span>
        </div>

        {/* Bottom Title & Focus Reveal */}
        <div className="absolute inset-x-0 bottom-0 z-10 p-3.5 sm:p-4 flex flex-col justify-end">
          <h3 className="font-condensed text-lg sm:text-xl lg:text-[22px] font-normal uppercase tracking-[-0.02em] text-[#ffffff] leading-[1.05]">
            {card.name}
          </h3>
          <div
            className={cn(
              'overflow-hidden transition-all duration-300 ease-out',
              isFocused ? 'max-h-16 opacity-100 mt-1.5' : 'max-h-12 opacity-90 mt-1 sm:max-h-0 sm:opacity-0 sm:mt-0'
            )}
          >
            <p className="text-[12px] text-[#cecece] leading-snug line-clamp-1">
              {card.subtitle}
            </p>
            <Link
              to={card.link}
              onClick={(e) => e.stopPropagation()}
              className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.06em] text-[#ffffff] hover:underline underline-offset-2"
            >
              <span>Explore</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }
);

FocusCard.displayName = 'FocusCard';

export interface FocusCardsProps {
  cards: CategoryBladeItem[];
  onNavigate?: (link: string) => void;
  cardRefs?: React.MutableRefObject<(HTMLDivElement | null)[]>;
  className?: string;
}

export function FocusCards({
  cards,
  onNavigate,
  cardRefs,
  className,
}: FocusCardsProps) {
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <div
      className={cn(
        'grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 w-full',
        className
      )}
    >
      {cards.map((card, index) => (
        <FocusCard
          key={card.id}
          card={card}
          index={index}
          hovered={hovered}
          setHovered={setHovered}
          onNavigate={onNavigate}
          cardRef={(el) => {
            if (cardRefs) cardRefs.current[index] = el;
          }}
        />
      ))}
    </div>
  );
}
