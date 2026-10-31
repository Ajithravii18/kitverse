const fs = require('fs');

let code = fs.readFileSync('client/src/pages/Storefront.jsx', 'utf8');

// 1. Update PRODUCT_CATEGORIES to pure football apparel & kits
const newCategories = `const PRODUCT_CATEGORIES = [
  {
    id: 'player-version',
    name: 'PLAYER VERSION',
    subtitle: 'Pro Matchday Fit',
    tag: 'PRO MATCH FIT',
    stat: 'HEAT-PRESSED BADGE',
    desc: 'Athletic aerodynamic taper with laser ventilation and ultra-lightweight matchday fabric.',
    image: '/images/hero/real-madrid-26-27-hanger.jpg',
    link: '/shop?quality=Player%20version',
  },
  {
    id: 'master-copy',
    name: 'MASTER COPY',
    subtitle: 'Showroom 1:1 Detailing',
    tag: '1:1 SHOWROOM SPEC',
    stat: 'HIGH-DENSITY EMBROIDERY',
    desc: 'Exact stadium showroom recreation featuring embroidered club crests and authentic woven patches.',
    image: '/images/hero/barca-26-27-plinth.jpg',
    link: '/shop?quality=Master%20copy',
  },
  {
    id: 'first-copy-sets',
    name: 'FIRST COPY SETS',
    subtitle: 'Jersey + Shorts Combos',
    tag: 'MATCH UNIFORM',
    stat: 'TOP + SHORTS BUNDLE',
    desc: 'Complete pitch-ready sets with matching technical shorts, engineered for weekly matches and turf sessions.',
    image: '/images/hero/liverpool-launch.jpg',
    link: '/shop?quality=First%20copy%20%2B%20shorts',
  },
  {
    id: 'fan-version',
    name: 'FAN VERSION',
    subtitle: 'Relaxed Streetwear Drape',
    tag: 'TERRACE DRAPE',
    stat: 'DAILY WEAR FIT',
    desc: 'Roomier lifestyle cut with woven heritage badges, built for all-day comfort and casual terrace wear.',
    image: '/images/hero/barcelona-editorial.jpg',
    link: '/shop?quality=Embroidery',
  },
  {
    id: 'match-shorts',
    name: 'MATCH SHORTS',
    subtitle: 'On-Pitch Technical Cuts',
    tag: 'PITCH BOTTOMS',
    stat: 'ZIP POCKETS & DRAWSTRING',
    desc: 'Breathable, moisture-wicking shorts with elastane gusset for full range of motion.',
    image: '/images/gear/barcelona-mamba-shorts.jpg',
    link: '/shop?type=shorts',
  },
  {
    id: 'track-pants',
    name: 'TRACK PANTS',
    subtitle: 'Woven Training & Travel',
    tag: 'ATHLEISURE',
    stat: 'TAPERED ANKLE ZIPS',
    desc: 'Slim-fitting training pants with stretch calf panels, concealed side zips, and water-repellent weave.',
    image: '/images/gear/barcelona-mamba-pants.png',
    link: '/shop?type=track-pants',
  },
  {
    id: 'retro-archive',
    name: 'RETRO ARCHIVE',
    subtitle: 'Historic Vintage Grails',
    tag: 'HERITAGE ARCHIVE',
    stat: '1988 — 2006 REISSUES',
    desc: 'Iconic throwback jerseys celebrating historic Champions League and World Cup campaigns.',
    image: '/images/retro-portugal-jersey-crt.jpg',
    link: '/shop?retro=true',
  },
  {
    id: 'collar-polos',
    name: 'COLLAR POLOS',
    subtitle: 'Terrace Heritage Pique',
    tag: 'SMART CASUAL',
    stat: 'RIBBED COLLAR & PLACKET',
    desc: 'Classic knit cotton pique club polos with tipped collar detailing, ideal for smart casual wear.',
    image: '/images/categories/collar.jpg',
    link: '/shop?type=collar-tshirt',
  }
];`;

const startMarker = 'const PRODUCT_CATEGORIES = [';
const endMarker = 'export default function Storefront() {';

const startIdx = code.indexOf(startMarker);
const endIdx = code.indexOf(endMarker);

if (startIdx === -1 || endIdx === -1) {
  console.error('Category array boundaries not found!');
  process.exit(1);
}

code = code.slice(0, startIdx) + newCategories + '\n\n' + code.slice(endIdx);

fs.writeFileSync('client/src/pages/Storefront.jsx', code, 'utf8');
console.log('Successfully updated PRODUCT_CATEGORIES to pure football apparel!');

