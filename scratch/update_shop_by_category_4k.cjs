const fs = require('fs');

let code = fs.readFileSync('client/src/pages/Storefront.jsx', 'utf8');

// 1. Update PRODUCT_CATEGORIES image paths to the 4K images
code = code.replace("image: '/images/categories/player-version.jpg'", "image: '/images/categories/4k/player-version.jpg'");
code = code.replace("image: '/images/categories/master-copy.jpeg'", "image: '/images/categories/4k/master-copy.jpg'");
code = code.replace("image: '/images/categories/combo.jpg'", "image: '/images/categories/4k/first-copy-sets.jpg'");
code = code.replace("image: '/images/categories/embroidery.jpg'", "image: '/images/categories/4k/fan-version.jpg'");
code = code.replace("image: '/images/gear/liverpool-shorts.jpg'", "image: '/images/categories/4k/match-shorts.jpg'");
code = code.replace("image: '/images/gear/real-madrid-lifestyler-pants.jpg'", "image: '/images/categories/4k/track-pants.jpg'");
code = code.replace("image: '/images/retro-portugal-jersey-crt.jpg'", "image: '/images/categories/4k/retro-archive.jpg'");
code = code.replace("image: '/images/categories/collar.jpg'", "image: '/images/categories/4k/collar-polos.jpg'");

// 2. Fix the buttons in shop-by-category: remove rounded-full, use sharp rounded-none
const oldDesktopBtn = 'className="inline-flex items-center gap-2.5 h-[44px] px-6 rounded-full bg-white text-[#1d1d1d] hover:bg-[#f0f0f0] font-sans text-xs font-bold tracking-wider uppercase transition-all duration-200"';
const newDesktopBtn = 'className="inline-flex items-center gap-2.5 h-[44px] px-6 bg-white text-[#1d1d1d] hover:bg-[#1d1d1d] hover:text-white border border-white font-sans text-xs font-bold tracking-wider uppercase rounded-none transition-all duration-200"';

const oldMobileBtn = 'className="inline-flex items-center justify-center gap-2 w-full h-[44px] rounded-full bg-white text-[#1d1d1d] font-sans text-xs font-bold tracking-wider uppercase active:scale-95 transition-all"';
const newMobileBtn = 'className="inline-flex items-center justify-center gap-2 w-full h-[44px] bg-white text-[#1d1d1d] hover:bg-[#1d1d1d] hover:text-white border border-white font-sans text-xs font-bold tracking-wider uppercase rounded-none active:scale-95 transition-all"';

code = code.replace(oldDesktopBtn, newDesktopBtn);
code = code.replace(oldMobileBtn, newMobileBtn);

fs.writeFileSync('client/src/pages/Storefront.jsx', code, 'utf8');
console.log('Successfully updated Shop By Category with 4K images and rounded-none sharp buttons!');

