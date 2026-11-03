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
    image: '/images/categories/4k/match-shorts.jpg',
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
    image: '/images/categories/4k/track-pants.jpg',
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
    image: '/images/categories/combo.png',
    link: '/shop?quality=First%20copy%20%2B%20shorts',
  },
  {
    id: 'fan-version',
    name: 'FAN VERSION',
    subtitle: 'Relaxed Streetwear Drape',
    tag: 'TERRACE DRAPE',
    stat: 'DAILY WEAR FIT',
    desc: 'Roomier lifestyle cut with woven heritage badges, built for all-day comfort and casual terrace wear.',
    image: '/images/gear/arsenal-away-white.jpg',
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
];

export default function Storefront() {
  const { cart, setCart } = useBag();
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  // Teams for Choose by Team (Rows displayed progressively: 2 -> 4 -> 6)
  const [visibleTeamRows, setVisibleTeamRows] = useState(2);
  const totalTeamRows = 6;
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
    if (visibleTeamRows >= totalTeamRows) {
      setVisibleTeamRows(2);
      const el = document.getElementById('choose-by-team');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else {
      // Step forward by 2 rows (+12 clubs)
      setVisibleTeamRows((prev) => Math.min(totalTeamRows, prev + 2));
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

  const renderProductCard = (item, idx, isDarkParam = false) => {
    const isDarkSection = isDarkParam === true;
    const isWishlisted = wishlist.includes(item.slug);

    return (
      <article
        key={item.slug}
        onClick={() => setSelectedProduct(item)}
        style={{ '--stagger-idx': idx }}
        className={`stagger-item group border ${
          isDarkSection
            ? 'border-[#444444] bg-[#1d1d1d] text-white hover:border-white'
            : 'border-[#1d1d1d] bg-white text-[#1d1d1d] hover:border-black'
        } rounded-none p-4 flex flex-col justify-between cursor-pointer shadow-none transition-all duration-200 relative select-none`}
      >
        {/* 1:1 Aspect Ratio Image Vitrine (Pure, High Quality Product Photography) */}
        <div className={`aspect-square w-full ${
          isDarkSection ? 'bg-[#252525]' : 'bg-[#f0f0f0]'
        } rounded-none flex items-center justify-center p-3 overflow-hidden mb-3 relative`}>
          
              {/* Subtle Wishlist Heart */}
              <button
                type="button"
                onClick={(e) => handleToggleWishlist(item, e)}
                aria-label="Wishlist"
                className={`absolute top-2.5 right-2.5 w-7 h-7 rounded-none flex items-center justify-center z-10 cursor-pointer transition-colors ${
                  isWishlisted
                    ? 'text-[#ff3314]'
                    : isDarkSection
                    ? 'text-[#949494] hover:text-[#0099ff]'
                    : 'text-[#5f5f5f] hover:text-[#0099ff]'
                }`}
              >
            <svg
              className="w-4 h-4"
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

          {/* Product Image */}
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-contain filter drop-shadow-sm group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              e.currentTarget.nextSibling.style.display = 'flex';
            }}
          />

          {/* Fallback Monogram */}
          <div className="hidden text-center p-4 w-full h-full items-center justify-center flex-col">
            <div className="w-14 h-14 mx-auto mb-2 border border-[#d0d0d0] rounded-none flex items-center justify-center bg-white shadow-none font-bold text-lg font-mono text-[#1d1d1d]">
              {item.monogram}
            </div>
            <span className="text-[11px] font-mono tracking-widest text-[#5f5f5f] uppercase">{item.tagline}</span>
          </div>
        </div>

        {/* Product Info: Name & Subtitle/Meta */}
        <div className="flex flex-col gap-1 mb-3">
          <h3 className={`text-[15px] sm:text-[16px] font-semibold tracking-tight uppercase truncate ${
            isDarkSection ? 'text-white' : 'text-[#1d1d1d]'
          }`}>
            {item.name}
          </h3>
          <p className={`text-[12px] truncate ${
            isDarkSection ? 'text-[#949494]' : 'text-[#5f5f5f]'
          }`}>
            {item.subtitle ? item.subtitle.split('//')[0].trim() : ''} · {item.quality || 'Authentic'}
          </p>
        </div>

        {/* Bottom Row: Price & Add to bag */}
        <div className={`flex items-center justify-between mt-auto pt-3 border-t ${
          isDarkSection ? 'border-[#333333]' : 'border-[#f0f0f0]'
        }`}>
          <span className={`text-[15px] sm:text-[16px] font-semibold ${
            isDarkSection ? 'text-white' : 'text-[#1d1d1d]'
          }`}>
            {item.priceDisplay}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleQuickAdd(item, 'M', e);
            }}
            className={`text-[13px] sm:text-[14px] font-semibold underline underline-offset-4 cursor-pointer hover:text-[#0099ff] transition-colors ${
              isDarkSection ? 'text-white' : 'text-[#111111]'
            }`}
          >
            Add to bag
          </button>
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

      {/* TOP ANNOUNCEMENT TICKER (Under Armour Promo Ribbon) */}
      <div className="bg-[#1d1d1d] text-white py-2 overflow-hidden border-b border-black text-[11px] font-mono tracking-widest uppercase select-none relative z-50">
        <div className="flex w-max animate-marquee whitespace-nowrap">
          <div className="flex items-center gap-8 px-4 font-semibold">
            <span>✦ LIMITED FEATURES AVAILABLE</span>
            <span>✦ GLOBAL EXPRESS SHIPPING</span>
            <span>✦ 01 COLLECTION NOW LIVE</span>
            <span>✦ CURATED ARCHIVAL FOOTBALL SUBCULTURE</span>
            <span>✦ LIMITED FEATURES AVAILABLE</span>
            <span>✦ GLOBAL EXPRESS SHIPPING</span>
            <span>✦ 01 COLLECTION NOW LIVE</span>
            <span>✦ CURATED ARCHIVAL FOOTBALL SUBCULTURE</span>
          </div>
          <div className="flex items-center gap-8 px-4 font-semibold" aria-hidden="true">
            <span>✦ LIMITED FEATURES AVAILABLE</span>
            <span>✦ GLOBAL EXPRESS SHIPPING</span>
            <span>✦ 01 COLLECTION NOW LIVE</span>
            <span>✦ CURATED ARCHIVAL FOOTBALL SUBCULTURE</span>
            <span>✦ LIMITED FEATURES AVAILABLE</span>
            <span>✦ GLOBAL EXPRESS SHIPPING</span>
            <span>✦ 01 COLLECTION NOW LIVE</span>
            <span>✦ CURATED ARCHIVAL FOOTBALL SUBCULTURE</span>
          </div>
        </div>
      </div>

      {/* BEGIN: MainHeader */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#d0d0d0] transition-all !p-0 !m-0 h-20 flex items-center">
        <div className="max-w-[1720px] w-full mx-auto px-6 md:px-12 flex items-center justify-between">
          
          {/* Logo & Edition Pill */}
          <div className="flex items-center gap-4">
            <Link className="flex items-center gap-2.5 group" to="/">
              <div className="w-7 h-7 bg-[#1d1d1d] text-white flex items-center justify-center font-mono font-bold text-sm rounded-none">
                K
              </div>
              <span className="font-['Barlow_Condensed',sans-serif] font-bold tracking-tight text-2xl uppercase text-[#1d1d1d]">
                KITVERSE
              </span>
            </Link>
            <span className="hidden sm:inline-block font-mono text-[10px] tracking-widest text-[#5f5f5f] uppercase px-2 py-0.5 border border-[#d0d0d0] rounded-none">
              EDITION // 26
            </span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6 lg:gap-8 text-[13px] font-semibold tracking-wider uppercase text-[#1d1d1d] font-sans">
            <Link className="hover:text-[#5f5f5f] transition-colors py-1" to="/shop">SHOP ALL</Link>
            <a className="hover:text-[#5f5f5f] transition-colors py-1" href="#featured-kits">FEATURED</a>
            <a className="hover:text-[#5f5f5f] transition-colors py-1" href="#shop-by-category">CATEGORIES</a>
            <a className="hover:text-[#5f5f5f] transition-colors py-1" href="#choose-by-team">CLUBS</a>
            <a className="hover:text-[#5f5f5f] transition-colors py-1" href="#quality-grades">QUALITY</a>
            <a className="hover:text-[#5f5f5f] transition-colors py-1" href="#reviews">REVIEWS</a>
          </nav>

          {/* Action Utilities */}
          <div className="flex items-center gap-3 sm:gap-4 font-sans text-xs">
            <button
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search"
              className="p-2 text-[#1d1d1d] hover:text-[#5f5f5f] transition-colors cursor-pointer"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>

            <Link
              to="/profile"
              aria-label="User Profile"
              className="p-2 text-[#1d1d1d] hover:text-[#5f5f5f] transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </Link>

            <button
              onClick={() => setIsCartOpen(true)}
              className="h-[44px] px-4 sm:px-5 rounded-none bg-[#111111] hover:bg-[#ff3314] text-white font-semibold text-xs tracking-wider uppercase transition-all shadow-none flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <span>CART</span>
              <span className="w-5 h-5 rounded-none bg-[#0099ff] text-white font-bold text-[11px] flex items-center justify-center">
                {cartCount}
              </span>
            </button>

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 text-[#1d1d1d] cursor-pointer"
              aria-label="Toggle menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
          <div className="md:hidden border-t border-[#d0d0d0] bg-white px-6 py-4 flex flex-col gap-3 font-sans shadow-none">
            <Link onClick={() => setIsMobileMenuOpen(false)} className="py-2 text-sm font-semibold uppercase tracking-wider text-[#1d1d1d] border-b border-[#f0f0f0]" to="/shop">SHOP ALL</Link>
            <a onClick={() => setIsMobileMenuOpen(false)} className="py-2 text-sm font-semibold uppercase tracking-wider text-[#1d1d1d] border-b border-[#f0f0f0]" href="#featured-kits">FEATURED</a>
            <a onClick={() => setIsMobileMenuOpen(false)} className="py-2 text-sm font-semibold uppercase tracking-wider text-[#1d1d1d] border-b border-[#f0f0f0]" href="#shop-by-category">CATEGORIES</a>
            <a onClick={() => setIsMobileMenuOpen(false)} className="py-2 text-sm font-semibold uppercase tracking-wider text-[#1d1d1d] border-b border-[#f0f0f0]" href="#choose-by-team">CLUBS</a>
            <a onClick={() => setIsMobileMenuOpen(false)} className="py-2 text-sm font-semibold uppercase tracking-wider text-[#1d1d1d] border-b border-[#f0f0f0]" href="#quality-grades">QUALITY</a>
            <a onClick={() => setIsMobileMenuOpen(false)} className="py-2 text-sm font-semibold uppercase tracking-wider text-[#1d1d1d] border-b border-[#f0f0f0]" href="#reviews">REVIEWS</a>
            <Link onClick={() => setIsMobileMenuOpen(false)} className="py-2 text-sm font-semibold uppercase tracking-wider text-[#1d1d1d] flex items-center justify-between" to="/profile">
              <span>MY ACCOUNT / PROFILE</span>
              <span className="text-xs text-[#5f5f5f]">→</span>
            </Link>
          </div>
        )}
      </header>

      {/* BEGIN: ScrollZoomHero Section (Sky Blue #0099FF, Cloudy White #FDFDFE Text, Amber Red #FF3314 Accents) */}
      <section ref={heroContainerRef} className="relative w-full h-[125vh] sm:h-[150vh] lg:h-[175vh] bg-[#0099ff] border-b border-[#0080d6]" data-purpose="hero-editorial">
        <div className="sticky top-[80px] h-[calc(100vh-114px)] w-full overflow-hidden relative bg-[#0099ff] select-none">
          
          {/* Editorial Top Subhead Row */}
          <motion.div
            style={{ opacity: metaOpacity, y: metaYTop }}
            className="absolute top-0 inset-x-0 z-30 pt-2 sm:pt-3.5 pb-2 bg-gradient-to-b from-[#0099ff] via-[#0099ff]/90 to-transparent pointer-events-auto"
          >
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1], delay: 0.08 }}
              className="max-w-[1720px] w-full mx-auto px-6 md:px-12 flex items-center justify-between border-b border-white/20 pb-2 mb-1 font-mono text-xs uppercase tracking-wider text-white"
            >
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-[#ff3314] shadow-[0_0_8px_#ff3314] animate-pulse"></span>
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

          {/* Center Stage: Background Model Subject Zoom + KITVERSE.IN Text (Cloudy White #FDFDFE) */}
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
                  className="h-full max-h-[67vh] sm:max-h-[70vh] lg:max-h-[73vh] w-auto max-w-full object-contain mx-auto filter drop-shadow-[0_28px_50px_rgba(0,0,0,0.35)] transition-all block align-bottom"
                  style={{ imageRendering: '-webkit-optimize-contrast' }}
                  src="/images/stitch/hero_model_cutout_hd.png"
                  onError={(e) => {
                    e.currentTarget.src = 'https://lh3.googleusercontent.com/aida-public/AB6AXuD0_DB9IGxjYjJiixaWleJWp66Jr2dUd6l2Ge-_UtRWBnV7ayITG6NTV3rSbczv2dlUce5DImsOO-DV12Dj0Ynj7q-Ven1nO6MFc416LCppOeg0yTsHZ6uM39ItZibD7aVvmgnAWC9oA_T6Ino0LoQNrzpqn9XVe7jd44ktYMLJ_721mhFGTTBYsFyy_07D2pn4esyKQT_WWLM3anVPTjs2_YT1CHN-ZIZL52vWr2mci7FoQ7tnpW5PCA=s2560';
                  }}
                />
              </motion.div>
            </motion.div>

            {/* Layer 1 (Back Display Text): KITVERSE.IN in Cloudy White #FDFDFE elevating smoothly */}
            <motion.div
              className="absolute inset-x-0 top-[47%] -translate-y-1/2 flex items-center justify-center pointer-events-none select-none z-0 w-full px-1 will-change-transform"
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
                <h1 className="giant-hero-title text-[#fdfdfe] text-center font-black leading-none select-none uppercase w-full whitespace-nowrap" style={{ textShadow: '0 16px 40px rgba(0, 0, 0, 0.25)' }}>
                  {heroTitleText}
                </h1>
              </motion.div>
            </motion.div>

            {/* Layer 3 (Front Stroked Outline Text): Registered over models in Cloudy White */}
            <motion.div
              className="absolute inset-x-0 top-[47%] -translate-y-1/2 flex items-center justify-center pointer-events-none select-none z-20 w-full px-1 will-change-transform"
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
            className="absolute bottom-2 sm:bottom-3 inset-x-0 z-30 px-6 md:px-12 pointer-events-auto"
          >
            <div className="max-w-[1720px] mx-auto flex items-end justify-between border-t border-white/20 pt-2 sm:pt-2.5">
              {/* Bottom-left: a bold "NEW DROP" label with Amber Red badge above large date in Cloudy White */}
              <div className="flex flex-col">
                <span className="text-[11px] font-mono uppercase tracking-widest text-[#fdfdfe] font-bold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-none bg-[#ff3314]"></span>
                  <span className="bg-[#ff3314] text-white px-2 py-0.5 text-[10px] tracking-wider font-bold">NEW DROP</span>
                </span>
                <div className="font-['Barlow_Condensed',sans-serif] text-2xl sm:text-4xl lg:text-5xl font-extrabold uppercase tracking-tight text-[#fdfdfe] leading-none mt-1">
                  01/02.07 <span className="font-normal text-xl sm:text-3xl text-white/80">2026</span>
                </div>
              </div>

              {/* Bottom-right: Amber Red action button with Cloudy White text */}
              <a
                className="h-[44px] px-7 rounded-none bg-[#ff3314] text-white border border-[#ff3314] hover:bg-[#111111] hover:border-[#111111] transition-all inline-flex items-center gap-2.5 text-xs sm:text-[14px] font-semibold uppercase tracking-wider shadow-[0_4px_16px_rgba(255,51,20,0.4)] cursor-pointer active:scale-95"
                href="#featured-kits"
              >
                <span>Shop Collection</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M14 5l7 7m0 0l-7 7m7-7H3" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5"></path>
                </svg>
              </a>
            </div>
          </motion.div>

        </div>
      </section>
      {/* END: ScrollZoomHero Section */}

      {/* BEGIN: CuratedCollectionSection (FEATURED KITS) */}
      <section className="relative z-20 py-10 sm:py-16 lg:py-20 bg-[#f7f7f7] text-[#1d1d1d] shadow-none section-reveal" id="featured-kits">
        <div className="max-w-[1720px] mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <h2 className="text-3xl md:text-4xl font-['Barlow_Condensed',sans-serif] font-bold tracking-tight uppercase text-[#1d1d1d] leading-none">
                Featured kits
              </h2>
              <p className="text-[#5f5f5f] text-sm sm:text-base mt-2 max-w-lg font-sans">
                Our most-wanted shirts, chosen for construction, fit and finish.
              </p>
            </div>
            <Link to="/shop" className="text-[#1d1d1d] font-semibold text-sm underline underline-offset-4 tracking-wide hover:text-[#5f5f5f] transition-colors whitespace-nowrap">
              Shop all kits
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {FEATURED_KITS.map(renderProductCard)}
          </div>
        </div>
      </section>

      {/* BEGIN: ShopByCategorySection (UNDER ARMOUR EXPANDING BLADES) */}
      <section className="py-10 sm:py-16 lg:py-20 bg-white text-[#1d1d1d] section-reveal relative z-20" id="shop-by-category" data-purpose="shop-by-category">
        <div className="max-w-[1720px] mx-auto px-6 md:px-12">
          {/* Header Row */}
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="w-1.5 h-1.5 bg-[#0099ff]"></span>
                <span className="text-xs font-mono uppercase tracking-widest text-[#0099ff] font-semibold">
                  ARCHIVE VITRINE // 08 CATEGORIES
                </span>
              </div>
              <h2 className="text-3xl md:text-5xl font-['Barlow_Condensed',sans-serif] font-bold tracking-tight uppercase text-[#111111] leading-none">
                Shop by category
              </h2>
              <p className="text-[#5f5f5f] text-sm sm:text-base mt-2 max-w-lg font-sans">
                Archival vitrine of 8 distinct match-grade silhouettes and tournament garments.
              </p>
            </div>
            
            <div className="flex items-center gap-4">
              {/* Active Blade Counter Pill */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 border border-[#111111] bg-[#fdfdfe] text-xs font-mono tracking-wider text-[#111111] uppercase rounded-none">
                <span className="w-1.5 h-1.5 bg-[#ff3314]"></span>
                <span className="text-[#5f5f5f]">ACTIVE:</span>
                <span className="font-bold text-[#111111]">0{activeBlade + 1} / 08</span>
              </div>

              <Link
                to="/shop"
                className="text-[#0099ff] hover:text-[#0080d6] font-semibold text-sm underline underline-offset-4 tracking-wide transition-colors whitespace-nowrap"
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
                  className={`relative overflow-hidden cursor-pointer transition-[flex] duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] border rounded-none ${
                    isActive
                      ? 'flex-[6] border-black bg-[#1d1d1d] shadow-none'
                      : 'flex-[1] border-[#1d1d1d] bg-[#f7f7f7] hover:border-black'
                  }`}
                >
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ${
                      isActive ? 'scale-105 filter grayscale-0 brightness-100' : 'scale-100 filter grayscale brightness-[0.45] hover:brightness-[0.6]'
                    }`}
                  />
                  <div
                    className={`absolute inset-0 transition-opacity duration-500 ${
                      isActive
                        ? 'bg-gradient-to-t from-black via-black/50 to-transparent opacity-95'
                        : 'bg-black/50 hover:bg-black/35'
                    }`}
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
                          className="inline-flex items-center gap-2.5 h-[44px] px-6 bg-white text-[#1d1d1d] hover:bg-[#1d1d1d] hover:text-white border border-white font-sans text-xs font-bold tracking-wider uppercase rounded-none transition-all duration-200"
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
                  className={`relative rounded-none overflow-hidden cursor-pointer transition-all duration-500 border border-[#1d1d1d] ${
                    isActive ? 'h-[360px] bg-[#1d1d1d]' : 'h-[64px] bg-white'
                  }`}
                >
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ${
                      isActive ? 'filter grayscale-0 brightness-100' : 'filter grayscale brightness-[0.4]'
                    }`}
                  />
                  <div
                    className={`absolute inset-0 ${
                      isActive
                        ? 'bg-gradient-to-t from-black via-black/50 to-transparent'
                        : 'bg-black/60'
                    }`}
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
                            className="inline-flex items-center justify-center gap-2 w-full h-[44px] bg-white text-[#1d1d1d] hover:bg-[#1d1d1d] hover:text-white border border-white font-sans text-xs font-bold tracking-wider uppercase rounded-none active:scale-95 transition-all"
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

      {/* BEGIN: PrototypeSection (26/27 NEW SEASON KITS) */}
      <section className="py-10 sm:py-16 lg:py-20 bg-[#f7f7f7] text-[#1d1d1d] section-reveal" id="new-season-prototypes">
        <div className="max-w-[1720px] mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <h2 className="text-3xl md:text-4xl font-['Barlow_Condensed',sans-serif] font-bold tracking-tight uppercase text-[#1d1d1d] leading-none">
                26/27 new season kits
              </h2>
              <p className="text-[#5f5f5f] text-sm sm:text-base mt-2 max-w-lg font-sans">
                Released in limited quantities. Once a size sells out, it's gone.
              </p>
            </div>
            <Link to="/shop" className="text-[#1d1d1d] font-semibold text-sm underline underline-offset-4 tracking-wide hover:text-[#5f5f5f] transition-colors whitespace-nowrap">
              View all new kits
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {PROTOTYPE_KITS.map(renderProductCard)}
          </div>
        </div>
      </section>

      {/* BEGIN: ChooseByTeamSection (CHOOSE BY TEAM) */}
      <section className="py-10 sm:py-16 lg:py-20 bg-white text-[#1d1d1d] section-reveal" id="choose-by-team">
        <div className="max-w-[1720px] mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4 text-left">
            <div>
              <h2 className="text-3xl md:text-4xl font-['Barlow_Condensed',sans-serif] font-bold tracking-tight uppercase text-[#1d1d1d] leading-none">
                Choose your team
              </h2>
              <p className="text-[#5f5f5f] text-sm sm:text-base mt-2 max-w-lg font-sans">
                Domestic and European clubs, with new kits added each season.
              </p>
            </div>
            <Link to="/shop" className="text-[#1d1d1d] font-semibold text-sm underline underline-offset-4 tracking-wide hover:text-[#5f5f5f] transition-colors whitespace-nowrap">
              View all teams
            </Link>
          </div>
          
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-6 gap-2 sm:gap-3.5 md:gap-4">
            {visibleTeams.map((team) => (
              <button
                key={team.name}
                type="button"
                onClick={() => navigate(`/shop?q=${encodeURIComponent(team.name)}`)}
                className="group p-2.5 sm:p-4 rounded-none bg-white border border-[#1d1d1d] hover:bg-[#f7f7f7] transition-all flex flex-col items-center justify-between text-left cursor-pointer shadow-none active:scale-95"
              >
                <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-[#f7f7f7] border border-[#d0d0d0] flex items-center justify-center mb-1.5 sm:mb-2.5 group-hover:scale-105 transition-transform">
                  <img
                    src={team.image || team.crest}
                    alt={team.name}
                    className="w-7 h-7 sm:w-9 sm:h-9 object-contain"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      if (e.currentTarget.nextSibling) {
                        e.currentTarget.nextSibling.style.display = 'flex';
                      }
                    }}
                  />
                  <div className="hidden w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-white text-black font-black font-mono text-[10px] sm:text-xs items-center justify-center shadow-sm">
                    {team.code}
                  </div>
                </div>
                <span className="text-xs sm:text-sm font-['Barlow_Condensed',sans-serif] font-bold uppercase tracking-tight sm:tracking-wider text-[#1d1d1d] text-center leading-tight truncate w-full">{team.name}</span>
                <span className="text-[9px] sm:text-[11px] font-mono text-[#5f5f5f] uppercase text-center mt-0.5 truncate w-full">{team.league}</span>
              </button>
            ))}
          </div>

          {/* Progressive Expansion: Next 2 rows at a time */}
          <div className="mt-8 sm:mt-12 flex justify-center">
            <button
              type="button"
              onClick={handleToggleTeams}
              className="inline-flex items-center gap-2.5 px-6 sm:px-8 h-[44px] rounded-none bg-[#1d1d1d] text-white hover:bg-black text-xs sm:text-[13px] font-semibold uppercase tracking-wider transition-colors shadow-none cursor-pointer group active:scale-95"
              aria-label={visibleTeamRows >= totalTeamRows ? 'Show fewer teams' : 'View more teams'}
            >
              <span>{visibleTeamRows >= totalTeamRows ? 'SHOW LESS' : 'VIEW MORE'}</span>
              <svg
                className={`w-3.5 h-3.5 transition-transform duration-300 ${visibleTeamRows >= totalTeamRows ? 'rotate-180' : 'group-hover:translate-y-0.5'}`}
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
      <section className="py-10 sm:py-16 lg:py-20 bg-[#1d1d1d] text-white section-reveal" id="match-shorts">
        <div className="max-w-[1720px] mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <h2 className="text-3xl md:text-4xl font-['Barlow_Condensed',sans-serif] font-bold tracking-tight uppercase text-white leading-none">
                Match shorts
              </h2>
              <p className="text-[#949494] text-sm sm:text-base mt-2 max-w-lg font-sans">
                Complete the kit with shorts from the same club and season. Built to match-day specification.
              </p>
            </div>
            <Link to="/shop?q=shorts" className="text-white font-semibold text-sm underline underline-offset-4 tracking-wide hover:text-[#949494] transition-colors whitespace-nowrap">
              Shop all shorts
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {SHORTS.map((item, idx) => renderProductCard(item, idx, true))}
          </div>
        </div>
      </section>

      {/* BEGIN: TrackPantsSection (TRACK PANTS) */}
      <section className="py-10 sm:py-16 lg:py-20 bg-[#f7f7f7] text-[#1d1d1d] section-reveal" id="track-pants">
        <div className="max-w-[1720px] mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-[#5f5f5f]">05 // TRAVEL &amp; RUNNERS</span>
              <h2 className="text-3xl md:text-5xl font-['Barlow_Condensed',sans-serif] font-bold tracking-tight uppercase text-[#1d1d1d] mt-1 font-sans">TRACK PANTS</h2>
            </div>
            <div>
              <span className="inline-block text-[11px] font-mono font-semibold uppercase tracking-widest px-4 py-2 border border-[#1d1d1d] bg-white text-[#1d1d1d] rounded-none shadow-none mt-3 md:mt-0">WOVEN ARCHIVE APPAREL</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {TRACK_PANTS.map(renderProductCard)}
          </div>
        </div>
      </section>

      {/* BEGIN: QualityGradesSection (ENGINEERING SPECS) */}
      <section className="py-10 sm:py-16 lg:py-20 bg-white text-[#1d1d1d] section-reveal" id="quality-grades">
        <div className="max-w-[1720px] mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="w-1.5 h-1.5 bg-[#1d1d1d]"></span>
                <span className="text-xs font-mono uppercase tracking-widest text-[#5f5f5f]">
                  MANUFACTURING SPEC // 03 TIERS
                </span>
              </div>
              <h2 className="text-3xl md:text-4xl font-['Barlow_Condensed',sans-serif] font-bold tracking-tight uppercase text-[#1d1d1d] leading-none">
                Choose your quality grade
              </h2>
              <p className="text-[#5f5f5f] text-sm sm:text-base mt-2 max-w-lg font-sans">
                Every grade is checked before it ships. Pick the one that fits how you wear it.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Grade 01 - Fan Version (White Card) */}
            <div style={{ '--stagger-idx': 0 }} className="stagger-item p-7 rounded-none bg-white text-[#1d1d1d] border border-[#1d1d1d] shadow-none flex flex-col justify-between hover:border-black transition-colors">
              <div>
                <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#5f5f5f] block mb-1">
                  For fans
                </span>
                <h3 className="text-3xl font-['Barlow_Condensed',sans-serif] font-bold tracking-tight uppercase text-[#1d1d1d] leading-none mb-4">
                  Original
                </h3>
                <ul className="space-y-3 text-sm text-[#5f5f5f] font-sans my-4 leading-relaxed">
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#5f5f5f] font-mono">—</span>
                    <span>Embroidered club crest &amp; manufacturer badge</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#5f5f5f] font-mono">—</span>
                    <span>Club-standard breathable polyester fabric</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#5f5f5f] font-mono">—</span>
                    <span>Standard relaxed regular fit for everyday &amp; terrace wear</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#5f5f5f] font-mono">—</span>
                    <span>Durable construction optimized for frequent machine wash</span>
                  </li>
                </ul>
              </div>
              <div className="pt-4 mt-auto">
                <button
                  onClick={() => navigate('/shop?quality=fan')}
                  className="h-[44px] w-full rounded-none bg-white text-[#1d1d1d] hover:bg-[#1d1d1d] hover:text-white border border-[#1d1d1d] font-semibold text-xs uppercase tracking-wider transition-colors font-sans cursor-pointer"
                >
                  Choose original
                </button>
              </div>
            </div>

            {/* Grade 02 - Athletic / Player Version (NEAR-BLACK WITH AMBER RED BADGE & SKY BLUE CTA) */}
            <div style={{ '--stagger-idx': 1 }} className="stagger-item p-7 rounded-none bg-[#111111] text-white border border-[#111111] shadow-none flex flex-col justify-between relative">
              <div className="absolute -top-3 left-6 bg-[#ff3314] text-white font-mono text-[10px] font-bold uppercase tracking-widest px-3 py-0.5 rounded-none border border-[#ff3314] shadow-sm">
                Most chosen
              </div>
              <div>
                <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#0099ff] block mb-1">
                  Pro Match Issue
                </span>
                <h3 className="text-3xl font-['Barlow_Condensed',sans-serif] font-bold tracking-tight uppercase text-white leading-none mb-4">
                  Athletic
                </h3>
                <ul className="space-y-3 text-sm text-[#d0d0d0] font-sans my-4 leading-relaxed">
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#0099ff] font-mono">—</span>
                    <span>Heat-applied bonded crest &amp; sponsor logos (exact match spec)</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#0099ff] font-mono">—</span>
                    <span>Laser-cut ventilation and ultra-lightweight matchday fabric</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#0099ff] font-mono">—</span>
                    <span>Athletic aerodynamic slim cut (same cut as worn by pro athletes)</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#0099ff] font-mono">—</span>
                    <span>Built for high-intensity match-day play &amp; tournament action</span>
                  </li>
                </ul>
              </div>
              <div className="pt-4 mt-auto">
                <button
                  onClick={() => navigate('/shop?quality=player')}
                  className="h-[44px] w-full rounded-none bg-[#0099ff] text-white hover:bg-[#0080d6] border border-[#0099ff] font-semibold text-xs uppercase tracking-wider transition-colors font-sans cursor-pointer active:scale-95"
                >
                  Choose athletic
                </button>
              </div>
            </div>

            {/* Grade 03 - Master Version (White Card) */}
            <div style={{ '--stagger-idx': 2 }} className="stagger-item p-7 rounded-none bg-white text-[#1d1d1d] border border-[#1d1d1d] shadow-none flex flex-col justify-between hover:border-black transition-colors">
              <div>
                <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#5f5f5f] block mb-1">
                  For collectors
                </span>
                <h3 className="text-3xl font-['Barlow_Condensed',sans-serif] font-bold tracking-tight uppercase text-[#1d1d1d] leading-none mb-4">
                  Showroom
                </h3>
                <ul className="space-y-3 text-sm text-[#5f5f5f] font-sans my-4 leading-relaxed">
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#5f5f5f] font-mono">—</span>
                    <span>1:1 Stadium showroom recreation with sharpest stitch density</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#5f5f5f] font-mono">—</span>
                    <span>Heavyweight premium textile with authentic woven club patches</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#5f5f5f] font-mono">—</span>
                    <span>Limited single production run with archival packaging</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#5f5f5f] font-mono">—</span>
                    <span>Flawless collector-grade finish, swing tags, and garment bag</span>
                  </li>
                </ul>
              </div>
              <div className="pt-4 mt-auto">
                <button
                  onClick={() => navigate('/shop?quality=master')}
                  className="h-[44px] w-full rounded-none bg-white text-[#1d1d1d] hover:bg-[#1d1d1d] hover:text-white border border-[#1d1d1d] font-semibold text-xs uppercase tracking-wider transition-colors font-sans cursor-pointer"
                >
                  Choose showroom
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BEGIN: CommunityReviewsSection (COMMUNITY DISPATCH & REVIEWS) */}
      <section className="py-10 sm:py-16 lg:py-20 bg-[#f7f7f7] text-[#1d1d1d] section-reveal" id="reviews">
        <div className="max-w-[1720px] mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="w-1.5 h-1.5 bg-[#1d1d1d]"></span>
                <span className="text-xs font-mono uppercase tracking-widest text-[#5f5f5f]">
                  VERIFIED DISPATCHES // 5.0 RATING
                </span>
              </div>
              <h2 className="text-3xl md:text-4xl font-['Barlow_Condensed',sans-serif] font-bold tracking-tight uppercase text-[#1d1d1d] leading-none">
                What fans say
              </h2>
              <p className="text-[#5f5f5f] text-sm sm:text-base mt-2 max-w-lg font-sans">
                Verified collector dispatches across Europe and India.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Review 1 */}
            <article style={{ '--stagger-idx': 0 }} className="stagger-item p-7 rounded-none bg-white text-[#1d1d1d] border border-[#1d1d1d] shadow-none flex flex-col justify-between">
              <span className="font-['Barlow_Condensed',sans-serif] font-bold text-4xl text-[#1d1d1d] leading-none mb-3">5.0</span>
              <blockquote className="my-2 text-[15px] leading-relaxed text-[#1d1d1d] font-sans">
                "The fit is exactly right and the crest is crisp. Worth every rupee."
              </blockquote>
              <p className="mt-auto pt-4 text-xs text-[#5f5f5f] font-sans">
                Tomas R. · Madrid, ES · Verified buyer
              </p>
            </article>

            {/* Review 2 */}
            <article style={{ '--stagger-idx': 1 }} className="stagger-item p-7 rounded-none bg-white text-[#1d1d1d] border border-[#1d1d1d] shadow-none flex flex-col justify-between">
              <span className="font-['Barlow_Condensed',sans-serif] font-bold text-4xl text-[#1d1d1d] leading-none mb-3">5.0</span>
              <blockquote className="my-2 text-[15px] leading-relaxed text-[#1d1d1d] font-sans">
                "Fabric feels light on match day. Delivery was fast and packaging was careful."
              </blockquote>
              <p className="mt-auto pt-4 text-xs text-[#5f5f5f] font-sans">
                Amrit S. · Kochi, IN · Verified buyer
              </p>
            </article>

            {/* Review 3 */}
            <article style={{ '--stagger-idx': 2 }} className="stagger-item p-7 rounded-none bg-white text-[#1d1d1d] border border-[#1d1d1d] shadow-none flex flex-col justify-between">
              <span className="font-['Barlow_Condensed',sans-serif] font-bold text-4xl text-[#1d1d1d] leading-none mb-3">5.0</span>
              <blockquote className="my-2 text-[15px] leading-relaxed text-[#1d1d1d] font-sans">
                "The showroom grade looks identical to the one on the pitch. Very impressed."
              </blockquote>
              <p className="mt-auto pt-4 text-xs text-[#5f5f5f] font-sans">
                Marcus N. · London, UK · Verified buyer
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* BEGIN: MinimalFooter */}
      <footer className="bg-white text-[#5f5f5f] pt-16 pb-12 border-t border-[#d0d0d0] relative z-30" data-purpose="site-footer">
        <div className="max-w-[1720px] mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-12 pb-16 border-b border-[#d0d0d0]">
            <div className="lg:col-span-2 pr-6">
              <Link className="text-2xl font-['Barlow_Condensed',sans-serif] font-bold tracking-tight uppercase text-[#1d1d1d] block mb-4" to="/">KITVERSE</Link>
              <p className="text-xs sm:text-sm text-[#5f5f5f] font-sans font-normal leading-relaxed mb-6 max-w-sm">
                Authentic and fan-grade football kits, released in limited drops from the clubs you follow.
              </p>
              <div className="flex items-center gap-4 text-xs font-mono text-[#5f5f5f]">
                <span>EST. 2026</span>
                <span>•</span>
                <span>AUTHENTIC VINTAGE &amp; MODERN</span>
              </div>
            </div>

            <div className="lg:col-span-2 pr-6">
              <span className="font-sans text-xs uppercase tracking-wider text-[#1d1d1d] font-semibold block mb-2">
                JOIN THE ARCHIVE
              </span>
              <p className="text-xs text-[#5f5f5f] font-sans leading-relaxed mb-4">
                Get first-look alerts for limited drops, secret matchday codes, and prototype restocks.
              </p>
              <div className="flex gap-2">
                <form onSubmit={(e) => { e.preventDefault(); showToast('Subscribed to drop dispatches'); }} className="flex items-center gap-2 w-full max-w-md">
                  <input
                    type="email"
                    required
                    placeholder="Enter email address..."
                    className="w-full bg-[#f7f7f7] border border-[#1d1d1d] px-4 h-[44px] rounded-none text-xs text-[#1d1d1d] placeholder-[#5f5f5f] focus:outline-none focus:border-black transition-colors"
                  />
                  <button className="h-[44px] px-6 bg-[#1d1d1d] text-white text-xs font-semibold uppercase tracking-wider rounded-none hover:bg-black transition-colors whitespace-nowrap shadow-none cursor-pointer" type="submit">
                    JOIN
                  </button>
                </form>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 font-sans text-xs">
              <span className="font-semibold uppercase tracking-wider text-[#1d1d1d] text-[12px] mb-1">SHOP</span>
              <a className="text-[#5f5f5f] hover:text-[#1d1d1d] hover:underline transition-colors py-0.5" href="#featured-kits">New Season</a>
              <a className="text-[#5f5f5f] hover:text-[#1d1d1d] hover:underline transition-colors py-0.5" href="#shop-by-category">First Copy</a>
              <a className="text-[#5f5f5f] hover:text-[#1d1d1d] hover:underline transition-colors py-0.5" href="#match-shorts">Match Shorts</a>
              <a className="text-[#5f5f5f] hover:text-[#1d1d1d] hover:underline transition-colors py-0.5" href="#track-pants">Track Pants</a>
              <a className="text-[#5f5f5f] hover:text-[#1d1d1d] hover:underline transition-colors py-0.5" href="#quality-grades">Player Version</a>
            </div>

            <div className="flex flex-col gap-2.5 font-sans text-xs">
              <span className="font-semibold uppercase tracking-wider text-[#1d1d1d] text-[12px] mb-1">CLUBS</span>
              <Link className="text-[#5f5f5f] hover:text-[#1d1d1d] hover:underline transition-colors py-0.5" to="/shop?q=Premier+League">Premier League</Link>
              <Link className="text-[#5f5f5f] hover:text-[#1d1d1d] hover:underline transition-colors py-0.5" to="/shop?q=La+Liga">La Liga</Link>
              <Link className="text-[#5f5f5f] hover:text-[#1d1d1d] hover:underline transition-colors py-0.5" to="/shop?q=Serie+A">Serie A</Link>
              <Link className="text-[#5f5f5f] hover:text-[#1d1d1d] hover:underline transition-colors py-0.5" to="/shop?q=Bundesliga">Bundesliga</Link>
              <Link className="text-[#5f5f5f] hover:text-[#1d1d1d] hover:underline transition-colors py-0.5" to="/shop?q=National">National Teams</Link>
            </div>

            <div className="flex flex-col gap-2.5 font-sans text-xs">
              <span className="font-semibold uppercase tracking-wider text-[#1d1d1d] text-[12px] mb-1">QUALITY</span>
              <a className="text-[#5f5f5f] hover:text-[#1d1d1d] hover:underline transition-colors py-0.5" href="#quality-grades">Grade Guide</a>
              <a className="text-[#5f5f5f] hover:text-[#1d1d1d] hover:underline transition-colors py-0.5" href="#quality-grades">Fabric Care</a>
              <a className="text-[#5f5f5f] hover:text-[#1d1d1d] hover:underline transition-colors py-0.5" href="#quality-grades">Sizing Guide</a>
              <a className="text-[#5f5f5f] hover:text-[#1d1d1d] hover:underline transition-colors py-0.5" href="#quality-grades">Thermo Badging</a>
            </div>

            <div className="flex flex-col gap-2.5 font-sans text-xs">
              <span className="font-semibold uppercase tracking-wider text-[#1d1d1d] text-[12px] mb-1">HELP</span>
              <Link className="text-[#5f5f5f] hover:text-[#1d1d1d] hover:underline transition-colors py-0.5" to="/profile">Delivery Info</Link>
              <Link className="text-[#5f5f5f] hover:text-[#1d1d1d] hover:underline transition-colors py-0.5" to="/profile">Returns &amp; Swaps</Link>
              <Link className="text-[#5f5f5f] hover:text-[#1d1d1d] hover:underline transition-colors py-0.5" to="/profile">Contact Team</Link>
              <Link className="text-[#5f5f5f] hover:text-[#1d1d1d] hover:underline transition-colors py-0.5" to="/shop">Authenticity</Link>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs font-mono text-[#5f5f5f]">
            <p>© 2026 KITVERSE. ALL RIGHTS RESERVED.</p>
            <div className="flex gap-8 mt-4 sm:mt-0 uppercase tracking-wider text-xs">
              <a className="hover:text-[#1d1d1d] hover:underline transition-colors" href="#">PRIVACY</a>
              <a className="hover:text-[#1d1d1d] hover:underline transition-colors" href="#">TERMS</a>
              <a className="hover:text-[#1d1d1d] hover:underline transition-colors" href="#">SHIPPING</a>
            </div>
          </div>
        </div>
      </footer>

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
