import React from 'react';
import { money } from '../../format.js';
import ProductImage from '../ProductImage.jsx';
import { sizes } from '../../../../shared/catalog.js';
import { stockFor } from '../../../../shared/inventory.js';

export function ProductCard({ p, onOpen, pIdx = 0 }) {
  const availableSizes = sizes.filter((s) => stockFor(p, s) > 0);
  const isSoldOut = availableSizes.length === 0;
  const hasAltImage = p.images && p.images.length > 1;
  const badgeText = p.tag || null;
  const sizeLabel = isSoldOut
    ? 'Sold out'
    : availableSizes.length === 1
      ? `Size ${availableSizes[0]}`
      : `Sizes ${availableSizes[0]}–${availableSizes[availableSizes.length - 1]}`;

  const openProduct = () => onOpen(p);

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={openProduct}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openProduct();
        }
      }}
      style={{ '--i': pIdx % 8 }}
      aria-label={`View ${p.name}`}
      className="group relative flex h-full min-w-0 cursor-pointer flex-col overflow-hidden rounded-2xl border border-ink/[0.06] bg-paper text-ink shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.1),0px_1px_0px_0px_rgba(25,28,33,0.02),0px_0px_0px_1px_rgba(25,28,33,0.08)] transition-[transform,border-color,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:border-ink/15 hover:shadow-[0px_0px_0px_1px_rgba(0,0,0,0.06),0px_1px_1px_-0.5px_rgba(0,0,0,0.06),0px_3px_3px_-1.5px_rgba(0,0,0,0.06),0px_6px_6px_-3px_rgba(0,0,0,0.06),0px_12px_12px_-6px_rgba(0,0,0,0.06),0px_24px_24px_-12px_rgba(0,0,0,0.06)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
    >
      {/* Studio media stage: full-bleed photography in a uniform square frame */}
      <div className="relative aspect-square w-full shrink-0 overflow-hidden bg-stone">
        <ProductImage
          src={p.image || (p.images && p.images[0]?.url)}
          alt={p.name}
          loading="lazy"
          decoding="async"
          className={`absolute inset-0 h-full w-full object-cover transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            hasAltImage ? 'group-hover:opacity-0 group-hover:scale-[1.03]' : 'group-hover:scale-[1.03]'
          }`}
        />
        {hasAltImage && (
          <img
            src={p.images[1].url}
            alt={`Alternate view of ${p.name}`}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
        )}

        {/* Quiet vitrine edge so light and dark photography share one frame */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-ink/5" />

        {badgeText && (
          <span className="pointer-events-none absolute left-3 top-3 z-10 rounded-full border border-ink/10 bg-paper/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink backdrop-blur-md">
            {badgeText}
          </span>
        )}
        {isSoldOut && (
          <span className="pointer-events-none absolute right-3 top-3 z-10 rounded-full bg-ink px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-bone">
            Sold out
          </span>
        )}
      </div>

      {/* Product information */}
      <div className="flex flex-1 flex-col gap-1 p-3.5 sm:p-4">
        <h3 className="line-clamp-2 text-[14.5px] font-medium leading-snug tracking-[-0.01em] text-ink sm:text-[15px]">
          {p.name}
        </h3>
        <p className="line-clamp-1 text-[12px] leading-snug text-ink-muted">
          {p.team || 'Archive'} · {p.quality || p.productType || 'Jersey'}
        </p>

        <div className="mt-auto flex items-end justify-between gap-3 pt-3">
          <span className="font-mono text-[13px] font-medium tabular-nums text-ink">
            {money(p.price)}
          </span>
          <span className="truncate font-mono text-[10px] uppercase tracking-[0.1em] text-ink-muted">
            {sizeLabel}
          </span>
        </div>
      </div>
    </article>
  );
}
