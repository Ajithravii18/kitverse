import React from 'react';
import { money } from '../../format.js';
import ProductImage from '../ProductImage.jsx';
import { sizes } from '../../../../shared/catalog.js';
import { stockFor } from '../../../../shared/inventory.js';

export function ProductCard({ p, onOpen, pIdx = 0 }) {
  const availableSizes = sizes.filter((s) => stockFor(p, s) > 0);
  const isSoldOut = availableSizes.length === 0;
  const hasAltImage = p.images && p.images.length > 1;
  const badgeText = p.tag || (p.featured ? 'Featured' : null);

  return (
    <article
      onClick={() => onOpen(p)}
      style={{ '--i': pIdx % 8 }}
      className="group bg-[#ffffff] text-[#000000] border border-[#000000]/[0.08] hover:border-[#000000]/25 shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:shadow-[0_16px_36px_-14px_rgba(0,0,0,0.14)] rounded-2xl p-3.5 sm:p-4 h-full flex flex-col justify-between cursor-pointer relative select-none transition-all duration-300 hover:-translate-y-1"
    >
      {/* Studio Vitrine Media Frame */}
      <div className="aspect-square w-full shrink-0 bg-gradient-to-b from-[#f7f7f5] to-[#efefec] flex items-center justify-center pt-10 pb-4 px-5 overflow-hidden mb-3.5 relative rounded-xl">
        {badgeText && (
          <span className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full bg-[#ffffff]/90 backdrop-blur-md border border-[#000000]/[0.07] shadow-[0_1px_4px_rgba(0,0,0,0.04)] text-[#111111] text-[10px] font-semibold tracking-[0.1em] uppercase">
            {badgeText}
          </span>
        )}
        {isSoldOut && (
          <span className="absolute top-3 right-3 z-10 px-2.5 py-1 rounded-full bg-[#000000] text-[#ffffff] text-[10px] font-semibold tracking-[0.08em] uppercase">
            Sold Out
          </span>
        )}

        <ProductImage
          src={p.image || (p.images && p.images[0]?.url)}
          alt={p.name}
          loading="lazy"
          className={`w-full h-full object-contain mix-blend-multiply rounded-lg transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            hasAltImage ? 'group-hover:opacity-0 group-hover:scale-[1.04]' : 'group-hover:scale-[1.04]'
          }`}
        />
        {hasAltImage && (
          <img
            src={p.images[1].url}
            alt={`Alternate view of ${p.name}`}
            loading="lazy"
            className="absolute inset-0 w-full h-full object-contain mix-blend-multiply p-5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          />
        )}
      </div>

      {/* Product Info */}
      <div className="flex flex-col gap-1 mb-3.5 px-0.5">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="text-[15px] sm:text-[16px] font-semibold tracking-[-0.02em] leading-snug text-[#000000] truncate">
            {p.name}
          </h3>
          <span className="text-[15px] font-semibold tracking-[-0.01em] tabular-nums shrink-0 text-[#000000]">
            {money(p.price)}
          </span>
        </div>
        <p className="text-[12.5px] tracking-[0.005em] leading-snug text-[#525252] truncate">
          {p.team} · {p.quality || p.productType || 'Archive'}
        </p>
      </div>

      {/* Bottom Row */}
      <div className="flex items-center justify-between gap-2 mt-auto pt-3 border-t border-[#000000]/[0.07]">
        <div className="flex items-center gap-1 overflow-hidden">
          {sizes.slice(0, 4).map((s) => {
            const avail = stockFor(p, s) > 0;
            return (
              <span
                key={s}
                className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                  avail ? 'text-[#525252] bg-[#f4f4f2]' : 'text-[#a3a3a3] line-through opacity-50'
                }`}
              >
                {s}
              </span>
            );
          })}
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpen(p);
          }}
          disabled={isSoldOut}
          className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold tracking-[0.04em] uppercase transition-colors cursor-pointer shrink-0 ${
            isSoldOut
              ? 'bg-[#e5e5e5] text-[#737373] cursor-not-allowed'
              : 'bg-[#000000] text-[#ffffff] hover:bg-[#222222]'
          }`}
        >
          {isSoldOut ? 'Sold Out' : 'Quick View'}
        </button>
      </div>
    </article>
  );
}
