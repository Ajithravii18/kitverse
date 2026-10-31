import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import useBag from '../useBag.js';
import { addItem } from '../../../shared/inventory.js';
import CartDrawer from '../components/CartDrawer.jsx';
import ProductDetailModal from '../components/ProductDetailModal.jsx';
import '../analogue-theme.css';

// 1. Featured Kits ('Featured Kits' // 'Most Demanded')
const FEATURED_KITS = [
  {
    slug: 'real-madrid-24-25-home',
    name: 'REAL MADRID',
    subtitle: '24/25 HOME',
    code: 'KV-041',
    badge: 'TOP SELLER',
    price: 129900,
    priceDisplay: '₹1,299',
    originalPrice: '₹2,999',
    monogram: 'RM',
    tagline: "HOUNDSTOOTH '24",
    image: '/images/gear/real-madrid-white.jpg',
    quality: 'Fan version',
    team: 'Real Madrid',
    stock: { S: 4, M: 6, L: 5, XL: 3, XXL: 1 }
  },
  {
    slug: 'arsenal-24-25-away',
    name: 'ARSENAL FC',
    subtitle: '24/25 AWAY',
    code: 'KV-042',
    badge: 'PAN AFRICAN',
    price: 129900,
    priceDisplay: '₹1,299',
    originalPrice: '₹2,999',
    monogram: 'AFC',
    tagline: "LABRUM '24",
    image: '/images/gear/arsenal-away-white.jpg',
    quality: 'Embroidery',
    team: 'Arsenal',
    stock: { S: 3, M: 5, L: 4, XL: 2, XXL: 0 }
  },
  {
    slug: 'liverpool-24-25-home',
    name: 'LIVERPOOL FC',
    subtitle: '24/25 HOME',
    code: 'KV-043',
    badge: 'CHROME GOLD',
    price: 119900,
    priceDisplay: '₹1,199',
    originalPrice: '₹2,799',
    monogram: 'LFC',
    tagline: "YNWA '24",
    image: '/images/gear/liverpool-home-white.jpg',
    quality: 'Player version',
    team: 'Liverpool',
    stock: { S: 5, M: 7, L: 6, XL: 3, XXL: 1 }
  },
  {
    slug: 'ac-milan-24-25-home',
    name: 'AC MILAN',
    subtitle: '24/25 HOME',
    code: 'KV-044',
    badge: '125 YEARS',
    price: 149900,
    priceDisplay: '₹1,499',
    originalPrice: '₹3,299',
    monogram: 'ACM',
    tagline: "125 YEARS '24",
    image: '/images/gear/ac-milan-home-white.jpg',
    quality: 'Master copy',
    team: 'AC Milan',
    stock: { S: 2, M: 4, L: 3, XL: 2, XXL: 1 }
  }
];

// 2. Prototype / New Season Kits (26/27 Future Reveals)
const PROTOTYPE_KITS = [
  {
    slug: 'barcelona-26-27-prototype',
    name: 'FC BARCELONA',
    subtitle: '26/27 AWAY',
    code: 'ATELIER-26',
    badge: 'MAMBA ED.',
    price: 149900,
    priceDisplay: '₹1,499',
    originalPrice: '₹3,499',
    monogram: 'FCB',
    tagline: 'OBSIDIAN GRADIENT',
    image: '/images/gear/barcelona-mamba-white.jpg',
    quality: 'Player version',
    team: 'Barcelona',
    stock: { S: 2, M: 4, L: 3, XL: 1, XXL: 0 }
  },
  {
    slug: 'inter-milan-26-27-prototype',
    name: 'INTER MILAN',
    subtitle: '26/27 HOME',
    code: 'ATELIER-27',
    badge: 'NERAZZURRI',
    price: 139900,
    priceDisplay: '₹1,399',
    originalPrice: '₹2,999',
    monogram: 'INT',
    tagline: 'FLUID MONOGRAM',
    image: '/images/gear/inter-milan-home-white.jpg',
    quality: 'Master copy',
    team: 'Inter Milan',
    stock: { S: 3, M: 5, L: 2, XL: 1, XXL: 1 }
  },
  {
    slug: 'psg-26-27-prototype',
    name: 'PARIS SAINT-G.',
    subtitle: '26/27 FOURTH',
    code: 'ATELIER-28',
    badge: 'SPECIAL',
    price: 149900,
    priceDisplay: '₹1,499',
    originalPrice: '₹3,499',
    monogram: 'PSG',
    tagline: 'NOIR ELEPHANT',
    image: '/images/gear/psg-fourth-white.jpg',
    quality: 'Fan version',
    team: 'Paris SG',
    stock: { S: 4, M: 6, L: 3, XL: 2, XXL: 0 }
  },
  {
    slug: 'bayern-26-27-prototype',
    name: 'BAYERN MUNICH',
    subtitle: '26/27 HOME',
    code: 'ATELIER-29',
    badge: 'ARCHIVE',
    price: 139900,
    priceDisplay: '₹1,399',
    originalPrice: '₹2,999',
    monogram: 'FCB',
    tagline: 'BAVARIA RED',
    image: '/images/gear/bayern-munich-home-white.jpg',
    quality: 'Player version',
    team: 'Bayern Munich',
    stock: { S: 2, M: 3, L: 4, XL: 1, XXL: 1 }
  }
];

// 3. Match Shorts
const SHORTS = [
  {
    slug: 'real-madrid-24-25-home-shorts',
    name: 'REAL MADRID',
    subtitle: '24/25 HOME SHORTS',
    code: 'KV-MS1',
    badge: 'LOS BLANCOS',
    price: 89900,
    priceDisplay: '₹899',
    originalPrice: '₹1,899',
    monogram: 'RM',
    tagline: 'WHITE & GOLD',
    image: '/images/gear/real-madrid-shorts.jpg',
    quality: 'First copy + shorts',
    productType: 'shorts',
    team: 'Real Madrid',
    stock: { S: 6, M: 8, L: 6, XL: 4, XXL: 2 }
  },
  {
    slug: 'barcelona-24-25-mamba-shorts',
    name: 'FC BARCELONA',
    subtitle: '24/25 HOME SHORTS',
    code: 'KV-MS2',
    badge: 'MAMBA ED.',
    price: 89900,
    priceDisplay: '₹899',
    originalPrice: '₹1,899',
    monogram: 'FCB',
    tagline: 'BLAUGRANA MAMBA',
    image: '/images/gear/barcelona-shorts.jpg',
    quality: 'First copy + shorts',
    productType: 'shorts',
    team: 'Barcelona',
    stock: { S: 4, M: 6, L: 5, XL: 3, XXL: 1 }
  },
  {
    slug: 'arsenal-24-25-away-shorts',
    name: 'ARSENAL FC',
    subtitle: '24/25 AWAY SHORTS',
    code: 'KV-MS3',
    badge: 'LABRUM ED.',
    price: 84900,
    priceDisplay: '₹849',
    originalPrice: '₹1,899',
    monogram: 'AFC',
    tagline: 'LABRUM CARBON',
    image: '/images/gear/arsenal-shorts.jpg',
    quality: 'First copy + shorts',
    productType: 'shorts',
    team: 'Arsenal',
    stock: { S: 5, M: 7, L: 5, XL: 2, XXL: 1 }
  },
  {
    slug: 'liverpool-24-25-home-shorts',
    name: 'LIVERPOOL FC',
    subtitle: '24/25 HOME SHORTS',
    code: 'KV-MS4',
    badge: 'YNWA ED.',
    price: 84900,
    priceDisplay: '₹849',
    originalPrice: '₹1,899',
    monogram: 'LFC',
    tagline: 'ANFIELD CRIMSON',
    image: '/images/gear/liverpool-shorts.jpg',
    quality: 'First copy + shorts',
    productType: 'shorts',
    team: 'Liverpool',
    stock: { S: 4, M: 5, L: 4, XL: 3, XXL: 0 }
  }
];

// 4. Track Pants
const TRACK_PANTS = [
  {
    slug: 'real-madrid-woven-track-pants',
    name: 'REAL MADRID',
    subtitle: 'ORIGINALS WOVEN',
    code: 'KV-TP1',
    badge: 'ARCHIVE PRO',
    price: 189900,
    priceDisplay: '₹1,899',
    originalPrice: '₹3,499',
    monogram: 'RM',
    tagline: 'EMERALD ARCHIVE',
    image: '/images/gear/real-madrid-lifestyler-pants.jpg',
    quality: 'Player version',
    productType: 'track-pants',
    team: 'Real Madrid',
    stock: { S: 3, M: 4, L: 5, XL: 2, XXL: 1 }
  },
  {
    slug: 'barcelona-mamba-strike-pants',
    name: 'FC BARCELONA',
    subtitle: 'MAMBA TRAINING PANT',
    code: 'KV-TP2',
    badge: 'MAMBA ED.',
    price: 194900,
    priceDisplay: '₹1,949',
    originalPrice: '₹3,599',
    monogram: 'FCB',
    tagline: 'VIPER PURPLE',
    image: '/images/gear/barcelona-mamba-pants.png',
    quality: 'Player version',
    productType: 'track-pants',
    team: 'Barcelona',
    stock: { S: 3, M: 5, L: 4, XL: 2, XXL: 1 }
  },
  {
    slug: 'arsenal-heritage-track-pants',
    name: 'ARSENAL FC',
    subtitle: 'HERITAGE CUFFED',
    code: 'KV-TP3',
    badge: 'GUNNERS',
    price: 179900,
    priceDisplay: '₹1,799',
    originalPrice: '₹3,299',
    monogram: 'AFC',
    tagline: 'HIGHBURY OBSIDIAN',
    image: '/images/gear/arsenal-tiro-pants.jpg',
    quality: 'First copy + shorts',
    productType: 'track-pants',
    team: 'Arsenal',
    stock: { S: 5, M: 7, L: 4, XL: 3, XXL: 0 }
  },
  {
    slug: 'liverpool-pinstripe-track-pants',
    name: 'LIVERPOOL FC',
    subtitle: 'PINSTRIPE TAPERED',
    code: 'KV-TP4',
    badge: 'ANFIELD PRO',
    price: 184900,
    priceDisplay: '₹1,849',
    originalPrice: '₹3,399',
    monogram: 'LFC',
    tagline: 'ANFIELD NOIR',
    image: '/images/gear/liverpool-training-pants.jpg',
    quality: 'Player version',
    productType: 'track-pants',
    team: 'Liverpool',
    stock: { S: 4, M: 6, L: 5, XL: 2, XXL: 1 }
  }
];

// 5. Teams for Choose by Team (36 Global Federations & Domestic Superpowers)
const TEAMS = [
  // Row 1: Premier League & La Liga Giants
  { name: 'REAL MADRID', code: 'RM', league: 'LA LIGA', image: '/images/crests/real-madrid.png', query: 'Real Madrid' },
  { name: 'FC BARCELONA', code: 'BAR', league: 'LA LIGA', image: '/images/crests/barcelona.png', query: 'Barcelona' },
  { name: 'ARSENAL', code: 'ARS', league: 'PREMIER LEAGUE', image: '/images/crests/arsenal.png', query: 'Arsenal' },
  { name: 'LIVERPOOL', code: 'LIV', league: 'PREMIER LEAGUE', image: '/images/crests/liverpool.png', query: 'Liverpool' },
  { name: 'MAN CITY', code: 'MCI', league: 'PREMIER LEAGUE', image: '/images/crests/manchester-city.png', query: 'Manchester City' },
  { name: 'CHELSEA', code: 'CHE', league: 'PREMIER LEAGUE', image: '/images/crests/chelsea.png', query: 'Chelsea' },

  // Row 2: Serie A, Bundesliga & Ligue 1 Champions
  { name: 'JUVENTUS', code: 'JUV', league: 'SERIE A', image: '/images/crests/juventus.png', query: 'Juventus' },
  { name: 'INTER MILAN', code: 'INT', league: 'SERIE A', image: '/images/crests/inter-milan.png', query: 'Inter Milan' },
  { name: 'AC MILAN', code: 'ACM', league: 'SERIE A', image: '/images/crests/ac-milan.png', query: 'AC Milan' },
  { name: 'BAYERN MUNICH', code: 'BAY', league: 'BUNDESLIGA', image: '/images/crests/bayern-munich.png', query: 'Bayern Munich' },
  { name: 'DORTMUND', code: 'BVB', league: 'BUNDESLIGA', image: '/images/crests/borussia-dortmund.png', query: 'Dortmund' },
  { name: 'PARIS SG', code: 'PSG', league: 'LIGUE 1', image: '/images/crests/paris-sg.png', query: 'Paris SG' },

  // Row 3: Top European Powerhouses
  { name: 'ATLETICO', code: 'ATM', league: 'LA LIGA', image: '/images/crests/atletico-madrid.png', query: 'Atletico Madrid' },
  { name: 'TOTTENHAM', code: 'TOT', league: 'PREMIER LEAGUE', image: '/images/crests/tottenham.png', query: 'Tottenham' },
  { name: 'LEVERKUSEN', code: 'B04', league: 'BUNDESLIGA', image: '/images/crests/bayer-leverkusen.png', query: 'Bayer Leverkusen' },
  { name: 'RB LEIPZIG', code: 'RBL', league: 'BUNDESLIGA', image: '/images/crests/rb-leipzig.png', query: 'RB Leipzig' },
  { name: 'NAPOLI', code: 'NAP', league: 'SERIE A', image: '/images/crests/napoli.png', query: 'Napoli' },
  { name: 'AS ROMA', code: 'ASR', league: 'SERIE A', image: '/images/crests/as-roma.png', query: 'AS Roma' },

  // Row 4: Historic European Legends & Eredivisie Icons
  { name: 'MARSEILLE', code: 'OM', league: 'LIGUE 1', image: '/images/crests/marseille.png', query: 'Marseille' },
  { name: 'LYON', code: 'OL', league: 'LIGUE 1', image: '/images/crests/lyon.png', query: 'Lyon' },
  { name: 'AJAX', code: 'AJX', league: 'EREDIVISIE', image: '/images/crests/ajax.png', query: 'Ajax' },
  { name: 'PSV', code: 'PSV', league: 'EREDIVISIE', image: '/images/crests/psv.png', query: 'PSV' },
  { name: 'BENFICA', code: 'SLB', league: 'PRIMEIRA LIGA', image: '/images/crests/benfica.png', query: 'Benfica' },
  { name: 'SPORTING CP', code: 'SCP', league: 'PRIMEIRA LIGA', image: '/images/crests/sporting-cp.png', query: 'Sporting CP' },

  // Row 5: Iconic Clubs & South American Champions
  { name: 'PORTO', code: 'FCP', league: 'PRIMEIRA LIGA', image: '/images/crests/porto.png', query: 'Porto' },
  { name: 'FEYENOORD', code: 'FEY', league: 'EREDIVISIE', image: '/images/crests/feyenoord.png', query: 'Feyenoord' },
  { name: 'CELTIC', code: 'CEL', league: 'SCOTTISH PREM', image: '/images/crests/celtic.png', query: 'Celtic' },
  { name: 'RANGERS', code: 'RAN', league: 'SCOTTISH PREM', image: '/images/crests/rangers.png', query: 'Rangers' },
  { name: 'ARGENTINA', code: 'ARG', league: 'WORLD CHAMPIONS', image: '/images/crests/argentina.png', query: 'Argentina' },
  { name: 'BRAZIL', code: 'BRA', league: '5X CHAMPIONS', image: '/images/crests/brazil.png', query: 'Brazil' },

  // Row 6: Elite National Federations
  { name: 'FRANCE', code: 'FRA', league: 'NATIONAL TEAM', image: '/images/crests/france.png', query: 'France' },
  { name: 'GERMANY', code: 'GER', league: '4X CHAMPIONS', image: '/images/crests/germany.png', query: 'Germany' },
  { name: 'SPAIN', code: 'ESP', league: 'EURO CHAMPIONS', image: '/images/crests/spain.png', query: 'Spain' },
  { name: 'ENGLAND', code: 'ENG', league: 'THREE LIONS', image: '/images/crests/england.png', query: 'England' },
  { name: 'PORTUGAL', code: 'POR', league: 'SELEÇÃO', image: '/images/crests/portugal.png', query: 'Portugal' },
  { name: 'ITALY', code: 'ITA', league: 'AZZURRI', image: '/images/crests/italy.png', query: 'Italy' },
];

// 6. Product Categories for Shop By Category Section (Option 1 & 3)
const PRODUCT_CATEGORIES = [
  {
    id: 'player-version',
    name: 'PLAYER VERSION',
    subtitle: 'Pro Matchday Fit',
    tag: 'PRO MATCH FIT',
    stat: 'HEAT-PRESSED BADGE',
    desc: 'Athletic aerodynamic taper with laser ventilation and ultra-lightweight matchday fabric.',
    image: '/images/categories/player-version.jpg',
    link: '/shop?quality=Player%20version',
  },
  {
    id: 'master-copy',
    name: 'MASTER COPY',
    subtitle: 'Showroom 1:1 Detailing',
    tag: '1:1 SHOWROOM SPEC',
    stat: 'HIGH-DENSITY EMBROIDERY',
    desc: 'Exact stadium showroom recreation featuring embroidered club crests and authentic woven patches.',
    image: '/images/categories/master-copy.jpg',
    link: '/shop?quality=Master%20copy',
  },
  {
    id: 'first-copy-sets',
    name: 'FIRST COPY SETS',
    subtitle: 'Jersey + Shorts Combos',
    tag: 'MATCH UNIFORM',
    stat: 'TOP + SHORTS BUNDLE',
    desc: 'Complete pitch-ready sets with matching technical shorts, engineered for weekly matches and turf sessions.',
    image: '/images/categories/combo.jpg',
    link: '/shop?quality=First%20copy%20%2B%20shorts',
  },
  {
    id: 'fan-version',
    name: 'FAN VERSION',
    subtitle: 'Relaxed Streetwear Drape',
    tag: 'TERRACE DRAPE',
    stat: 'DAILY WEAR FIT',
    desc: 'Roomier lifestyle cut with woven heritage badges, built for all-day comfort and casual terrace wear.',
    image: '/images/categories/embroidery.jpg',
    link: '/shop?quality=Embroidery',
  },
  {
    id: 'match-shorts',
    name: 'MATCH SHORTS',
    subtitle: 'On-Pitch Technical Cuts',
    tag: 'PITCH BOTTOMS',
    stat: 'ZIP POCKETS & DRAWSTRING',
    desc: 'Breathable, moisture-wicking shorts with elastane gusset for full range of motion.',
    image: '/images/categories/shorts.jpg',
    link: '/shop?type=shorts',
  },
  {
    id: 'track-pants',
    name: 'TRACK PANTS',
    subtitle: 'Woven Training & Travel',
    tag: 'ATHLEISURE',
    stat: 'TAPERED ANKLE ZIPS',
    desc: 'Slim-fitting training pants with stretch calf panels, concealed side zips, and water-repellent weave.',
    image: '/images/categories/track-pants.jpg',
    link: '/shop?type=track-pants',
  },
  {
    id: 'retro-archive',
    name: 'RETRO ARCHIVE',
    subtitle: 'Historic Vintage Grails',
    tag: 'HERITAGE ARCHIVE',
    stat: '1988 — 2006 REISSUES',
    desc: 'Iconic throwback jerseys celebrating historic Champions League and World Cup campaigns.',
    image: '/images/categories/retro.jpg',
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
];

export default function Storefront() {
  const { cart, setCart } = useBag();
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [visibleTeamRows, setVisibleTeamRows] = useState(2);
  const [toastMessage, setToastMessage] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [wishlist, setWishlist] = useState([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleToggleWishlist = (product, e) => {
    if (e) e.stopPropagation();
    setWishlist(prev => {
      const exists = prev.includes(product.slug);
      if (exists) {
        showToast('Removed from Wishlist');
        return prev.filter(s => s !== product.slug);
      } else {
        showToast(`Saved ${product.name} to Wishlist`);
        return [...prev, product.slug];
      }
    });
  };

  const cartCount = cart.reduce((total, item) => total + item.qty, 0);

  // Shop By Category: Expanding Blades Vitrine State
  const [activeBlade, setActiveBlade] = useState(0);

  // Scroll-Zoom Hero Animation Hooks (inspired by examples.motion.dev/react/scroll-zoom-hero)
  const heroContainerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroContainerRef,
    offset: ['start start', 'end end']
  });

  // Digital Scramble Reveal Landing Animation (inspired by movin.design coming-soon-photo-deck)
  const TARGET_HERO_TITLE = 'KITVERSE.IN';
  const [heroTitleText, setHeroTitleText] = useState(TARGET_HERO_TITLE);

  useEffect(() => {
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isReduced) {
      setHeroTitleText(TARGET_HERO_TITLE);
      return;
    }
    const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ#$*';
    let frame = 0;
    const totalFrames = 26;
    const interval = setInterval(() => {
      frame++;
      const progress = frame / totalFrames;
      const resolvedCount = Math.floor(progress * TARGET_HERO_TITLE.length);
      let scrambled = TARGET_HERO_TITLE.slice(0, resolvedCount);
      for (let i = resolvedCount; i < TARGET_HERO_TITLE.length; i++) {
        if (TARGET_HERO_TITLE[i] === '.') {
          scrambled += '.';
        } else {
          scrambled += chars[Math.floor(Math.random() * chars.length)];
        }
      }
      setHeroTitleText(scrambled);
      if (frame >= totalFrames) {
        clearInterval(interval);
        setHeroTitleText(TARGET_HERO_TITLE);
      }
    }, 36);
    return () => clearInterval(interval);
  }, []);

  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 1.38]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.85, 1], [1, 1, 0.3]);
  const heroBlur = useTransform(scrollYProgress, [0, 0.85], [0, 8]);
  const heroBlurFilter = useTransform(heroBlur, (v) => `blur(${v}px)`);

  const textY = useTransform(scrollYProgress, [0, 0.55], ['0%', '-32%']);
  const textOpacity = useTransform(scrollYProgress, [0, 0.45], [1, 0]);
  const textScale = useTransform(scrollYProgress, [0, 0.55], [1, 1.08]);

  const metaOpacity = useTransform(scrollYProgress, [0, 0.25], [1, 0]);
  const metaYTop = useTransform(scrollYProgress, [0, 0.25], ['0px', '-20px']);
  const metaYBottom = useTransform(scrollYProgress, [0, 0.25], ['0px', '20px']);

  const visibleTeams = TEAMS.slice(0, visibleTeamRows * 6);

  const handleToggleTeams = (e) => {
    e.preventDefault();
    if (visibleTeamRows >= 6) {
      setVisibleTeamRows(2);
      const el = document.getElementById('choose-by-team');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else {
      setVisibleTeamRows(6);
    }
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 2800);
  };

  const handleQuickAdd = (product, size = 'M', e) => {
    if (e) e.stopPropagation();
    try {
      setCart(addItem(cart, product, size));
      showToast(`Added ${product.name} (${size}) to Cart`);
      setIsCartOpen(true);
    } catch (err) {
      showToast(err.message || 'Item unavailable in selected size');
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsSearchOpen(false);
    navigate(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const renderProductCard = (item, idx) => {
    const isWishlisted = wishlist.includes(item.slug);

    return (
      <article
        key={item.slug}
        onClick={() => setSelectedProduct(item)}
        style={{ '--stagger-idx': idx }}
        className="stagger-item group border border-[#e5e7eb] hover:border-black rounded-[17.6px] p-5 sm:p-6 bg-white flex flex-col justify-between vitrine-card cursor-pointer shadow-[0_2px_8px_rgba(0,0,0,0.02)] transition-all duration-300 relative select-none"
      >
        {/* TOP IMAGE VITRINE WITH HOVER ZOOM & FLOATING ACTIONS */}
        <div className="mb-4 h-64 bg-[#fafafa] rounded-[14px] flex items-center justify-center p-3 overflow-hidden border border-[#f0f0f0] group-hover:border-black/20 group-hover:bg-[#f5f5f5] transition-all duration-300 relative">
          
          {/* Floating Top Pill (Quality / Spec Pill + Wishlist Button) */}
          <div className="absolute top-3 inset-x-3 flex items-center justify-between z-20 pointer-events-none">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md text-black text-[10px] font-mono font-bold tracking-wider uppercase border border-neutral-200/90 shadow-xs pointer-events-auto">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>{item.quality || 'Player spec'}</span>
            </span>

            <button
              type="button"
              onClick={(e) => handleToggleWishlist(item, e)}
              aria-label="Wishlist"
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 pointer-events-auto cursor-pointer shadow-xs active:scale-90 ${
                isWishlisted
                  ? 'bg-rose-50 text-rose-600 border border-rose-200'
                  : 'bg-white/90 text-neutral-400 hover:text-black hover:bg-white border border-neutral-200/80'
              }`}
            >
              <svg
                className="w-4 h-4 transition-transform duration-200"
                fill={isWishlisted ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth={isWishlisted ? '0' : '2'}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
              </svg>
            </button>
          </div>

          {/* Product Image */}
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-contain p-2 vitrine-image filter drop-shadow-sm group-hover:scale-105 transition-transform duration-500"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              e.currentTarget.nextSibling.style.display = 'flex';
            }}
          />

          {/* Fallback Monogram */}
          <div className="hidden text-center p-4 w-full h-full items-center justify-center flex-col">
            <div className="w-20 h-20 mx-auto mb-2 border border-black/10 rounded-full flex items-center justify-center bg-white shadow-sm font-black text-xl font-mono text-black">
              {item.monogram}
            </div>
            <span className="text-[11px] font-mono tracking-widest text-neutral-400 uppercase">{item.tagline}</span>
          </div>

          {/* Hover Quick View Pill Overlay */}
          <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
            <span className="px-4 py-2 rounded-full bg-white/95 text-black text-[11px] font-mono font-bold tracking-wider uppercase shadow-md flex items-center gap-1.5 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
              <span>QUICK VIEW</span>
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </span>
          </div>
        </div>

        {/* PRODUCT INFO & INTERACTIVE CONTROLS */}
        <div className="flex flex-col gap-3">
          {/* Title, Clean Subtitle & Emphasized Price */}
          <div>
            <h3 className="text-base font-black uppercase tracking-tight text-black truncate font-sans">{item.name}</h3>
            <p className="text-[12px] text-neutral-500 font-sans font-medium tracking-tight truncate mt-0.5">
              {item.subtitle ? item.subtitle.split('//')[0].trim() : ''}
            </p>
            
            {/* Prominent Emphasized Price Display */}
            <div className="flex items-baseline gap-2.5 mt-2.5 mb-1">
              <span className="text-lg sm:text-xl font-mono font-black text-black tracking-tight">{item.priceDisplay}</span>
              {(item.originalPrice || (item.price ? `₹${Math.round((item.price / 100) * 2.2).toLocaleString('en-IN')}` : null)) && (
                <span className="text-xs sm:text-sm font-mono text-neutral-400 line-through font-normal">
                  {item.originalPrice || `₹${Math.round((item.price / 100) * 2.2).toLocaleString('en-IN')}`}
                </span>
              )}
              <span className="ml-auto text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded uppercase tracking-wider border border-emerald-200/80">
                SALE
              </span>
            </div>

            {/* Live Stock & Dispatch Indicator */}
            <div className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-600 font-bold tracking-wider uppercase mt-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>IN STOCK • READY TO SHIP</span>
            </div>
          </div>

          {/* Full-Width Action Button */}
          <button
            type="button"
            onClick={(e) => handleQuickAdd(item, 'M', e)}
            className="w-full mt-1 py-3 bg-black text-white hover:bg-neutral-800 text-xs font-bold uppercase tracking-wider rounded-full transition-all duration-300 shadow-sm active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 group/btn"
          >
            <span>ADD TO CART</span>
          </button>

          {/* Micro Trust Strip */}
          <div className="flex items-center justify-between text-[9px] font-mono text-neutral-400 uppercase tracking-widest pt-2 border-t border-neutral-100">
            <span className="flex items-center gap-1">
              <svg className="w-3 h-3 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7"/></svg>
              <span>100% AUTHENTIC</span>
            </span>
            <span>48H EXPRESS DISPATCH</span>
          </div>
        </div>
      </article>
    );
  };

  // Dedicated Section Reveal Scroll Animation Observer
  useEffect(() => {
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isReduced) {
      document.querySelectorAll('.section-reveal, .stagger-item').forEach(el => el.classList.add('is-revealed'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
          }
        });
      },
      { threshold: 0.04, rootMargin: '0px 0px -20px 0px' }
    );

    const sections = document.querySelectorAll('.section-reveal');
    sections.forEach((sec) => observer.observe(sec));

    return () => observer.disconnect();
  }, []);

  return (
    <div className="w-full max-w-full overflow-x-clip bg-white text-black selection:bg-black selection:text-white min-h-screen relative font-sans">
      
      {/* TOAST NOTIFICATION */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-black text-white px-5 py-3.5 rounded-full shadow-2xl flex items-center gap-2.5 border border-black text-[13px] font-medium tracking-tight animate-bounce">
          <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
          </svg>
          <span className="uppercase tracking-wider font-mono font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* QUICK SEARCH MODAL */}
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-start justify-center pt-28 px-4" onClick={() => setIsSearchOpen(false)}>
          <div className="bg-white text-black p-6 sm:p-7 rounded-2xl w-full max-w-lg border border-neutral-300 shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <span className="text-[12px] font-mono tracking-widest uppercase text-neutral-500 font-semibold">ARCHIVE SEARCH // KITVERSE</span>
              <button onClick={() => setIsSearchOpen(false)} className="text-neutral-500 hover:text-black transition-colors cursor-pointer p-1" aria-label="Close search">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-3 border-b-2 border-black pb-3">
              <svg className="w-5 h-5 text-neutral-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                autoFocus
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search jerseys, clubs, shorts, retro..."
                className="w-full bg-transparent text-[14px] sm:text-[15px] text-black placeholder-neutral-400 border-none outline-none font-medium tracking-tight"
              />
              <button type="submit" className="px-4 py-2 bg-black text-white text-[12px] font-mono font-bold uppercase tracking-wider rounded-lg hover:bg-neutral-800 transition-colors">
                FIND
              </button>
            </form>
          </div>
        </div>
      )}

      {/* BEGIN: MainHeader */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#e5e5e7] transition-all !p-0 !m-0">
        <div className="max-w-[1720px] mx-auto px-6 md:px-12 h-20 flex items-center justify-between">
          
          {/* Logo & Edition Pill */}
          <div className="flex items-center gap-4">
            <Link className="flex items-center gap-3 group" to="/">
              <div className="w-7 h-7 bg-black text-white flex items-center justify-center font-mono font-black text-sm rounded-sm group-hover:scale-105 transition-transform">
                K
              </div>
              <span className="font-sans font-black tracking-tighter text-xl uppercase text-black">KITVERSE</span>
            </Link>
            <span className="hidden sm:inline-block font-mono text-[10px] tracking-widest text-neutral-500 uppercase px-2 py-0.5 border border-neutral-300 rounded-sm">
              EDITION // 26
            </span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6 lg:gap-8 text-[13px] font-bold tracking-[0.06em] uppercase text-neutral-700 font-sans">
            <Link className="hover:text-black transition-colors relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[2px] after:bg-black hover:after:w-full after:transition-all after:duration-200" to="/shop">SHOP ALL</Link>
            <a className="hover:text-black transition-colors relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[2px] after:bg-black hover:after:w-full after:transition-all after:duration-200" href="#featured-kits">FEATURED</a>
            <a className="hover:text-black transition-colors relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[2px] after:bg-black hover:after:w-full after:transition-all after:duration-200" href="#shop-by-category">CATEGORIES</a>
            <a className="hover:text-black transition-colors relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[2px] after:bg-black hover:after:w-full after:transition-all after:duration-200" href="#choose-by-team">CLUBS</a>
            <a className="hover:text-black transition-colors relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[2px] after:bg-black hover:after:w-full after:transition-all after:duration-200" href="#quality-grades">QUALITY</a>
            <a className="hover:text-black transition-colors relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[2px] after:bg-black hover:after:w-full after:transition-all after:duration-200" href="#reviews">REVIEWS</a>
          </nav>

          {/* Action Utilities */}
          <div className="flex items-center gap-3 sm:gap-4 font-mono text-xs">
            <button
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search"
              className="p-2 rounded-full hover:bg-neutral-100 transition-colors cursor-pointer text-black"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>

            <button
              onClick={() => setIsCartOpen(true)}
              className="inline-flex items-center gap-2 bg-black text-white hover:bg-neutral-800 px-4 py-2 rounded-full font-bold uppercase tracking-wider transition-all shadow-sm active:scale-95 cursor-pointer"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span>CART ({cartCount.toString().padStart(2, '0')})</span>
            </button>

            <Link
              to="/profile"
              aria-label="User Profile"
              className="w-8 h-8 rounded-full border border-neutral-300 hover:border-black flex items-center justify-center transition-colors text-black"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </Link>

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-lg border border-neutral-300 text-black cursor-pointer"
              aria-label="Toggle menu"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-neutral-200 bg-white/98 backdrop-blur-md px-6 py-4 flex flex-col gap-3 font-sans shadow-lg animate-fadeIn">
            <Link onClick={() => setIsMobileMenuOpen(false)} className="py-2 text-sm font-bold uppercase tracking-wider text-neutral-800 hover:text-black border-b border-neutral-100" to="/shop">SHOP ALL</Link>
            <a onClick={() => setIsMobileMenuOpen(false)} className="py-2 text-sm font-bold uppercase tracking-wider text-neutral-800 hover:text-black border-b border-neutral-100" href="#featured-kits">FEATURED</a>
            <a onClick={() => setIsMobileMenuOpen(false)} className="py-2 text-sm font-bold uppercase tracking-wider text-neutral-800 hover:text-black border-b border-neutral-100" href="#shop-by-category">CATEGORIES</a>
            <a onClick={() => setIsMobileMenuOpen(false)} className="py-2 text-sm font-bold uppercase tracking-wider text-neutral-800 hover:text-black border-b border-neutral-100" href="#choose-by-team">CLUBS</a>
            <a onClick={() => setIsMobileMenuOpen(false)} className="py-2 text-sm font-bold uppercase tracking-wider text-neutral-800 hover:text-black border-b border-neutral-100" href="#quality-grades">QUALITY</a>
            <a onClick={() => setIsMobileMenuOpen(false)} className="py-2 text-sm font-bold uppercase tracking-wider text-neutral-800 hover:text-black border-b border-neutral-100" href="#reviews">REVIEWS</a>
            <Link onClick={() => setIsMobileMenuOpen(false)} className="py-2 text-sm font-bold uppercase tracking-wider text-neutral-800 hover:text-black flex items-center justify-between" to="/profile">
              <span>MY ACCOUNT / PROFILE</span>
              <span className="text-xs text-neutral-400">→</span>
            </Link>
          </div>
        )}
      </header>

      {/* BEGIN: ScrollZoomHero Section (Powered by motion.dev scroll-zoom-hero pattern) */}
      <section ref={heroContainerRef} className="relative w-full h-[175vh] bg-white border-b border-[#e5e5e7]" data-purpose="hero-editorial">
        <div className="sticky top-[80px] h-[calc(100vh-80px)] w-full overflow-hidden relative bg-white select-none">
          
          {/* Editorial Top Subhead Row */}
          <motion.div
            style={{ opacity: metaOpacity, y: metaYTop }}
            className="absolute top-0 inset-x-0 z-30 pt-2 sm:pt-3.5 pb-2 bg-gradient-to-b from-white via-white/80 to-transparent pointer-events-auto"
          >
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1], delay: 0.08 }}
              className="max-w-[1720px] w-full mx-auto px-6 md:px-12 flex items-center justify-between border-b border-black/15 pb-2 mb-1 font-mono text-xs uppercase tracking-wider text-black/75"
            >
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-black animate-pulse"></span>
                <span>Tokyo — Milan — Amsterdam</span>
              </div>
              <div className="hidden md:block font-medium">
                <span>Curated Heritage Football Athleisure</span>
              </div>
              <div>
                <span>Vol. 01 / Ed. 2026</span>
              </div>
            </motion.div>
          </motion.div>

          {/* Center Stage: Background Model Subject Zoom + KITVERSE.IN Text (in place of PRAGUE) */}
          <div className="relative w-full h-full flex items-end justify-center overflow-hidden">
            
            {/* Zooming & Blurring Background / Model Layer */}
            <motion.div
              className="absolute inset-0 w-full h-full flex items-end justify-center pointer-events-none will-change-transform z-10"
              style={{
                scale: heroScale,
                opacity: heroOpacity,
                filter: heroBlurFilter
              }}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.92, y: 40, filter: 'blur(10px)' }}
                animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: 0.12 }}
                className="h-full flex items-end justify-center"
              >
                <img
                  alt="Kitverse Editorial Drop Models"
                  className="h-full max-h-[72vh] sm:max-h-[76vh] lg:max-h-[80vh] w-auto max-w-full object-contain mx-auto filter drop-shadow-[0_24px_45px_rgba(0,0,0,0.28)] transition-all block align-bottom"
                  style={{ imageRendering: '-webkit-optimize-contrast' }}
                  src="/images/stitch/hero_model_cutout_hd.png"
                  onError={(e) => {
                    e.currentTarget.src = 'https://lh3.googleusercontent.com/aida-public/AB6AXuD0_DB9IGxjYjJiixaWleJWp66Jr2dUd6l2Ge-_UtRWBnV7ayITG6NTV3rSbczv2dlUce5DImsOO-DV12Dj0Ynj7q-Ven1nO6MFc416LCppOeg0yTsHZ6uM39ItZibD7aVvmgnAWC9oA_T6Ino0LoQNrzpqn9XVe7jd44ktYMLJ_721mhFGTTBYsFyy_07D2pn4esyKQT_WWLM3anVPTjs2_YT1CHN-ZIZL52vWr2mci7FoQ7tnpW5PCA=s2560';
                  }}
                />
              </motion.div>
            </motion.div>

            {/* Layer 1 (Back Display Text): KITVERSE.IN elevating and fading smoothly */}
            <motion.div
              className="absolute inset-x-0 top-[46.5%] -translate-y-1/2 flex items-center justify-center pointer-events-none select-none z-0 w-full px-1 will-change-transform"
              style={{
                y: textY,
                opacity: textOpacity,
                scale: textScale
              }}
            >
              <motion.div
                initial={{ opacity: 0, y: 32, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
                className="w-full flex items-center justify-center"
              >
                <h1 className="giant-hero-title text-black text-center font-black leading-none select-none uppercase w-full whitespace-nowrap" style={{ textShadow: 'rgba(0, 0, 0, 0.08) 0px 14px 28px' }}>
                  {heroTitleText}
                </h1>
              </motion.div>
            </motion.div>

            {/* Layer 3 (Front Stroked Outline Text): Registered over models */}
            <motion.div
              className="absolute inset-x-0 top-[46.5%] -translate-y-1/2 flex items-center justify-center pointer-events-none select-none z-20 w-full px-1 will-change-transform"
              style={{
                y: textY,
                opacity: textOpacity,
                scale: textScale
              }}
            >
              <motion.div
                initial={{ opacity: 0, y: 32, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
                className="w-full flex items-center justify-center"
              >
                <h1 aria-hidden="true" className="giant-hero-title stroked-hero-title text-center font-black leading-none select-none uppercase w-full whitespace-nowrap">
                  {heroTitleText}
                </h1>
              </motion.div>
            </motion.div>
          </div>

          {/* Bottom Editorial Controls & Metas Strip */}
          <motion.div
            style={{ opacity: metaOpacity, y: metaYBottom }}
            className="absolute bottom-3 sm:bottom-4 inset-x-0 z-30 px-6 md:px-12 pointer-events-auto"
          >
            <div className="max-w-[1720px] mx-auto flex items-center justify-between border-t border-black/15 pt-2.5 sm:pt-3">
              <div className="flex items-center gap-3 font-mono text-xs text-neutral-600">
                <span className="text-black font-bold">01 // 06</span>
                <span className="hidden sm:inline">AUTUMN / WINTER 2026</span>
              </div>

              <div className="hidden sm:flex items-center gap-6 font-mono text-xs">
                <span className="text-neutral-500">Global Studio // Amsterdam</span>
              </div>

              <a className="inline-flex items-center gap-2 sm:gap-3 text-xs md:text-sm font-bold uppercase tracking-wider bg-black text-white hover:bg-neutral-900 px-4 sm:px-6 py-2.5 sm:py-3.5 rounded-full transition-all shadow-md hover:scale-[1.02] cursor-pointer" href="#featured-kits">
                <span>Shop Collection</span>
                <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M14 5l7 7m0 0l-7 7m7-7H3" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5"></path>
                </svg>
              </a>
            </div>
          </motion.div>

        </div>
      </section>
      {/* END: ScrollZoomHero Section */}

      {/* BEGIN: CuratedCollectionSection (FEATURED KITS) */}
      <section className="relative z-20 py-20 bg-white border-b border-[#e5e5e7] shadow-[0_-12px_32px_rgba(0,0,0,0.04)] section-reveal" id="featured-kits">
        <div className="max-w-[1720px] mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-4 border-b border-neutral-200">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-neutral-400">MOST DEMANDED</span>
              <h2 className="text-3xl md:text-5xl font-black tracking-tight uppercase text-black mt-1 font-sans">FEATURED KITS</h2>
            </div>
            <p className="max-w-md text-xs sm:text-sm text-neutral-600 font-sans font-normal leading-relaxed mt-2 md:mt-0">
              Match-calibrated jerseys selected for standout pitch graphics, heritage typography, and streetwear drape.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {FEATURED_KITS.map(renderProductCard)}
          </div>
        </div>
      </section>

      {/* BEGIN: ShopByCategorySection (EXPANDING BLADES VITRINE) */}
      <section className="py-24 bg-black text-white border-b border-neutral-800 section-reveal relative z-20 overflow-hidden" id="shop-by-category" data-purpose="shop-by-category">
        
        {/* Subtle Ambient Radial Lighting */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[450px] bg-neutral-800/20 blur-[140px] pointer-events-none rounded-full" />

        <div className="max-w-[1720px] mx-auto px-6 md:px-12 mb-10">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-6 border-b border-neutral-800 gap-6">
            <div>
              <div className="flex items-center gap-2.5 mb-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="text-xs font-mono uppercase tracking-widest text-neutral-400">
                  02 // ARCHIVE VITRINE // 8 CATEGORIES
                </span>
              </div>
              <h2 className="text-3xl md:text-5xl font-black tracking-tight uppercase text-white font-sans">
                SHOP BY CATEGORY
              </h2>
            </div>
            
            <div className="flex items-center gap-4 sm:gap-6">
              {/* Active Blade Counter Pill */}
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-neutral-900 border border-neutral-800 text-xs font-mono tracking-wider text-neutral-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                <span className="uppercase text-neutral-400">ACTIVE:</span>
                <span className="text-white font-bold">0{activeBlade + 1} / 08</span>
              </div>

              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-black hover:bg-neutral-200 text-xs font-bold uppercase tracking-wider transition-all duration-300 whitespace-nowrap active:scale-95 cursor-pointer font-sans shadow-md"
              >
                <span>VIEW ALL (85+)</span>
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </Link>
            </div>
          </div>
        </div>

        {/* Desktop Expanding Blades Vitrine Layout */}
        <div className="max-w-[1720px] mx-auto px-6 md:px-12">
          <div className="hidden lg:flex w-full h-[520px] gap-2.5 items-stretch select-none">
            {PRODUCT_CATEGORIES.map((cat, idx) => {
              const isActive = activeBlade === idx;
              return (
                <div
                  key={cat.id}
                  onMouseEnter={() => setActiveBlade(idx)}
                  onClick={() => navigate(cat.link)}
                  className={`relative rounded-[20px] overflow-hidden cursor-pointer transition-[flex] duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] border ${
                    isActive
                      ? 'flex-[5] border-white/40 shadow-[0_20px_50px_rgba(0,0,0,0.8)]'
                      : 'flex-[1] border-neutral-800/80 hover:border-neutral-700 bg-neutral-950'
                  }`}
                >
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ${
                      isActive ? 'scale-105 filter grayscale-0 brightness-100' : 'scale-100 filter grayscale brightness-[0.35]'
                    }`}
                  />
                  <div className={`absolute inset-0 transition-opacity duration-500 ${
                    isActive
                      ? 'bg-gradient-to-t from-black via-black/40 to-transparent opacity-95'
                      : 'bg-black/60 hover:bg-black/40'
                  }`} />

                  {/* Collapsed Blade Strip */}
                  {!isActive && (
                    <div className="relative z-10 w-full h-full flex flex-col justify-between items-center py-6 px-1">
                      <span className="text-[11px] font-mono text-neutral-400 font-bold">
                        0{idx + 1}
                      </span>
                      <div className="rotate-180 [writing-mode:vertical-rl] text-xs font-sans uppercase font-bold tracking-widest text-neutral-300">
                        {cat.name}
                      </div>
                      <span className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center text-neutral-400 text-xs">
                        →
                      </span>
                    </div>
                  )}

                  {/* Expanded Blade Content */}
                  {isActive && (
                    <div className="relative z-10 w-full h-full p-8 md:p-10 flex flex-col justify-between animate-fadeIn">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono tracking-widest uppercase text-white/70">
                          0{idx + 1} // ARCHIVE
                        </span>
                        <span className="text-[11px] font-mono tracking-wider uppercase text-emerald-400 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-emerald-500/30">
                          ● {cat.tag}
                        </span>
                      </div>

                      <div className="max-w-xl">
                        <span className="text-xs font-mono font-bold tracking-widest uppercase text-emerald-400 block mb-2">
                          {cat.subtitle}
                        </span>
                        <h3 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-white font-sans leading-none mb-3">
                          {cat.name}
                        </h3>
                        <p className="text-sm text-neutral-300 font-normal leading-relaxed mb-6 max-w-md">
                          {cat.desc}
                        </p>
                        <Link
                          to={cat.link}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-white text-black font-sans text-xs font-black tracking-wider uppercase shadow-xl hover:bg-neutral-200 active:scale-95 transition-all duration-200"
                        >
                          <span>EXPLORE {cat.name}</span>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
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
          <div className="flex lg:hidden flex-col gap-3">
            {PRODUCT_CATEGORIES.map((cat, idx) => {
              const isActive = activeBlade === idx;
              return (
                <div
                  key={cat.id}
                  onClick={() => setActiveBlade(idx)}
                  className={`relative rounded-[16px] overflow-hidden cursor-pointer transition-all duration-500 border ${
                    isActive
                      ? 'h-[360px] border-white/40 shadow-xl'
                      : 'h-[68px] border-neutral-800 bg-neutral-950'
                  }`}
                >
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ${
                      isActive ? 'filter grayscale-0 brightness-100' : 'filter grayscale brightness-[0.35]'
                    }`}
                  />
                  <div className={`absolute inset-0 ${
                    isActive
                      ? 'bg-gradient-to-t from-black via-black/50 to-transparent'
                      : 'bg-black/60'
                  }`} />

                  {isActive ? (
                    <div className="relative z-10 h-full p-5 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-mono tracking-widest uppercase text-white/70">
                          0{idx + 1} // ARCHIVE
                        </span>
                        <span className="text-[10px] font-mono tracking-wider uppercase text-emerald-400 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full border border-emerald-500/30">
                          ● {cat.tag}
                        </span>
                      </div>

                      <div className="flex flex-col gap-2">
                        <span className="text-[11px] font-mono font-bold tracking-widest uppercase text-emerald-400">
                          {cat.subtitle}
                        </span>
                        <h3 className="text-2xl font-black uppercase tracking-tight text-white font-sans">
                          {cat.name}
                        </h3>
                        <p className="text-xs text-neutral-300 font-normal line-clamp-2">
                          {cat.desc}
                        </p>
                        <div className="pt-2">
                          <Link
                            to={cat.link}
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-full bg-white text-black font-sans text-xs font-black tracking-wider uppercase shadow-xl active:scale-95 transition-all"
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
                    <div className="relative z-10 h-full px-5 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono font-bold text-neutral-400">
                          0{idx + 1}
                        </span>
                        <span className="font-sans text-sm font-bold uppercase tracking-wider text-white">
                          {cat.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 hidden sm:inline-block">
                          {cat.tag}
                        </span>
                        <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                          </svg>
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Vitrine Footer Hint */}
          <div className="mt-6 flex items-center justify-between text-neutral-500 font-mono text-[11px] uppercase tracking-wider">
            <div className="flex items-center gap-2">
              <span>✦ HOVER OR CLICK TO EXPAND SILHOUETTES</span>
            </div>
            <div className="hidden sm:block">
              <span>PRESS CATEGORY TO VIEW ARCHIVE PRODUCTS</span>
            </div>
          </div>
        </div>
      </section>

      {/* BEGIN: PrototypeSection (26/27 NEW SEASON KITS) */}
      <section className="py-20 bg-neutral-50 border-b border-[#e5e5e7] section-reveal" id="new-season-prototypes">
        <div className="max-w-[1720px] mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-4 border-b border-neutral-300">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-neutral-500">FUTURE REVEALS &amp; PROTOTYPES</span>
              <h2 className="text-3xl md:text-5xl font-black tracking-tight uppercase text-black mt-1 font-sans">26/27 NEW SEASON KITS</h2>
            </div>
            <div>
              <span className="inline-block text-[11px] font-mono font-bold uppercase tracking-widest px-4 py-2 border border-neutral-300 bg-white rounded-full text-black shadow-sm mt-3 md:mt-0">
                LIMITED PROTOTYPE RUNS
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {PROTOTYPE_KITS.map(renderProductCard)}
          </div>
        </div>
      </section>

      {/* BEGIN: ChooseByTeamSection (CHOOSE BY TEAM) */}
      <section className="py-20 bg-black text-white border-b border-neutral-900 section-reveal" id="choose-by-team">
        <div className="max-w-[1720px] mx-auto px-6 md:px-12 text-center">
          <span className="text-xs font-mono uppercase tracking-widest text-neutral-400">03 // FEDERATIONS &amp; LEAGUES</span>
          <h2 className="text-3xl md:text-5xl font-black tracking-tight uppercase text-white mt-1 mb-12 font-sans">CHOOSE BY TEAM</h2>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {visibleTeams.map((team) => (
              <button
                key={team.name}
                type="button"
                onClick={() => navigate(`/shop?q=${encodeURIComponent(team.name)}`)}
                className="group p-5 rounded-[17.6px] bg-neutral-950 border border-neutral-800 hover:border-white transition-all duration-300 flex flex-col items-center justify-between text-left cursor-pointer hover:scale-[1.03]"
              >
                <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <img
                    src={team.image || team.crest}
                    alt={team.name}
                    className="w-10 h-10 object-contain"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      if (e.currentTarget.nextSibling) {
                        e.currentTarget.nextSibling.style.display = 'flex';
                      }
                    }}
                  />
                  <div className="hidden w-10 h-10 rounded-full bg-white text-black font-black font-mono text-xs items-center justify-center shadow-sm">
                    {team.code}
                  </div>
                </div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-white text-center">{team.name}</span>
                <span className="text-[11px] font-mono text-neutral-400 uppercase text-center">{team.league}</span>
              </button>
            ))}
          </div>

          {/* Progressive Expansion "VIEW MORE" Button */}
          <div className="mt-12 flex justify-center">
            <button
              type="button"
              onClick={handleToggleTeams}
              className="inline-flex items-center gap-3 px-8 py-3.5 rounded-full bg-white text-black hover:bg-neutral-200 text-xs font-bold uppercase tracking-wider transition-all duration-300 shadow-md active:scale-95 cursor-pointer group"
              aria-label={visibleTeamRows >= 6 ? 'Show fewer teams' : 'Show more teams'}
            >
              <span>{visibleTeamRows >= 6 ? 'SHOW LESS' : 'VIEW MORE TEAMS (36 CLUBS)'}</span>
              <svg
                className={`w-4 h-4 transition-transform duration-300 ${visibleTeamRows >= 6 ? 'rotate-180' : 'group-hover:translate-y-0.5'}`}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                viewBox="0 0 24 24"
              >
                <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
      </section>

      {/* BEGIN: MatchShortsSection (MATCH SHORTS) */}
      <section className="py-20 bg-neutral-50 border-b border-[#e5e5e7] section-reveal" id="match-shorts">
        <div className="max-w-[1720px] mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-4 border-b border-neutral-300">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-neutral-500">04 // ON-PITCH ACCURACY</span>
              <h2 className="text-3xl md:text-5xl font-black tracking-tight uppercase text-black mt-1 font-sans">MATCH SHORTS</h2>
            </div>
            <div>
              <span className="inline-block text-[11px] font-mono font-bold uppercase tracking-widest px-4 py-2 border border-neutral-300 bg-white rounded-full text-black shadow-sm mt-3 md:mt-0">
                COMPLETE MATCH COMBINATIONS
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {SHORTS.map(renderProductCard)}
          </div>
        </div>
      </section>

      {/* BEGIN: TrackPantsSection (TRACK PANTS) */}
      <section className="py-20 bg-white border-b border-[#e5e5e7] section-reveal" id="track-pants">
        <div className="max-w-[1720px] mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-4 border-b border-neutral-200">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-neutral-400">05 // TRAVEL &amp; RUNNERS</span>
              <h2 className="text-3xl md:text-5xl font-black tracking-tight uppercase text-black mt-1 font-sans">TRACK PANTS</h2>
            </div>
            <div>
              <span className="inline-block text-[11px] font-mono font-bold uppercase tracking-widest px-4 py-2 border border-neutral-300 bg-white rounded-full text-black shadow-sm mt-3 md:mt-0">
                WOVEN ARCHIVE APPAREL
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {TRACK_PANTS.map(renderProductCard)}
          </div>
        </div>
      </section>

      {/* BEGIN: QualityGradesSection (ENGINEERING SPECS) */}
      <section className="py-20 bg-black text-white border-b border-neutral-900 section-reveal" id="quality-grades">
        <div className="max-w-[1720px] mx-auto px-6 md:px-12">
          <div className="mb-12 pb-4 border-b border-neutral-800">
            <span className="text-xs font-mono uppercase tracking-widest text-neutral-400">ENGINEERING SPECS // 3 TIERS</span>
            <h2 className="text-3xl md:text-5xl font-black tracking-tight uppercase text-white mt-1 font-sans">CHOOSE YOUR GRADE</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Grade 01 - Fan Version */}
            <div style={{ '--stagger-idx': 0 }} className="stagger-item p-8 rounded-[17.6px] bg-[#0c0c0e] border border-neutral-800 hover:border-neutral-700 transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1">
              <div className="pb-6 border-b border-neutral-800 flex items-center justify-between">
                <div className="w-8 h-8 rounded-full bg-neutral-800 flex items-center justify-center font-mono text-xs font-bold text-white">01</div>
                <span className="text-[11px] font-mono tracking-widest uppercase text-neutral-400 font-semibold">FAN VERSION</span>
              </div>
              <div className="py-8">
                <h3 className="text-2xl font-black tracking-tight uppercase text-white font-sans">STADIUM</h3>
                <span className="text-xs font-mono uppercase tracking-wider text-neutral-400 block mb-6">EMBROIDERED // REGULAR FIT</span>
                <ul className="space-y-3 text-xs sm:text-[13px] text-neutral-300 font-sans leading-relaxed">
                  <li className="flex items-start gap-2">
                    <span className="text-neutral-500">•</span>
                    <span>Stitched/embroidered crests and manufacturer logos</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-neutral-500">•</span>
                    <span>Standard, comfortable, relaxed regular fit for everyday wear</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-neutral-500">•</span>
                    <span>Durable polyester build optimized for machine wash</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-neutral-500">•</span>
                    <span>Best value tier for supporters and terrace wear</span>
                  </li>
                </ul>
              </div>
              <button
                onClick={() => navigate('/shop?quality=fan')}
                className="w-full py-3.5 bg-neutral-900 border border-neutral-700 text-white text-xs font-bold uppercase tracking-wider rounded-full hover:bg-white hover:text-black transition-all duration-300 mt-4 cursor-pointer font-sans"
              >
                CHOOSE FAN VERSION
              </button>
            </div>

            {/* Grade 02 - Player Version (Featured) */}
            <div style={{ '--stagger-idx': 1 }} className="stagger-item p-8 rounded-[17.6px] bg-[#141417] border-2 border-white flex flex-col justify-between relative shadow-[0_16px_40px_rgba(0,0,0,0.6)] group hover:-translate-y-1 transition-all duration-300">
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-white text-black font-mono text-[10px] font-bold uppercase tracking-widest px-4 py-1 rounded-full shadow-md">
                RECOMMENDED MATCH GRADE
              </div>
              <div className="pb-6 border-b border-neutral-700 flex items-center justify-between">
                <div className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center font-mono text-xs font-black">02</div>
                <span className="text-[11px] font-mono tracking-widest uppercase text-white font-bold">PLAYER VERSION</span>
              </div>
              <div className="py-8">
                <h3 className="text-2xl font-black tracking-tight uppercase text-white font-sans">MATCH-ISSUE</h3>
                <span className="text-xs font-mono uppercase tracking-wider text-neutral-300 block mb-6">HEAT-APPLIED // SLIM ATHLETIC FIT</span>
                <ul className="space-y-3 text-xs sm:text-[13px] text-white font-sans leading-relaxed">
                  <li className="flex items-start gap-2">
                    <span className="text-white">•</span>
                    <span>Heat-pressed rubberized crests and logos (exact pro match specs)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-white">•</span>
                    <span>Textured, lightweight, and more breathable fabric</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-white">•</span>
                    <span>Athletic, slim fit (same cut as worn by pro players)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-white">•</span>
                    <span>Highest quality tier • Comes with original tags and packaging</span>
                  </li>
                </ul>
              </div>
              <button
                onClick={() => navigate('/shop?quality=player')}
                className="w-full py-3.5 bg-white text-black text-xs font-bold uppercase tracking-wider rounded-full hover:bg-neutral-200 transition-all duration-300 shadow-md mt-4 cursor-pointer font-sans"
              >
                CHOOSE PLAYER VERSION
              </button>
            </div>

            {/* Grade 03 - Master Version */}
            <div style={{ '--stagger-idx': 2 }} className="stagger-item p-8 rounded-[17.6px] bg-[#0c0c0e] border border-neutral-800 hover:border-neutral-700 transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1">
              <div className="pb-6 border-b border-neutral-800 flex items-center justify-between">
                <div className="w-8 h-8 rounded-full bg-neutral-800 flex items-center justify-center font-mono text-xs font-bold text-white">03</div>
                <span className="text-[11px] font-mono tracking-widest uppercase text-neutral-400 font-semibold">MASTER VERSION</span>
              </div>
              <div className="py-8">
                <h3 className="text-2xl font-black tracking-tight uppercase text-white font-sans">SHOWROOM</h3>
                <span className="text-xs font-mono uppercase tracking-wider text-neutral-400 block mb-6">EMBROIDERED // PREMIUM STITCHING</span>
                <ul className="space-y-3 text-xs sm:text-[13px] text-neutral-300 font-sans leading-relaxed">
                  <li className="flex items-start gap-2">
                    <span className="text-neutral-500">•</span>
                    <span>Embroidered logos (premium stitching, sharper detailing)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-neutral-500">•</span>
                    <span>Better FABRIC QUALITY than fan version</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-neutral-500">•</span>
                    <span>Closest to showroom originals</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-neutral-500">•</span>
                    <span>Flawless collector-grade finish and tags</span>
                  </li>
                </ul>
              </div>
              <button
                onClick={() => navigate('/shop?quality=master')}
                className="w-full py-3.5 bg-neutral-900 border border-neutral-700 text-white text-xs font-bold uppercase tracking-wider rounded-full hover:bg-white hover:text-black transition-all duration-300 mt-4 cursor-pointer font-sans"
              >
                CHOOSE MASTER VERSION
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* BEGIN: CommunityReviewsSection (COMMUNITY DISPATCH & REVIEWS) */}
      <section className="py-20 bg-white border-b border-[#e5e5e7] section-reveal" id="reviews">
        <div className="max-w-[1720px] mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-4 border-b border-neutral-200">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-neutral-400">VERIFIED FOOTBALL COLLECTORS</span>
              <h2 className="text-3xl md:text-5xl font-black tracking-tight uppercase text-black mt-1 font-sans">COMMUNITY DISPATCH &amp; REVIEWS</h2>
            </div>
            <div>
              <span className="inline-block text-[11px] font-mono font-bold uppercase tracking-widest px-4 py-2 border border-black bg-neutral-50 rounded-full text-black mt-3 md:mt-0">
                ★ ★ ★ ★ ★ 4.92 / 5.0 (2,410+ DELIVERIES)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div style={{ '--stagger-idx': 0 }} className="stagger-item p-7 rounded-[17.6px] border border-[#e5e7eb] bg-white flex flex-col justify-between shadow-[0_2px_8px_rgba(0,0,0,0.02)] hover:shadow-[0_12px_28px_rgba(0,0,0,0.06)] hover:-translate-y-1 transition-all duration-300">
              <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
                <span className="text-2xl font-black font-mono text-black">5.0</span>
                <span className="text-[11px] font-mono uppercase font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">☑ VERIFIED</span>
              </div>
              <p className="py-6 text-sm md:text-[15px] text-neutral-700 leading-relaxed font-sans font-normal">
                "Embroidery precision on the crest is sharper than fan issue at twice this cost. 48-hour tracked dispatch was completely seamless."
              </p>
              <div className="pt-4 border-t border-neutral-100 text-[11px] font-mono text-neutral-500 uppercase tracking-wider font-bold">
                <span className="text-black">TOBIAS B.</span> — BERLIN, DE • MASTER COPY
              </div>
            </div>

            <div style={{ '--stagger-idx': 1 }} className="stagger-item p-7 rounded-[17.6px] border border-[#e5e7eb] bg-white flex flex-col justify-between shadow-[0_2px_8px_rgba(0,0,0,0.02)] hover:shadow-[0_12px_28px_rgba(0,0,0,0.06)] hover:-translate-y-1 transition-all duration-300">
              <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
                <span className="text-2xl font-black font-mono text-black">5.0</span>
                <span className="text-[11px] font-mono uppercase font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">☑ VERIFIED</span>
              </div>
              <p className="py-6 text-sm md:text-[15px] text-neutral-700 leading-relaxed font-sans font-normal">
                "Fan Edition fits perfectly relaxed over a white tee. Fabric breathability is elite even in warm humid weather. Definitely ordering the away kit next."
              </p>
              <div className="pt-4 border-t border-neutral-100 text-[11px] font-mono text-neutral-500 uppercase tracking-wider font-bold">
                <span className="text-black">DANIEL S.</span> — MANCHESTER, UK • FAN EDITION
              </div>
            </div>

            <div style={{ '--stagger-idx': 2 }} className="stagger-item p-7 rounded-[17.6px] border border-[#e5e7eb] bg-white flex flex-col justify-between shadow-[0_2px_8px_rgba(0,0,0,0.02)] hover:shadow-[0_12px_28px_rgba(0,0,0,0.06)] hover:-translate-y-1 transition-all duration-300">
              <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
                <span className="text-2xl font-black font-mono text-black">5.0</span>
                <span className="text-[11px] font-mono uppercase font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">☑ VERIFIED</span>
              </div>
              <p className="py-6 text-sm md:text-[15px] text-neutral-700 leading-relaxed font-sans font-normal">
                "The Player Version of the Real Madrid 24/25 is completely 1:1 with genuine match shirts. Heat-pressed thermo-crest adhesion and featherweight textile are sublime."
              </p>
              <div className="pt-4 border-t border-neutral-100 text-[11px] font-mono text-neutral-500 uppercase tracking-wider font-bold">
                <span className="text-black">MARCUS K.</span> — LONDON, UK • PLAYER VERSION
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BEGIN: MinimalFooter */}
      <footer className="bg-[#111113] text-white pt-24 pb-16 border-t border-neutral-800 relative z-30" data-purpose="site-footer">
        <div className="max-w-[1720px] mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-12 pb-16 border-b border-neutral-800/80">
            <div className="lg:col-span-2 pr-6">
              <Link className="text-2xl font-black tracking-tightest uppercase text-white block mb-4" to="/">KITVERSE</Link>
              <p className="text-xs sm:text-sm text-neutral-400 font-sans font-normal leading-relaxed mb-8 max-w-sm">
                Curated football heritage, tournament icons, and player-grade garments engineered for pitch and street.
              </p>
              <div className="flex items-center gap-4 text-xs font-mono text-neutral-500">
                <span>EST. 2026</span>
                <span>•</span>
                <span>AUTHENTIC VINTAGE &amp; MODERN</span>
              </div>
            </div>

            <div className="lg:col-span-2 pr-6">
              <span className="font-mono text-xs uppercase tracking-widest text-neutral-400 block mb-4">
                JOIN THE ARCHIVE
              </span>
              <p className="text-xs text-neutral-400 font-sans leading-relaxed mb-4">
                Get first-look alerts for limited drops, secret matchday codes, and prototype restocks.
              </p>
              <div className="flex gap-2">
                <form onSubmit={(e) => { e.preventDefault(); showToast('Subscribed to drop dispatches'); }} className="flex items-center gap-2 w-full max-w-md">
                  <input
                    type="email"
                    required
                    placeholder="Enter email for private drops..."
                    className="w-full bg-[#1c1c1f] border border-neutral-700 px-4 py-3 rounded-full text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-white transition-colors"
                  />
                  <button className="px-6 py-3 bg-white text-black text-xs font-bold font-sans uppercase tracking-wider rounded-full hover:bg-neutral-200 transition-colors whitespace-nowrap shadow-sm cursor-pointer" type="submit">
                    JOIN
                  </button>
                </form>
              </div>
            </div>

            <div className="flex flex-col gap-3 font-mono text-xs">
              <span className="font-bold uppercase tracking-wider text-white text-[11px] mb-2">SHOP</span>
              <a className="text-neutral-400 hover:text-white transition-colors py-0.5" href="#featured-kits">New Arrivals</a>
              <a className="text-neutral-400 hover:text-white transition-colors py-0.5" href="#quality-grades">Player Version</a>
              <a className="text-neutral-400 hover:text-white transition-colors py-0.5" href="#quality-grades">Master Copy</a>
              <a className="text-neutral-400 hover:text-white transition-colors py-0.5" href="#quality-grades">Fan Edition</a>
              <a className="text-neutral-400 hover:text-white transition-colors py-0.5" href="#track-pants">Matchday Pants</a>
              <a className="text-neutral-400 hover:text-white transition-colors py-0.5" href="#match-shorts">Match Shorts</a>
            </div>

            <div className="flex flex-col gap-3 font-mono text-xs">
              <span className="font-bold uppercase tracking-wider text-white text-[11px] mb-2">CLUBS</span>
              <Link className="text-neutral-400 hover:text-white transition-colors py-0.5" to="/shop?q=Premier+League">Premier League</Link>
              <Link className="text-neutral-400 hover:text-white transition-colors py-0.5" to="/shop?q=La+Liga">La Liga</Link>
              <Link className="text-neutral-400 hover:text-white transition-colors py-0.5" to="/shop?q=Serie+A">Serie A</Link>
              <Link className="text-neutral-400 hover:text-white transition-colors py-0.5" to="/shop?q=Bundesliga">Bundesliga</Link>
              <Link className="text-neutral-400 hover:text-white transition-colors py-0.5" to="/shop?q=Ligue+1">Ligue 1</Link>
              <Link className="text-neutral-400 hover:text-white transition-colors py-0.5" to="/shop?q=National">National Teams</Link>
            </div>

            <div className="flex flex-col gap-3 font-mono text-xs">
              <span className="font-bold uppercase tracking-wider text-white text-[11px] mb-2">QUALITY</span>
              <a className="text-neutral-400 hover:text-white transition-colors py-0.5" href="#quality-grades">Fabric Spec</a>
              <a className="text-neutral-400 hover:text-white transition-colors py-0.5" href="#quality-grades">Thermo Badging</a>
              <a className="text-neutral-400 hover:text-white transition-colors py-0.5" href="#quality-grades">Embroidery Guide</a>
              <a className="text-neutral-400 hover:text-white transition-colors py-0.5" href="#quality-grades">Washing Care</a>
              <a className="text-neutral-400 hover:text-white transition-colors py-0.5" href="#quality-grades">Aeroready 26 Tech</a>
            </div>

            <div className="flex flex-col gap-3 font-mono text-xs">
              <span className="font-bold uppercase tracking-wider text-white text-[11px] mb-2">HELP</span>
              <Link className="text-neutral-400 hover:text-white transition-colors py-0.5" to="/shop">Size Guide</Link>
              <Link className="text-neutral-400 hover:text-white transition-colors py-0.5" to="/profile">Track Dispatch</Link>
              <Link className="text-neutral-400 hover:text-white transition-colors py-0.5" to="/profile">Returns &amp; Swaps</Link>
              <Link className="text-neutral-400 hover:text-white transition-colors py-0.5" to="/profile">Concierge Service</Link>
              <Link className="text-neutral-400 hover:text-white transition-colors py-0.5" to="/shop">Authenticity FAQ</Link>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs font-mono text-neutral-400">
            <p>© 2026 KITVERSE. ALL RIGHTS RESERVED. THE HOME OF FOOTBALL.</p>
            <div className="flex gap-8 mt-4 sm:mt-0 uppercase tracking-wider text-xs">
              <a className="hover:text-white transition-colors" href="#">PRIVACY</a>
              <a className="hover:text-white transition-colors" href="#">TERMS</a>
              <a className="hover:text-white transition-colors" href="#">DISPATCH</a>
              <a className="hover:text-white transition-colors" href="#">INDEX</a>
            </div>
          </div>
        </div>
      </footer>
      {/* END: MinimalFooter */}

      {/* QUICK PRODUCT DETAIL MODAL */}
      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          cart={cart}
          onClose={() => setSelectedProduct(null)}
          onAdd={(prod, size) => handleQuickAdd(prod, size)}
        />
      )}

      {/* CART DRAWER */}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />

    </div>
  );
}
