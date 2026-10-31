const fs = require('fs');

let code = fs.readFileSync('client/src/pages/Storefront.jsx', 'utf8');

// 1. Add activeBlade state back if not present
if (!code.includes('const [activeBlade, setActiveBlade] = useState')) {
  code = code.replace(
    'const cartCount = cart.reduce((total, item) => total + item.qty, 0);',
    `const cartCount = cart.reduce((total, item) => total + item.qty, 0);

  // Shop By Category: Expanding Blades Vitrine State
  const [activeBlade, setActiveBlade] = useState(0);`
  );
}

// 2. Replace ShopByCategory section
const beginMarker = '{/* BEGIN: ShopByCategorySection';
const endMarker = '{/* BEGIN: PrototypeSection (26/27 NEW SEASON KITS) */}';

const beginIdx = code.indexOf(beginMarker);
const endIdx = code.indexOf(endMarker);

if (beginIdx === -1 || endIdx === -1) {
  console.error('Markers not found! begin:', beginIdx, 'end:', endIdx);
  process.exit(1);
}

const newSection = `{/* BEGIN: ShopByCategorySection (UNDER ARMOUR EXPANDING BLADES) */}
      <section className="py-20 bg-white text-[#1d1d1d] border-b border-[#d0d0d0] section-reveal relative z-20" id="shop-by-category" data-purpose="shop-by-category">
        <div className="max-w-[1720px] mx-auto px-6 md:px-12">
          {/* Header Row */}
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-[#d0d0d0] gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="w-1.5 h-1.5 bg-[#1d1d1d]"></span>
                <span className="text-xs font-mono uppercase tracking-widest text-[#5f5f5f]">
                  ARCHIVE VITRINE // 08 CATEGORIES
                </span>
              </div>
              <h2 className="text-3xl md:text-5xl font-['Barlow_Condensed',sans-serif] font-bold tracking-tight uppercase text-[#1d1d1d] leading-none">
                Shop by category
              </h2>
              <p className="text-[#5f5f5f] text-sm sm:text-base mt-2 max-w-lg font-sans">
                Archival vitrine of 8 distinct match-grade silhouettes and tournament garments.
              </p>
            </div>
            
            <div className="flex items-center gap-4">
              {/* Active Blade Counter Pill (Achromatic Under Armour) */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 border border-[#1d1d1d] bg-white text-xs font-mono tracking-wider text-[#1d1d1d] uppercase rounded-none">
                <span className="w-1.5 h-1.5 bg-[#1d1d1d]"></span>
                <span className="text-[#5f5f5f]">ACTIVE:</span>
                <span className="font-bold text-[#1d1d1d]">0{activeBlade + 1} / 08</span>
              </div>

              <Link
                to="/shop"
                className="text-[#1d1d1d] font-semibold text-sm underline underline-offset-4 tracking-wide hover:text-[#5f5f5f] transition-colors whitespace-nowrap"
              >
                View all (85+) &rarr;
              </Link>
            </div>
          </div>

          {/* Desktop Expanding Blades Vitrine Layout */}
          <div className="hidden lg:flex w-full h-[540px] gap-2 items-stretch select-none">
            {PRODUCT_CATEGORIES.map((cat, idx) => {
              const isActive = activeBlade === idx;
              return (
                <div
                  key={cat.id}
                  onMouseEnter={() => setActiveBlade(idx)}
                  onClick={() => navigate(cat.link)}
                  className={\`relative overflow-hidden cursor-pointer transition-[flex] duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] border rounded-none \${
                    isActive
                      ? 'flex-[6] border-black bg-[#1d1d1d] shadow-none'
                      : 'flex-[1] border-[#1d1d1d] bg-[#f7f7f7] hover:border-black'
                  }\`}
                >
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className={\`absolute inset-0 w-full h-full object-cover transition-all duration-700 \${
                      isActive ? 'scale-105 filter grayscale-0 brightness-100' : 'scale-100 filter grayscale brightness-[0.45] hover:brightness-[0.6]'
                    }\`}
                  />
                  <div
                    className={\`absolute inset-0 transition-opacity duration-500 \${
                      isActive
                        ? 'bg-gradient-to-t from-black via-black/50 to-transparent opacity-95'
                        : 'bg-black/50 hover:bg-black/35'
                    }\`}
                  />

                  {/* Collapsed Blade Strip */}
                  {!isActive && (
                    <div className="relative z-10 w-full h-full flex flex-col justify-between items-center py-6 px-1">
                      <span className="text-[11px] font-mono text-white/90 font-bold bg-[#1d1d1d]/80 px-1.5 py-0.5 border border-white/20">
                        0{idx + 1}
                      </span>
                      <div className="rotate-180 [writing-mode:vertical-rl] font-['Barlow_Condensed',sans-serif] text-sm uppercase font-bold tracking-widest text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)] whitespace-nowrap">
                        {cat.name}
                      </div>
                      <span className="w-6 h-6 border border-white/40 flex items-center justify-center text-white text-xs">
                        &rarr;
                      </span>
                    </div>
                  )}

                  {/* Expanded Blade Content */}
                  {isActive && (
                    <div className="relative z-10 w-full h-full p-8 md:p-10 flex flex-col justify-between animate-fadeIn">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono tracking-widest uppercase text-white/80">
                          0{idx + 1} // ARCHIVE VITRINE
                        </span>
                        <span className="text-[10px] font-mono tracking-wider uppercase text-[#1d1d1d] bg-white px-2.5 py-1 rounded-none font-bold">
                          ● {cat.tag}
                        </span>
                      </div>

                      <div className="max-w-xl">
                        <span className="text-xs font-mono font-bold tracking-widest uppercase text-[#d0d0d0] block mb-2">
                          {cat.stat} // {cat.subtitle}
                        </span>
                        <h3 className="text-4xl md:text-5xl font-['Barlow_Condensed',sans-serif] font-bold uppercase tracking-tight text-white leading-none mb-3">
                          {cat.name}
                        </h3>
                        <p className="text-sm text-[#d0d0d0] font-sans font-normal leading-relaxed mb-6 max-w-md">
                          {cat.desc}
                        </p>
                        <Link
                          to={cat.link}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-2.5 h-[44px] px-6 rounded-full bg-white text-[#1d1d1d] hover:bg-[#f0f0f0] font-sans text-xs font-bold tracking-wider uppercase transition-all duration-200"
                        >
                          <span>EXPLORE {cat.name}</span>
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                          </svg>
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Mobile Accordion / Vertical Blades Layout */}
          <div className="flex lg:hidden flex-col gap-2.5">
            {PRODUCT_CATEGORIES.map((cat, idx) => {
              const isActive = activeBlade === idx;
              return (
                <div
                  key={cat.id}
                  onClick={() => setActiveBlade(idx)}
                  className={\`relative rounded-none overflow-hidden cursor-pointer transition-all duration-500 border border-[#1d1d1d] \${
                    isActive ? 'h-[360px] bg-[#1d1d1d]' : 'h-[64px] bg-white'
                  }\`}
                >
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className={\`absolute inset-0 w-full h-full object-cover transition-all duration-500 \${
                      isActive ? 'filter grayscale-0 brightness-100' : 'filter grayscale brightness-[0.4]'
                    }\`}
                  />
                  <div
                    className={\`absolute inset-0 \${
                      isActive
                        ? 'bg-gradient-to-t from-black via-black/50 to-transparent'
                        : 'bg-black/60'
                    }\`}
                  />

                  {isActive ? (
                    <div className="relative z-10 h-full p-5 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-mono tracking-widest uppercase text-white/70">
                          0{idx + 1} // ARCHIVE
                        </span>
                        <span className="text-[10px] font-mono tracking-wider uppercase text-[#1d1d1d] bg-white px-2.5 py-0.5 rounded-none font-bold">
                          ● {cat.tag}
                        </span>
                      </div>

                      <div className="flex flex-col gap-2">
                        <span className="text-[11px] font-mono font-bold tracking-widest uppercase text-[#d0d0d0]">
                          {cat.stat}
                        </span>
                        <h3 className="text-2xl font-['Barlow_Condensed',sans-serif] font-bold uppercase tracking-tight text-white leading-none">
                          {cat.name}
                        </h3>
                        <p className="text-xs text-[#d0d0d0] font-sans font-normal line-clamp-2">
                          {cat.desc}
                        </p>
                        <div className="pt-2">
                          <Link
                            to={cat.link}
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center justify-center gap-2 w-full h-[44px] rounded-full bg-white text-[#1d1d1d] font-sans text-xs font-bold tracking-wider uppercase active:scale-95 transition-all"
                          >
                            <span>EXPLORE {cat.name}</span>
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                            </svg>
                          </Link>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="relative z-10 h-full px-5 flex items-center justify-between text-white">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono font-bold text-white/70">
                          0{idx + 1}
                        </span>
                        <span className="font-['Barlow_Condensed',sans-serif] text-base font-bold uppercase tracking-wide">
                          {cat.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-white/80 hidden sm:inline-block">
                          {cat.tag}
                        </span>
                        <span className="w-7 h-7 border border-white/40 flex items-center justify-center text-xs">
                          +
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Vitrine Footer Hint */}
          <div className="mt-6 flex items-center justify-between text-[#5f5f5f] font-mono text-[11px] uppercase tracking-wider">
            <div className="flex items-center gap-2">
              <span>✦ HOVER OR TAP TO EXPAND SILHOUETTES</span>
            </div>
            <div className="hidden sm:block">
              <span>8 MATCH-GRADE TECHNICAL CUTS // PRESS CATEGORY TO VIEW</span>
            </div>
          </div>
        </div>
      </section>

      `;

const updatedCode = code.slice(0, beginIdx) + newSection + code.slice(endIdx);
fs.writeFileSync('client/src/pages/Storefront.jsx', updatedCode, 'utf8');
console.log('Successfully applied Under Armour Expanding Blades!');

