const fs = require('fs');

let code = fs.readFileSync('client/src/pages/Storefront.jsx', 'utf8');

// 1. Update PRODUCT_CATEGORIES image paths to high resolution
code = code.replace("image: '/images/categories/master-copy.jpg'", "image: '/images/categories/master-copy.jpeg'");
code = code.replace("image: '/images/categories/shorts.jpg'", "image: '/images/gear/liverpool-shorts.jpg'");
code = code.replace("image: '/images/categories/track-pants.jpg'", "image: '/images/gear/real-madrid-lifestyler-pants.jpg'");
code = code.replace("image: '/images/categories/retro.jpg'", "image: '/images/retro-portugal-jersey-crt.jpg'");

// 2. Replace the ShopByCategorySection
const beginMarker = '{/* BEGIN: ShopByCategorySection (EXPANDING BLADES VITRINE) */}';
const endMarker = '{/* BEGIN: PrototypeSection (26/27 NEW SEASON KITS) */}';

const beginIdx = code.indexOf(beginMarker);
const endIdx = code.indexOf(endMarker);

if (beginIdx === -1 || endIdx === -1) {
  console.error('Markers not found! begin:', beginIdx, 'end:', endIdx);
  process.exit(1);
}

const newSection = `{/* BEGIN: ShopByCategorySection */}
      <section className="py-20 bg-white text-[#1d1d1d] border-b border-[#d0d0d0] section-reveal relative z-20" id="shop-by-category" data-purpose="shop-by-category">
        <div className="max-w-[1720px] mx-auto px-6 md:px-12">
          {/* Header Row */}
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-[#d0d0d0] gap-4">
            <div>
              <h2 className="text-3xl md:text-4xl font-['Barlow_Condensed',sans-serif] font-bold tracking-tight uppercase text-[#1d1d1d] leading-none">
                Shop by category
              </h2>
              <p className="text-[#5f5f5f] text-sm sm:text-base mt-2 max-w-lg font-sans">
                Archival vitrine of 8 distinct match-grade silhouettes and tournament garments.
              </p>
            </div>
            <Link
              to="/shop"
              className="text-[#1d1d1d] font-semibold text-sm underline underline-offset-4 tracking-wide hover:text-[#5f5f5f] transition-colors whitespace-nowrap"
            >
              View all (85+) &rarr;
            </Link>
          </div>

          {/* 8 Category Cards in Under Armour flat border theme */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PRODUCT_CATEGORIES.map((cat, idx) => (
              <Link
                key={cat.id}
                to={cat.link}
                className="group flex flex-col justify-between bg-white border border-[#1d1d1d] hover:border-black rounded-none p-4 transition-all duration-200"
              >
                <div className="aspect-square w-full bg-[#f0f0f0] rounded-none p-4 overflow-hidden mb-4 relative flex items-center justify-center">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-contain object-center transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  {cat.tag && (
                    <span className="absolute top-3 left-3 bg-[#1d1d1d] text-white text-[10px] font-mono font-semibold uppercase px-2 py-0.5 tracking-wider rounded-none">
                      {cat.tag}
                    </span>
                  )}
                </div>

                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#5f5f5f] mb-1">
                      <span>0{idx + 1} // ARCHIVE</span>
                      <span>{cat.stat}</span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-['Barlow_Condensed',sans-serif] font-bold uppercase tracking-tight text-[#1d1d1d] group-hover:text-black leading-tight">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-[#5f5f5f] font-sans mt-1 line-clamp-2">
                      {cat.desc}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#e5e5e5] flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#1d1d1d] underline underline-offset-4 group-hover:text-[#5f5f5f] transition-colors">
                      Explore category &rarr;
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      `;

const updatedCode = code.slice(0, beginIdx) + newSection + code.slice(endIdx);
fs.writeFileSync('client/src/pages/Storefront.jsx', updatedCode, 'utf8');
console.log('Successfully updated Storefront.jsx!');

