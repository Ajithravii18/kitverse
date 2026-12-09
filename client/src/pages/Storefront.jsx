import React, { Suspense, useState, useEffect, useLayoutEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform, useMotionValueEvent, AnimatePresence, useReducedMotion, inView, animate } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
import useBag from '../useBag.js';
import { addItem } from '../../../shared/inventory.js';
import CartDrawer from '../components/CartDrawer.jsx';
import ProductDetailModal from '../components/ProductDetailModal.jsx';
import DepthFlipText from '@/components/ui/depth-flip-text';
import { CinematicFooter } from '@/components/ui/motion-footer';
import TestimonialsSection from '@/components/ui/community-testimonial';
import HomeHeroLandingScrollAnimation from '@/components/ui/home-hero-landing-scroll-animation';
import SmoothScrollStack from '@/components/ui/smooth-scroll';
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
    image: '/images/gear/real-madrid-originals-pants.jpg',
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

function RevealHeading() {
  return null;
}

function SectionHeader({ kicker, title, description, action = null, compact = false }) {
  return (
    <div className={`kv-section-header ${compact ? 'mb-4 sm:mb-5' : 'mb-6 sm:mb-8'} flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 sm:gap-6`}>
      <div className="min-w-0">
        {kicker && (
          <div className="kv-kicker text-[#000000] mb-1.5">
            <span>{kicker}</span>
          </div>
        )}
        <h2 className="kv-heading text-[#000000]">
          {title}
        </h2>
        {description && (
          <p className="kv-body text-[#000000] mt-1.5 max-w-[54ch]">
            {description}
          </p>
        )}
      </div>
      {action && (
        <div className="shrink-0">
          {action}
        </div>
      )}
    </div>
  );
}

function SectionAction({ to, label, className = '' }) {
  if (!to || !label) return null;
  return (
    <div className={className}>
      <Link
        to={to}
        className="kv-btn-label inline-flex items-center gap-2 rounded-full bg-[#1d1d1f] px-5 sm:px-6 min-h-[44px] text-[13px] sm:text-[14px] text-[#ffffff] shadow-[0_2px_10px_rgba(0,0,0,0.08)] hover:bg-[#000000] transition-all whitespace-nowrap shrink-0 group"
      >
        <span>{label}</span>
        <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-0.5">→</span>
      </Link>
    </div>
  );
}

export default function Storefront() {
  const { cart, setCart } = useBag();
  const shouldReduceMotion = useReducedMotion();
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [visibleTeamCount, setVisibleTeamCount] = useState(
    () => window.matchMedia('(max-width: 760px)').matches ? 6 : 12
  );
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
  const [isMobileViewport, setIsMobileViewport] = useState(
    () => window.matchMedia('(max-width: 760px)').matches
  );

  useEffect(() => {
    const mobileQuery = window.matchMedia('(max-width: 760px)');
    const updateViewport = (event) => setIsMobileViewport(event.matches);
    mobileQuery.addEventListener('change', updateViewport);
    return () => mobileQuery.removeEventListener('change', updateViewport);
  }, []);

  useEffect(() => {
    setVisibleTeamCount(isMobileViewport ? 6 : 12);
  }, [isMobileViewport]);

  useEffect(() => {
    if (!isSearchOpen && !isMobileMenuOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen, isMobileMenuOpen]);

  // Scroll-Zoom Hero & About Animation Hooks
  const pageRootRef = useRef(null);
  const heroContainerRef = useRef(null);
  const aboutSectionRef = useRef(null);
  const featuredSectionRef = useRef(null);
  const newSeasonSectionRef = useRef(null);
  const chooseTeamRef = useRef(null);
  const chooseTeamRandomOrderRef = useRef([]);
  const { scrollYProgress } = useScroll({
    target: heroContainerRef,
    offset: ['start 116px', 'end start']
  });
  const { scrollYProgress: aboutProgress } = useScroll({
    target: aboutSectionRef,
    offset: ['start end', 'start 64px']
  });
  const { scrollYProgress: aboutExitProgress } = useScroll({
    target: featuredSectionRef,
    offset: ['start end', 'start 64px']
  });
  const { scrollYProgress: categoryExitProgress } = useScroll({
    target: newSeasonSectionRef,
    offset: ['start end', 'start 64px']
  });
  const { scrollYProgress: chooseTeamScroll } = useScroll({
    target: chooseTeamRef,
    offset: ['start 92%', 'start 38%']
  });

  // Choreographed GSAP Hero Landing + Post-Hero Navbar Entrance
  const HERO_TITLE_CHARS = 'kitverse.in'.split('');

  useLayoutEffect(() => {
    const root = pageRootRef.current;
    if (!root) return;

    const isMobile = window.matchMedia('(max-width: 760px)').matches;
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      if (isReduced) {
        gsap.set(
          '.hero-top-line, .hero-bottom-line',
          { scaleX: 1, opacity: 1 }
        );
        gsap.set(
          '.hero-top-item, .hero-bottom-item, .giant-hero-title, .hero-model-stage, .hero-cta-pill, .hero-mobile-support p',
          { yPercent: 0, y: 0, scale: 1, rotateX: 0, opacity: 1, clearProps: 'transform' }
        );
        return;
      }

      gsap.set('.hero-top-line, .hero-bottom-line', {
        scaleX: 0.82,
        transformOrigin: 'left center',
        opacity: 0.7,
      });
      gsap.set('.hero-top-item, .hero-bottom-item', {
        y: 7,
        opacity: 0.82,
      });
      gsap.set('.giant-hero-title', {
        y: 10,
        opacity: 0.88,
      });
      gsap.set('.hero-title-char-back', {
        yPercent: 110,
        rotateX: -45,
        transformOrigin: '50% 100%',
      });
      gsap.set('.hero-model-stage', {
        y: 16,
        scale: 0.985,
        opacity: 0.92,
      });
      gsap.set('.hero-mobile-support p', {
        y: 14,
        opacity: 0,
      });
      gsap.set('.hero-cta-pill', {
        y: 8,
        opacity: 0.9,
      });

      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
      });
      const duration = isMobile ? 0.58 : 0.78;

      tl.to('.hero-top-line', {
        scaleX: 1,
        opacity: 1,
        duration: duration * 0.8,
        clearProps: 'transform',
      }, 0)
        .to('.hero-top-item, .hero-bottom-item', {
          y: 0,
          opacity: 1,
          duration,
          stagger: isMobile ? 0.025 : 0.045,
          clearProps: 'transform',
        }, 0)
        .to('.giant-hero-title', {
          y: 0,
          opacity: 1,
          duration,
          stagger: 0.035,
          clearProps: 'transform',
        }, 0)
        .to('.hero-title-char-back', {
          yPercent: 0,
          rotateX: 0,
          duration: duration + 0.12,
          stagger: isMobile ? 0.035 : 0.045,
          clearProps: 'transform',
        }, 0.04)
        .to('.hero-model-stage', {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: duration + 0.08,
          clearProps: 'transform',
        }, 0)
        .to('.hero-bottom-line', {
          scaleX: 1,
          opacity: 1,
          duration: duration * 0.8,
          clearProps: 'transform',
        }, 0.08)
        .to('.hero-mobile-support p', {
          y: 0,
          opacity: 1,
          duration,
          clearProps: 'transform',
        }, 0.16)
        .to('.hero-cta-pill', {
          y: 0,
          opacity: 1,
          duration,
          clearProps: 'transform',
        }, 0.08);

      // Scroll-scrubbed sequential stagger on desktop; crisp play-on-enter on mobile
      const productSections = [
        '#featured-kits',
        '#new-season-prototypes',
        '#match-shorts',
        '#track-pants',
      ];

      productSections.forEach((sectionId) => {
        gsap.fromTo(
          `${sectionId} .kv-section-header`,
          { y: isMobile ? 12 : 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.4,
            ease: 'power3.out',
            scrollTrigger: isMobile
              ? {
                  trigger: sectionId,
                  start: 'top 92%',
                  toggleActions: 'play none none none',
                }
              : {
                  trigger: sectionId,
                  start: 'top 92%',
                  end: 'top 68%',
                  scrub: 0.2,
                },
          }
        );

        gsap.fromTo(
          `${sectionId} .kv-product-card`,
          { y: isMobile ? 20 : 46, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: isMobile ? 0.45 : 0.65,
            stagger: isMobile ? 0.06 : 0.14,
            ease: 'power3.out',
            scrollTrigger: isMobile
              ? {
                  trigger: sectionId,
                  start: 'top 90%',
                  toggleActions: 'play none none none',
                }
              : {
                  trigger: sectionId,
                  start: 'top 92%',
                  end: 'top 46%',
                  scrub: 0.2,
                },
          }
        );
      });

      // Quality Grades: scroll-triggered architectural reveal
      gsap.fromTo(
        '#quality-grades .kv-section-header',
        { y: isMobile ? 12 : 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.4,
          ease: 'power3.out',
          scrollTrigger: isMobile
            ? {
                trigger: '#quality-grades',
                start: 'top 92%',
                toggleActions: 'play none none none',
              }
            : {
                trigger: '#quality-grades',
                start: 'top 92%',
                end: 'top 70%',
                scrub: 0.2,
              },
        }
      );

      gsap.fromTo(
        '#quality-grades .kv-grade-card',
        { y: isMobile ? 20 : 36, scale: isMobile ? 0.98 : 0.96, opacity: 0 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: isMobile ? 0.45 : 0.6,
          stagger: isMobile ? 0.08 : { each: 0.1, from: 'center' },
          ease: 'power3.out',
          scrollTrigger: isMobile
            ? {
                trigger: '#quality-grades',
                start: 'top 90%',
                toggleActions: 'play none none none',
              }
            : {
                trigger: '#quality-grades',
                start: 'top 90%',
                end: 'top 56%',
                scrub: 0.2,
              },
        }
      );

      // Reviews: sequential dispatch reveal
      gsap.fromTo(
        '#reviews .kv-section-header',
        { y: isMobile ? 12 : 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.4,
          ease: 'power3.out',
          scrollTrigger: isMobile
            ? {
                trigger: '#reviews',
                start: 'top 92%',
                toggleActions: 'play none none none',
              }
            : {
                trigger: '#reviews',
                start: 'top 94%',
                end: 'top 76%',
                scrub: 0.2,
              },
        }
      );

      gsap.fromTo(
        '#reviews .kv-review-track',
        { y: isMobile ? 18 : 32, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: isMobile ? 0.45 : 0.55,
          ease: 'power3.out',
          scrollTrigger: isMobile
            ? {
                trigger: '#reviews',
                start: 'top 90%',
                toggleActions: 'play none none none',
              }
            : {
                trigger: '#reviews',
                start: 'top 92%',
                end: 'top 64%',
                scrub: 0.2,
              },
        }
      );

      // Refresh ScrollTrigger after fonts/layout settle so mobile triggers align accurately
      document.fonts?.ready?.then(() => {
        ScrollTrigger.refresh();
      });
      ScrollTrigger.refresh();
    }, pageRootRef);

    return () => ctx.revert();
  }, []);

  const heroScale = useTransform(scrollYProgress, [0, 1], [1, isMobileViewport ? 1.06 : 1.1]);
  const heroParallaxY = useTransform(scrollYProgress, [0, 1], ['0px', isMobileViewport ? '40px' : '96px']);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.72, 1], [1, isMobileViewport ? 0.96 : 0.94, isMobileViewport ? 0.8 : 0.6]);

  const textY = useTransform(scrollYProgress, [0, 0.85], ['0%', '-16%']);
  const textOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const textScale = useTransform(scrollYProgress, [0, 0.7], [1, 1.05]);

  const metaOpacity = useTransform(scrollYProgress, [0, 0.45], [1, 0]);
  const metaYTop = useTransform(scrollYProgress, [0, 0.45], ['0px', '-16px']);
  const metaYBottom = useTransform(scrollYProgress, [0, 0.45], ['0px', '16px']);

  // About Section Scroll-Zoom Transform (matches Hero -> Video parallax, zoom, opacity & text drift)
  const aboutImageScale = useTransform(aboutProgress, [0, 0.88, 1], [1, isMobileViewport ? 1.04 : 1.08, isMobileViewport ? 1.05 : 1.1]);
  const aboutImageY = useTransform(aboutProgress, [0, 1], ['0px', isMobileViewport ? '10px' : '24px']);
  const aboutContentY = useTransform(aboutProgress, [0, 1], ['0px', isMobileViewport ? '-6px' : '-12px']);

  const videoExitParallaxY = useTransform(aboutExitProgress, [0, 1], ['0px', isMobileViewport ? '40px' : '96px']);
  const videoExitScale = useTransform(aboutExitProgress, [0, 1], [1, isMobileViewport ? 1.06 : 1.1]);
  const videoExitOpacity = useTransform(aboutExitProgress, [0, 0.72, 1], [1, isMobileViewport ? 0.96 : 0.94, isMobileViewport ? 0.8 : 0.55]);
  const videoTextY = useTransform(aboutExitProgress, [0, 0.85], ['0%', '-16%']);
  const videoTextOpacity = useTransform(aboutExitProgress, [0, 0.7], [1, 0]);
  const videoTextScale = useTransform(aboutExitProgress, [0, 0.7], [1, 1.05]);

  // Shop by Category -> 26/27 New Season Kits (matches Hero exit parallax, scale & fade)
  const categoryExitParallaxY = useTransform(categoryExitProgress, [0, 1], ['0px', isMobileViewport ? '24px' : '72px']);
  const categoryExitScale = useTransform(categoryExitProgress, [0, 1], [1, isMobileViewport ? 1.02 : 1.05]);
  const categoryExitOpacity = useTransform(categoryExitProgress, [0, 0.72, 1], [1, isMobileViewport ? 0.96 : 0.94, isMobileViewport ? 0.8 : 0.55]);
  const categoryMetaOpacity = useTransform(categoryExitProgress, [0, 0.45], [1, 0]);
  const categoryMetaY = useTransform(categoryExitProgress, [0, 0.45], ['0px', '16px']);

  const hasMoreTeams = visibleTeamCount < TEAMS.length;
  const visibleTeams = TEAMS.slice(0, visibleTeamCount);

  const handleToggleTeams = (e) => {
    e.preventDefault();
    setVisibleTeamCount((prev) => (
      prev < TEAMS.length
        ? Math.min(TEAMS.length, prev + (isMobileViewport ? 6 : 12))
        : (isMobileViewport ? 6 : 12)
    ));
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 2800);
  };

  const handleQuickAdd = (product, size = 'M', e, quantity = 1) => {
    if (e) e.stopPropagation();
    try {
      setCart(addItem(cart, product, size, quantity));
      showToast(`Added ${quantity > 1 ? `${quantity} × ` : ''}${product.name} (${size}) to Cart`);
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
        className={`kv-product-card group ${
          isDarkSection
            ? 'bg-[#1d1d1f] text-[#ffffff] shadow-[0_6px_24px_rgba(0,0,0,0.2)]'
            : 'bg-[#ffffff] text-[#000000] shadow-[0_2px_14px_rgba(0,0,0,0.04)] hover:shadow-[0_14px_34px_rgba(0,0,0,0.08)]'
        } rounded-[18px] p-3.5 sm:p-4 h-full flex flex-col justify-between relative select-none transition-all duration-300 hover:-translate-y-0.5`}
      >
          {/* Studio Vitrine Media Frame */}
          <div className="aspect-square w-full shrink-0 bg-[#f5f5f7] flex items-center justify-center overflow-hidden mb-3.5 relative rounded-[14px]">
            <button
              type="button"
              onClick={() => setSelectedProduct(item)}
              aria-label={`Inspect ${item.name} ${item.subtitle || ''}`}
              className="w-full h-full pt-11 pb-5 px-5 flex items-center justify-center cursor-pointer rounded-[14px]"
            >
              {/* Product Image */}
              <img
                src={item.image}
                alt={item.name}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-contain mix-blend-multiply rounded-none group-hover:scale-[1.03] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  e.currentTarget.nextSibling.style.display = 'flex';
                }}
              />

              {/* Fallback Monogram */}
              <div className="hidden text-center p-4 w-full h-full items-center justify-center flex-col">
                <div className="w-14 h-14 mx-auto mb-2 rounded-full flex items-center justify-center bg-[#ffffff] border border-[#e2e8f0] font-medium text-lg text-[#000000]">
                  {item.monogram}
                </div>
                <span className="text-[12px] tracking-[-0.01em] text-[#475569]">{item.tagline}</span>
              </div>
            </button>

            {/* Top-Left Editorial Tag + Top-Right Code Reveal & Wishlist Heart */}
            {item.badge && (
              <span className="pointer-events-none absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full bg-[#ffffff]/90 backdrop-blur-sm text-[#000000] text-[10px] font-medium tracking-[0.05em] uppercase shadow-[0_1px_4px_rgba(0,0,0,0.06)]">
                {item.badge}
              </span>
            )}
            <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
              {item.code && (
                <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200 px-2.5 py-1 rounded-full bg-[#1d1d1f] text-[#ffffff] text-[10px] font-medium tracking-[0.05em] uppercase tabular-nums">
                  {item.code}
                </span>
              )}
              <button
                type="button"
                onClick={(e) => handleToggleWishlist(item, e)}
                aria-label={isWishlisted ? `Remove ${item.name} from wishlist` : `Save ${item.name} to wishlist`}
                aria-pressed={isWishlisted}
                className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-all ${
                  isWishlisted
                    ? 'text-[#ffffff] bg-[#1d1d1f]'
                    : 'bg-[#ffffff]/90 text-[#000000] hover:text-[#000000] shadow-[0_1px_4px_rgba(0,0,0,0.06)]'
                }`}
              >
                <svg
                  className="w-4 h-4"
                  aria-hidden="true"
                  fill={isWishlisted ? 'currentColor' : 'none'}
                  stroke="currentColor"
                  strokeWidth={isWishlisted ? '0' : '1.9'}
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
          </div>

          {/* Product Info: Name & Price on same baseline, Subtitle below */}
          <div className="flex flex-col gap-1 mb-3.5 px-0.5">
            <div className="flex items-baseline justify-between gap-2 min-w-0">
              <button
                type="button"
                onClick={() => setSelectedProduct(item)}
                className={`text-left text-[15px] sm:text-[16px] font-medium tracking-[-0.01em] leading-snug truncate cursor-pointer hover:underline underline-offset-2 ${
                  isDarkSection ? 'text-[#ffffff]' : 'text-[#000000]'
                }`}
              >
                {item.name}
              </button>
              <span className={`text-[15px] font-medium tracking-[-0.01em] tabular-nums shrink-0 ${
                isDarkSection ? 'text-[#ffffff]' : 'text-[#000000]'
              }`}>
                {item.priceDisplay}
              </span>
            </div>
            <p className={`text-[13px] leading-snug line-clamp-2 min-h-[34px] ${
              isDarkSection ? 'text-[#cecece]' : 'text-[#000000]'
            }`}>
              {item.subtitle ? item.subtitle.split('//')[0].trim() : ''} · {item.quality || 'Authentic'}
            </p>
          </div>

          {/* Bottom Row: Micro-meta & Add to bag */}
          <div className="flex items-center justify-between gap-2 mt-auto pt-3">
            <button
              type="button"
              onClick={() => setSelectedProduct(item)}
              className={`hidden sm:inline-flex text-[12.5px] font-medium transition-colors cursor-pointer py-1 whitespace-nowrap ${
                isDarkSection ? 'text-[#cecece] hover:text-[#ffffff]' : 'text-[#000000] hover:text-[#000000]'
              }`}
            >
              Quick view
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleQuickAdd(item, 'M', e);
              }}
              className={`font-medium text-[12.5px] px-5 min-h-[36px] w-full sm:w-auto rounded-full cursor-pointer transition-colors inline-flex items-center justify-center whitespace-nowrap ${
                isDarkSection
                  ? 'bg-[#ffffff] text-[#000000] hover:bg-[#f5f5f7]'
                  : 'bg-[#1d1d1f] text-[#ffffff] hover:bg-[#000000]'
              }`}
            >
              Add to bag
            </button>
          </div>
      </article>
    );
  };

  // Choose by Team: scroll-connected random-order spring pop-in (immune to upstream GSAP pin spacers)
  const applyChooseTeamStagger = (progress) => {
    const cards = chooseTeamRef.current?.querySelectorAll('.kv-team-card');
    if (!cards || !cards.length) return;

    if (shouldReduceMotion) {
      cards.forEach((card) => {
        card.style.opacity = '1';
        card.style.transform = 'scale(1)';
      });
      return;
    }

    if (chooseTeamRandomOrderRef.current.length !== cards.length) {
      const order = Array.from({ length: cards.length }, (_, i) => i);
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      chooseTeamRandomOrderRef.current = order;
    }

    const total = cards.length;
    const windowSpan = 0.42;
    const maxStart = 1 - windowSpan;

    chooseTeamRandomOrderRef.current.forEach((cardIdx, orderIdx) => {
      const card = cards[cardIdx];
      if (!card) return;
      const start = (orderIdx / Math.max(1, total - 1)) * maxStart;
      const raw = Math.max(0, Math.min(1, (progress - start) / windowSpan));
      // Back-out spring overshoot curve (1.7 overshoot)
      const c1 = 1.7;
      const c3 = c1 + 1;
      const t = raw - 1;
      const easedScale = raw === 0 ? 0 : raw === 1 ? 1 : 1 + c3 * Math.pow(t, 3) + c1 * Math.pow(t, 2);
      const opacity = Math.max(0, Math.min(1, raw * 1.8));
      card.style.opacity = String(opacity);
      card.style.transform = `scale(${easedScale})`;
    });
  };

  useEffect(() => {
    const syncFromViewport = () => {
      const el = chooseTeamRef.current;
      if (!el) return;
      const vh = window.innerHeight || 900;
      const startPx = vh * 0.92;
      const endPx = vh * 0.42;
      const top = el.getBoundingClientRect().top;
      const progress = Math.max(0, Math.min(1, (startPx - top) / Math.max(1, startPx - endPx)));
      applyChooseTeamStagger(progress);
    };

    const rafId = requestAnimationFrame(syncFromViewport);
    window.addEventListener('scroll', syncFromViewport, { passive: true });
    window.addEventListener('resize', syncFromViewport);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', syncFromViewport);
      window.removeEventListener('resize', syncFromViewport);
    };
  }, [shouldReduceMotion, visibleTeamCount]);

  useMotionValueEvent(chooseTeamScroll, 'change', () => {
    const el = chooseTeamRef.current;
    if (!el) return;
    const vh = window.innerHeight || 900;
    const startPx = vh * 0.92;
    const endPx = vh * (isMobileViewport ? 0.65 : 0.42);
    const top = el.getBoundingClientRect().top;
    const progress = Math.max(0, Math.min(1, (startPx - top) / Math.max(1, startPx - endPx)));
    applyChooseTeamStagger(progress);
  });

  // Horizontal inView enter/exit transition on Shop by Category header (desktop only)
  useEffect(() => {
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    const targets = document.querySelectorAll('#shop-by-category .kv-section-header');
    if (isReduced || isMobile) {
      targets.forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
      return;
    }

    targets.forEach((el) => {
      el.style.opacity = '0';
      el.style.transform = 'translateX(-100px)';
    });

    const stop = inView('#shop-by-category .kv-section-header', (element) => {
      animate(
        element,
        { opacity: 1, x: [-100, 0] },
        {
          duration: 0.9,
          ease: [0.17, 0.55, 0.55, 1],
        }
      );

      return () =>
        animate(
          element,
          { opacity: 0, x: -100 },
          {
            duration: 0.45,
            ease: [0.17, 0.55, 0.55, 1],
          }
        );
    });

    return () => stop();
  }, []);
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
    <div ref={pageRootRef} className="w-full max-w-full overflow-x-clip bg-[#ffffff] text-[#000000] selection:bg-[#111111] selection:text-[#ffffff] min-h-screen relative">
      <a href="#main-content" className="kv-skip-link">
        Skip to main content
      </a>

      {/* TOAST NOTIFICATION */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-6 right-6 z-50 bg-[#111111] text-[#ffffff] shadow-[0_12px_32px_rgba(0,0,0,0.22)] border border-[#ffffff]/15 px-5 py-3 rounded-full flex items-center gap-2.5 text-[14px] font-medium tracking-[-0.01em]"
          >
            <svg className="w-4 h-4 text-[#ffffff] shrink-0" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M5 13l4 4L19 7" />
            </svg>
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* QUICK SEARCH MODAL */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Archive Search"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/85 overscroll-contain flex items-start justify-center pt-28 px-4"
            onClick={() => setIsSearchOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: -16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="bg-[#0d0d0d] text-[#f8f8f6] p-6 sm:p-7 rounded-[17.6px] w-full max-w-lg border border-[#e5e7eb]/15"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-5">
                <span className="text-[13px] tracking-[-0.01em] text-[#b3b3ae] font-medium">Archive Search</span>
                <button type="button" onClick={() => setIsSearchOpen(false)} className="text-[#b3b3ae] hover:text-[#ffffff] transition-colors cursor-pointer p-1.5 rounded-full" aria-label="Close search">
                  <svg className="w-5 h-5" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-3 border-b border-[#e5e7eb]/20 pb-3 focus-within:border-[#ffffff]">
                <svg className="w-5 h-5 text-[#b3b3ae] shrink-0" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="search"
                  name="search"
                  aria-label="Search jerseys, clubs, shorts, or retro kits"
                  spellCheck={false}
                  autoComplete="off"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search jerseys, clubs, shorts, retro…"
                  className="w-full bg-transparent text-[15px] text-[#ffffff] placeholder-[#8c8c8c] border-none outline-none font-normal tracking-[-0.01em]"
                />
                <button type="submit" className="px-5 min-h-[38px] bg-[#ffffff] text-[#000000] text-[13px] font-semibold tracking-[-0.01em] rounded-full hover:bg-[#e5e7eb] transition-colors cursor-pointer">
                  Find
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TOP ANNOUNCEMENT TICKER */}
      <div className="hero-ticker-bar bg-[#000000] text-[#ababab] h-8 flex items-center overflow-hidden text-[12px] tracking-[0.01em] font-light select-none relative z-50 will-change-transform">
        <div className="flex w-max animate-marquee whitespace-nowrap">
          <div className="flex items-center gap-8 px-4 font-normal">
            <span>Limited Features Available</span>
            <span>Global Express Shipping</span>
            <span>01 Collection Now Live</span>
            <span>Curated Archival Football Subculture</span>
            <span>Limited Features Available</span>
            <span>Global Express Shipping</span>
            <span>01 Collection Now Live</span>
            <span>Curated Archival Football Subculture</span>
          </div>
          <div className="flex items-center gap-8 px-4 font-normal" aria-hidden="true">
            <span>Limited Features Available</span>
            <span>Global Express Shipping</span>
            <span>01 Collection Now Live</span>
            <span>Curated Archival Football Subculture</span>
            <span>Limited Features Available</span>
            <span>Global Express Shipping</span>
            <span>01 Collection Now Live</span>
            <span>Curated Archival Football Subculture</span>
          </div>
        </div>
      </div>

      {/* BEGIN: MainHeader (Minimal Top Nav — Refero Monochrome Dossier) */}
      <header className="hero-nav-bar sticky top-0 z-40 bg-[#ffffff]/95 backdrop-blur-md border-b border-[#cecece]/70 h-16 flex items-center will-change-transform">
        <div className="w-full px-6 md:px-10 flex items-center justify-between">
          
          {/* Left Cluster: Site Title + Text Links */}
          <div className="flex items-center gap-[28px]">
            <Link className="hero-nav-item shrink-0 font-condensed text-[18px] font-medium uppercase tracking-[0.02em] text-[#000000]" to="/">
              KITVERSE
            </Link>
            <nav aria-label="Primary" className="hidden lg:flex items-center gap-[24px] font-condensed text-[13px] font-normal uppercase tracking-[0.02em] text-[#000000]">
              <Link className="hero-nav-item hover:text-[#000000] transition-colors py-1 whitespace-nowrap" to="/shop">Shop All</Link>
              <a className="hero-nav-item hover:text-[#000000] transition-colors py-1 whitespace-nowrap" href="#about-kitverse">About</a>
              <a className="hero-nav-item hover:text-[#000000] transition-colors py-1 whitespace-nowrap" href="#featured-kits">Featured</a>
              <a className="hero-nav-item hover:text-[#000000] transition-colors py-1 whitespace-nowrap" href="#shop-by-category">Categories</a>
              <a className="hero-nav-item hover:text-[#000000] transition-colors py-1 whitespace-nowrap" href="#choose-by-team">Clubs</a>
              <a className="hero-nav-item hover:text-[#000000] transition-colors py-1 whitespace-nowrap" href="#quality-grades">Quality</a>
              <a className="hero-nav-item hover:text-[#000000] transition-colors py-1 whitespace-nowrap" href="#reviews">Reviews</a>
            </nav>
          </div>

          {/* Right Cluster: Utility Links + Primary Pill Bag */}
          <div className="hero-nav-item flex items-center gap-4 sm:gap-5 shrink-0">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search"
              className="font-condensed text-[13px] font-normal uppercase tracking-[0.02em] text-[#000000] hover:text-[#000000] transition-colors cursor-pointer py-1"
            >
              Search
            </button>

            <Link
              to="/profile"
              aria-label="User Profile"
              className="hidden sm:inline-block font-condensed text-[13px] font-normal uppercase tracking-[0.02em] text-[#000000] hover:text-[#000000] transition-colors py-1"
            >
              Account
            </Link>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={`Bag with ${cartCount} items`}
              className="px-6 min-h-[38px] rounded-[24px] bg-[#0c0c0c] border border-[#0c0c0c] hover:bg-[#262626] text-[#ffffff] font-medium text-[13px] transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>Bag</span>
              <span className="tabular-nums">({cartCount})</span>
            </button>

            {/* Mobile/Tablet Hamburger Toggle */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 text-[#000000] cursor-pointer"
              aria-label="Toggle menu"
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-navigation"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Navigation Dropdown */}
        {isMobileMenuOpen && (
          <nav id="mobile-navigation" aria-label="Mobile navigation" className="hero-nav-mobile-panel lg:hidden bg-[#f8fafc] px-6 py-4 flex flex-col gap-1">
            <Link onClick={() => setIsMobileMenuOpen(false)} className="min-h-11 py-2 text-sm font-medium text-[#000000] flex items-center" to="/shop">Shop All</Link>
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                setIsSearchOpen(true);
              }}
              className="min-h-11 py-2 text-sm text-[#000000] text-left"
            >
              Search
            </button>
            <a onClick={() => setIsMobileMenuOpen(false)} className="min-h-11 py-2 text-sm text-[#000000] flex items-center" href="#about-kitverse">About</a>
            <a onClick={() => setIsMobileMenuOpen(false)} className="min-h-11 py-2 text-sm text-[#000000] flex items-center" href="#featured-kits">Featured</a>
            <a onClick={() => setIsMobileMenuOpen(false)} className="min-h-11 py-2 text-sm text-[#000000] flex items-center" href="#shop-by-category">Categories</a>
            <a onClick={() => setIsMobileMenuOpen(false)} className="min-h-11 py-2 text-sm text-[#000000] flex items-center" href="#choose-by-team">Clubs</a>
            <a onClick={() => setIsMobileMenuOpen(false)} className="min-h-11 py-2 text-sm text-[#000000] flex items-center" href="#quality-grades">Quality</a>
            <a onClick={() => setIsMobileMenuOpen(false)} className="min-h-11 py-2 text-sm text-[#000000] flex items-center" href="#reviews">Reviews</a>
            <Link onClick={() => setIsMobileMenuOpen(false)} className="min-h-11 py-2 text-sm font-medium text-[#000000] flex items-center justify-between" to="/profile">
              <span>My Account</span>
              <span className="text-xs text-[#6b7280]">→</span>
            </Link>
          </nav>
        )}
      </header>

      <main id="main-content" className="relative z-10 bg-[#ffffff] overflow-x-clip">
      {/* BEGIN: ScrollZoomHero Section (Base Design Monochrome Paper) */}
      <section ref={heroContainerRef} className="relative z-0 w-full h-[calc(100dvh-96px)] min-h-[540px] bg-[#ffffff] overflow-hidden" data-purpose="hero-editorial">
        <motion.div
          style={shouldReduceMotion ? undefined : { y: heroParallaxY }}
          className="relative h-full w-full overflow-hidden select-none bg-[#ffffff] will-change-transform"
        >
          {/* Editorial Top Marginalia Row */}
          <motion.div
            style={shouldReduceMotion ? undefined : { opacity: metaOpacity, y: metaYTop }}
            className="hero-editorial-meta absolute top-0 inset-x-0 z-30 pt-3 sm:pt-4 pb-2 pointer-events-auto"
          >
            <div className="w-full px-6 md:px-10 relative">
              <div className="flex items-center justify-between pb-2.5 text-[11px] uppercase font-medium tracking-[0.14em] text-[#000000]">
                <div className="overflow-hidden">
                  <div className="hero-top-item">
                    <span>Tokyo — Milan — Amsterdam</span>
                  </div>
                </div>
                <div className="hidden md:block overflow-hidden">
                  <div className="hero-top-item font-semibold tracking-[0.16em]">
                    <span>Curated Heritage Football Athleisure</span>
                  </div>
                </div>
                <div className="overflow-hidden">
                  <div className="hero-top-item text-[#000000] tabular-nums">
                    <span>Edition 2026</span>
                  </div>
                </div>
              </div>
              <div className="hero-top-line h-px w-full bg-black/10" />
            </div>
          </motion.div>

          {/* Center Stage: Background Model Subject Zoom + KITVERSE.IN Text */}
          <div className="relative w-full h-full flex items-end justify-center overflow-hidden bg-[#ffffff]">
            
            {/* Zooming Background / Model Layer */}
            <motion.div
              className="absolute inset-0 w-full h-full flex items-end justify-center pointer-events-none will-change-transform z-10"
              style={shouldReduceMotion ? undefined : {
                scale: heroScale,
                opacity: heroOpacity,
              }}
            >
              <div className="hero-model-stage relative h-full flex items-end justify-center will-change-transform">
                {/* Studio Seamless Floor Contact Shadow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-[12%] -bottom-1 h-8 sm:h-11 -z-10 blur-md"
                  style={{
                    background:
                      'radial-gradient(ellipse 68% 48% at 50% 50%, rgba(0, 0, 0, 0.24) 0%, rgba(0, 0, 0, 0.08) 55%, transparent 80%)',
                  }}
                />
                <picture className="relative z-0 h-full flex items-end justify-center">
                  <source media="(max-width: 640px)" srcSet="/images/stitch/hero_model_cutout_mobile.webp" type="image/webp" />
                  <img
                    alt="Kitverse Editorial Drop Models"
                    className="hero-studio-light-img h-full max-h-[67vh] sm:max-h-[70vh] lg:max-h-[73vh] w-auto max-w-full object-contain mx-auto block align-bottom"
                    src="/images/stitch/hero_model_cutout_hd.png"
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                    onError={(e) => {
                      e.currentTarget.src = '/images/jersey-placeholder.svg';
                    }}
                  />
                </picture>
              </div>
            </motion.div>

            {/* Layer 1 (Back Display Text): KITVERSE.IN in Carbon Black #111111 */}
            <div className="hero-title-back-layer absolute inset-x-0 top-[57%] sm:top-[62%] -translate-y-1/2 flex items-center justify-center pointer-events-none select-none z-0 w-full px-1">
              <motion.div
                className="w-full flex items-center justify-center will-change-transform"
                style={shouldReduceMotion ? undefined : {
                  y: textY,
                  opacity: textOpacity,
                  scale: textScale
                }}
              >
                <div className="w-full flex items-center justify-center" style={{ perspective: '1000px' }}>
                  <h1
                    aria-label="kitverse.in"
                    className="giant-hero-title text-[#000000] text-center font-black select-none lowercase w-full whitespace-nowrap"
                  >
                    {HERO_TITLE_CHARS.map((char, i) => (
                      <span key={`back-${i}`} className="inline-block overflow-y-clip px-[0.04em] -mx-[0.04em] align-bottom">
                        <span className="hero-char hero-title-char-back inline-block text-[#000000]">
                          {char}
                        </span>
                      </span>
                    ))}
                  </h1>
                </div>
              </motion.div>
            </div>

            <div className="hero-mobile-support hidden absolute inset-x-0 top-[86px] z-30 flex-col items-center gap-3 px-5 text-center">
              <p className="max-w-[320px] text-[14px] leading-5 text-[#000000]">
                Curated football kits for your next matchday.
              </p>
              <a
                className="hero-cta-pill inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#000000] px-5 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#ffffff]"
                href="#featured-kits"
              >
                Shop collection
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M14 5l7 7m0 0l-7 7m7-7H3" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                </svg>
              </a>
            </div>

            {/* Layer 3 (Front Stroked Outline Text): Registered over models */}
            <div className="hero-title-outline-layer absolute inset-x-0 top-[57%] sm:top-[62%] -translate-y-1/2 flex items-center justify-center pointer-events-none select-none z-20 w-full px-1">
              <motion.div
                className="w-full flex items-center justify-center will-change-transform"
                style={shouldReduceMotion ? undefined : {
                  y: textY,
                  opacity: textOpacity,
                  scale: textScale
                }}
              >
                <div className="w-full flex items-center justify-center" style={{ perspective: '1000px' }}>
                  <span
                    aria-hidden="true"
                    className="giant-hero-title stroked-hero-title block text-center font-extrabold select-none lowercase w-full whitespace-nowrap"
                  >
                    {HERO_TITLE_CHARS.map((char, i) => (
                      <span key={`front-${i}`} className="inline-block overflow-y-clip px-[0.04em] -mx-[0.04em] align-bottom">
                        <span className="hero-char hero-title-char-front inline-block">
                          {char}
                        </span>
                      </span>
                    ))}
                  </span>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Bottom Editorial Controls & Metas Strip */}
          <motion.div
            style={shouldReduceMotion ? undefined : { opacity: metaOpacity, y: metaYBottom }}
            className="hero-bottom-controls absolute bottom-5 sm:bottom-7 inset-x-0 z-30 px-6 md:px-10 pointer-events-auto"
          >
            <div className="w-full">
              <div className="hero-bottom-line h-px w-full bg-[#cecece] mb-3" />
              <div className="flex items-end justify-between gap-4">
                {/* Bottom-left: Drop date */}
                <div className="overflow-hidden">
                  <div className="hero-bottom-item text-[#000000] leading-none whitespace-nowrap">
                    <span className="block kv-kicker text-[#000000] mb-1">
                      Archive Release
                    </span>
                    <span className="font-condensed block text-[16px] sm:text-[22px] font-normal tracking-[-0.01em] tabular-nums">
                      Drop 01/02.07 <span className="text-[#000000]">2026</span>
                    </span>
                  </div>
                </div>

                {/* Bottom-right: Obsidian Primary Pill Button */}
                <motion.a
                  whileHover={shouldReduceMotion ? undefined : { scale: 1.02 }}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                  className="hero-cta-pill rounded-[24px] bg-[#090d16] hover:bg-[#007acc] text-[#ffffff] px-6 sm:px-8 min-h-[42px] transition-colors inline-flex items-center gap-2.5 text-[13px] font-semibold cursor-pointer whitespace-nowrap shrink-0"
                  href="#featured-kits"
                >
                  <span>Shop Collection</span>
                  <svg className="w-4 h-4" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path d="M14 5l7 7m0 0l-7 7m7-7H3" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75"></path>
                  </svg>
                </motion.a>
              </div>
            </div>
          </motion.div>

        </motion.div>
      </section>
      {/* END: ScrollZoomHero Section */}

      {/* BEGIN: Video Curtain -> Featured Kits */}
      <div className="relative bg-[#000000]">
        {/* BEGIN: AboutKitverseSection (Sticky Curtain: Full-Bleed Heat-Press Video) */}
        <section
          ref={aboutSectionRef}
          id="about-kitverse"
          data-purpose="about-editorial-zoom"
          className="sticky top-[64px] h-[calc(100dvh-64px)] bg-[#000000] text-[#ffffff] z-20 shadow-[0_14px_36px_rgba(0,0,0,0.28)] overflow-hidden kv-matchday"
        >
          <motion.div
            style={shouldReduceMotion ? undefined : { y: videoExitParallaxY }}
            className="relative w-full h-full rounded-none overflow-hidden will-change-transform"
          >
            <motion.div
              style={shouldReduceMotion ? undefined : { scale: videoExitScale, opacity: videoExitOpacity }}
              className="w-full h-full will-change-transform"
            >
              <motion.video
                style={shouldReduceMotion ? undefined : { scale: aboutImageScale, y: aboutImageY }}
                src="/videos/jersey-heatpress.mp4"
                poster="/images/hero/kitverse-stitch-lookbook.jpg"
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                aria-label="Heat-press printing of Barcelona, Manchester United, and national team jerseys"
                className="w-full h-full object-cover object-center will-change-transform"
              />
            </motion.div>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/50 via-black/45 to-black/60" />
            <motion.div
              style={shouldReduceMotion ? undefined : { y: aboutContentY }}
              className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-6 md:px-10"
            >
              <motion.div
                style={shouldReduceMotion ? undefined : { y: videoTextY, opacity: videoTextOpacity, scale: videoTextScale }}
                className="w-full max-w-[1400px] will-change-transform"
              >
                <DepthFlipText
                  phrases={['Imported-fabric match kits', 'Authentic custom printing']}
                  textColor="#ffffff"
                  backgroundColor="transparent"
                  className="!min-h-0 !h-auto py-0 sm:py-2 [&>div]:!min-h-0"
                  triggerOnScroll
                  scrollTriggerRef={aboutSectionRef}
                  scrollStart="top 25%"
                  transitionDuration={0.75}
                  charStagger={0.006}
                  useOpacityTransition
                />
                <p className="font-['Space_Grotesk'] text-[15px] sm:text-[17px] font-normal leading-[1.55] tracking-[-0.01em] text-[#ffffff]/90 drop-shadow-[0_2px_12px_rgba(0,0,0,0.75)] mt-2 sm:mt-3 max-w-xl mx-auto">
                  Imported-fabric matchday shirts, customisable with authentic-quality name &amp; number printing.
                </p>
              </motion.div>
            </motion.div>
          </motion.div>
        </section>
        {/* END: AboutKitverseSection */}

        {/* BEGIN: CuratedCollectionSection (FEATURED KITS — Glides over sticky Video) */}
        <section
          ref={featuredSectionRef}
          className="relative z-30 py-8 sm:py-12 lg:py-14 bg-[#ffffff] text-[#000000] rounded-none overflow-hidden scroll-mt-24 shadow-[0_-12px_32px_rgba(0,0,0,0.12)] kv-section"
          id="featured-kits"
        >
          <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6">
            <SectionHeader
              kicker="01 — Most Demanded"
              title="Featured kits"
              description="Matchday shirts selected for their weave, crest detail, and terrace fit."
              action={<SectionAction to="/shop" label="Shop all kits" />}
            />

            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
              {FEATURED_KITS.map((item, idx) => renderProductCard(item, idx, false))}
            </div>
          </div>
        </section>
      </div>
      {/* END: Video Curtain -> Featured Kits */}

      {/* BEGIN: ShopByCategory -> 26/27 New Season Curtain */}
      <div className="relative bg-[#ffffff]">
      {/* BEGIN: ShopByCategorySection */}
      <HomeHeroLandingScrollAnimation
        id="shop-by-category"
        categories={PRODUCT_CATEGORIES}
        activeBlade={activeBlade}
        onSelectBlade={setActiveBlade}
        onNavigate={navigate}
        shouldReduceMotion={Boolean(shouldReduceMotion)}
        header={
          <SectionHeader
            compact
            kicker="02 — Silhouettes"
            title="Shop by category"
            description="Archival vitrine of 8 distinct match-grade silhouettes and tournament garments."
            action={<SectionAction to="/shop" label="View all (85+)" />}
          />
        }
        footer={
          <motion.div
            style={shouldReduceMotion ? undefined : { opacity: categoryMetaOpacity, y: categoryMetaY }}
            className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[#000000] text-[13px] tracking-[-0.01em] will-change-transform"
          >
            <span>Hover or tap to focus a category · 8 match-grade silhouettes</span>
          </motion.div>
        }
      />

      {/* Editorial Interstitial Manifesto Strip */}
      <div ref={newSeasonSectionRef} className="relative z-30 bg-[#ffffff] text-[#000000] py-3.5 overflow-hidden select-none">
        <div className="flex w-max animate-marquee whitespace-nowrap font-condensed text-[11px] uppercase tracking-[0.14em] font-normal text-[#000000]">
          <div className="flex items-center gap-10 px-5">
            <span>Match-Issue Weave</span>
            <span className="text-[#d2d2d7]" aria-hidden="true">·</span>
            <span>Heat-Pressed to Order</span>
            <span className="text-[#d2d2d7]" aria-hidden="true">·</span>
            <span>Bonded Club Crests</span>
            <span className="text-[#d2d2d7]" aria-hidden="true">·</span>
            <span>Limited Archive Drops</span>
            <span className="text-[#d2d2d7]" aria-hidden="true">·</span>
            <span>Tokyo — Milan — Amsterdam</span>
            <span className="text-[#d2d2d7]" aria-hidden="true">·</span>
          </div>
          <div className="flex items-center gap-10 px-5" aria-hidden="true">
            <span>Match-Issue Weave</span>
            <span className="text-[#d2d2d7]">·</span>
            <span>Heat-Pressed to Order</span>
            <span className="text-[#d2d2d7]">·</span>
            <span>Bonded Club Crests</span>
            <span className="text-[#d2d2d7]">·</span>
            <span>Limited Archive Drops</span>
            <span className="text-[#d2d2d7]">·</span>
            <span>Tokyo — Milan — Amsterdam</span>
            <span className="text-[#d2d2d7]">·</span>
          </div>
        </div>
      </div>

      {/* BEGIN: 3-Section SmoothScrollStack (26/27 New Season Kits -> Choose Your Team -> Match Shorts) */}
      <SmoothScrollStack
        shouldReduceMotion={Boolean(shouldReduceMotion)}
        sections={[
          /* Section 1: 26/27 NEW SEASON KITS */
          <section key="new-season" className="py-8 sm:py-12 lg:py-14 bg-[#ffffff] text-[#000000] rounded-none scroll-mt-24 kv-section" id="new-season-prototypes">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
              <SectionHeader
                kicker="03 — 26/27 Archive"
                title="26/27 new season kits"
                description="Released in limited quantities. Once a size sells out, it’s gone."
                action={<SectionAction to="/shop" label="View all new kits" />}
              />

              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
                {PROTOTYPE_KITS.slice(0, 4).map((item, idx) => renderProductCard(item, idx, false))}
              </div>
            </div>
          </section>,

          /* Section 2: CHOOSE YOUR TEAM */
          <section ref={chooseTeamRef} key="choose-team" className="py-8 sm:py-12 lg:py-14 bg-[#ffffff] text-[#000000] kv-section" id="choose-by-team">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
              <SectionHeader
                kicker="04 — Clubs & Nations"
                title="Choose your team"
                description="Domestic and European clubs, with new kits added each season."
                action={(
                  <button
                    type="button"
                    onClick={handleToggleTeams}
                    className="kv-btn-label inline-flex items-center gap-2 px-6 min-h-[42px] rounded-full bg-[#1d1d1f] text-[#ffffff] shadow-[0_2px_10px_rgba(0,0,0,0.08)] hover:bg-[#000000] transition-colors whitespace-nowrap shrink-0 cursor-pointer group"
                    aria-label={hasMoreTeams ? 'Show more teams' : 'Show fewer teams'}
                  >
                    <span>{hasMoreTeams ? 'Show more teams' : 'Show fewer teams'}</span>
                    <svg
                      className={`w-4 h-4 transition-transform duration-300 ${hasMoreTeams ? 'group-hover:translate-y-0.5' : 'rotate-180 group-hover:-translate-y-0.5'}`}
                      aria-hidden="true"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                )}
              />

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
                {visibleTeams.map((team) => (
                  <div key={team.name} className="kv-team-card card-105-wrap">
                    <button
                      type="button"
                      onClick={() => navigate(`/shop?q=${encodeURIComponent(team.name)}`)}
                      className="card-105 group relative w-full h-full p-4 rounded-[16px] bg-[#ffffff] hover:bg-[#fbfbfd] shadow-[0_2px_12px_rgba(0,0,0,0.04)] hover:shadow-[0_10px_24px_rgba(0,0,0,0.08)] flex flex-col items-center justify-between text-left cursor-pointer transition-all duration-300"
                    >
                      <span className="card-105-reveal absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-[#1d1d1f] text-[#ffffff] flex items-center justify-center text-[11px] font-medium" aria-hidden="true">
                        →
                      </span>
                      <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center mb-2 sm:mb-3 group-hover:scale-110 transition-transform duration-300 ${
                        team.code === 'JUV' ? 'bg-[#1d1d1f]' : 'bg-[#f5f5f7]'
                      }`}>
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
                        <div className="hidden w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-[#ffffff] text-[#000000] font-medium text-[13px] items-center justify-center">
                          {team.code}
                        </div>
                      </div>
                      <span className="text-[13px] sm:text-[14px] font-medium tracking-[-0.02em] text-[#000000] text-center leading-tight truncate w-full">{team.name}</span>
                      <span className="text-[12.5px] text-[#000000] text-center mt-0.5 truncate w-full">{team.league}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>,

          /* Section 3: MATCH SHORTS */
          <section key="match-shorts" className="py-8 sm:py-12 lg:py-14 bg-[#ffffff] text-[#000000] rounded-none scroll-mt-24 kv-section" id="match-shorts">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
                <div className="lg:col-span-4 lg:sticky lg:top-24 kv-section-header">
                  <div className="kv-kicker text-[#000000] mb-1.5">
                    <span>05 — Match Shorts</span>
                  </div>
                  <h2 className="kv-heading text-[#000000]">
                    Match shorts
                  </h2>
                  <p className="kv-body text-[#000000] mt-2 max-w-[38ch]">
                    Complete the kit with shorts from the same club and season. Built to match-day specification.
                  </p>
                  <SectionAction to="/shop?q=shorts" label="Shop all shorts" className="mt-4 sm:mt-5" />
                </div>

                <div className="lg:col-span-8">
                  <div className="grid grid-cols-2 gap-3 sm:gap-5">
                    {SHORTS.map((item, idx) => renderProductCard(item, idx, false))}
                  </div>
                </div>
              </div>
            </div>
          </section>,
        ]}
      />
      </div>
      {/* END: 3-Section SmoothScrollStack */}

      {/* BEGIN: TrackPantsSection (TRACK PANTS — Rises over Match Shorts Stack) */}
      <section className="relative z-40 bg-[#ffffff] text-[#000000] rounded-t-[20px] shadow-[0_-10px_32px_rgba(0,0,0,0.05)] overflow-hidden kv-section" id="track-pants">
        {/* Minimal Seam Marquee Ribbon */}
        <div className="bg-[#fbfbfd] text-[#000000] py-2.5 overflow-hidden select-none">
          <div className="flex w-max animate-marquee whitespace-nowrap font-condensed text-[11px] uppercase tracking-[0.14em] font-normal">
            <div className="flex items-center gap-8 px-4">
              <span className="text-[#000000] font-medium">Track Archive // 06</span>
              <span className="text-[#d2d2d7]" aria-hidden="true">·</span>
              <span>Tapered Ankle Zips</span>
              <span className="text-[#d2d2d7]" aria-hidden="true">·</span>
              <span>Water-Repellent Woven Shell</span>
              <span className="text-[#d2d2d7]" aria-hidden="true">·</span>
              <span>Travel &amp; Training Runners</span>
              <span className="text-[#d2d2d7]" aria-hidden="true">·</span>
              <span>Matchday Specification</span>
              <span className="text-[#d2d2d7]" aria-hidden="true">·</span>
            </div>
            <div className="flex items-center gap-8 px-4" aria-hidden="true">
              <span className="text-[#000000] font-medium">Track Archive // 06</span>
              <span className="text-[#d2d2d7]">·</span>
              <span>Tapered Ankle Zips</span>
              <span className="text-[#d2d2d7]">·</span>
              <span>Water-Repellent Woven Shell</span>
              <span className="text-[#d2d2d7]">·</span>
              <span>Travel &amp; Training Runners</span>
              <span className="text-[#d2d2d7]">·</span>
              <span>Matchday Specification</span>
              <span className="text-[#d2d2d7]">·</span>
            </div>
          </div>
        </div>

        <div className="py-8 sm:py-12 lg:py-14">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <SectionHeader
            kicker="06 — Track Archive"
            title="Track pants"
            description="Travel and training runners from the matchday archive."
            action={<SectionAction to="/shop?type=track-pants" label="Shop track pants" />}
          />

          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
            {TRACK_PANTS.map((item, idx) => renderProductCard(item, idx, false))}
          </div>
          </div>
        </div>
      </section>

      {/* BEGIN: QualityGradesSection (ENGINEERING SPECS — Clean Architectural White) */}
      <section className="py-8 sm:py-12 lg:py-14 bg-[#ffffff] text-[#000000] rounded-none scroll-mt-24 kv-section" id="quality-grades">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <SectionHeader
            kicker="07 — Engineering Specs"
            title="Choose your quality grade"
            description="Every grade is checked before it ships. Pick the one that fits how you wear it."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {/* Grade 01 - Fan Version */}
            <div className="kv-grade-card card-105-wrap">
              <details className="kv-grade-accordion" open={!isMobileViewport}>
                <summary className="kv-grade-summary">
                  <span><strong>Original</strong><small>For fans</small></span>
                  <span className="kv-grade-accordion-indicator" aria-hidden="true">+</span>
                </summary>
              <div className="card-105 group relative h-full p-5 sm:p-8 rounded-[20px] bg-[#ffffff] shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-[0_14px_34px_rgba(0,0,0,0.08)] text-[#000000] flex flex-col justify-between transition-all duration-300">
                <span className="card-105-reveal absolute top-7 right-7 text-[11px] font-medium tracking-[0.06em] uppercase text-[#000000]">
                  GRADE 01
                </span>
                <div>
                  <h3 className="kv-grade-title font-condensed text-[26px] font-medium tracking-[-0.02em] text-[#000000] leading-none mb-1.5">
                    Original
                  </h3>
                  <span className="kv-grade-subtitle kv-kicker text-[#000000] block mb-6">
                    For fans
                  </span>
                  <ul className="space-y-3 text-[15px] text-[#000000] my-4 leading-relaxed">
                    <li className="flex items-start gap-2.5">
                      <span className="text-[#000000]">—</span>
                      <span>Embroidered club crest &amp; manufacturer badge</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-[#000000]">—</span>
                      <span>Club-standard breathable polyester fabric</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-[#000000]">—</span>
                      <span>Standard relaxed regular fit for everyday wear</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-[#000000]">—</span>
                      <span>Durable construction optimized for frequent machine wash</span>
                    </li>
                  </ul>
                </div>
                <div className="pt-5 mt-auto">
                  <button
                    type="button"
                    onClick={() => navigate('/shop?quality=fan')}
                    className="kv-btn-label h-[44px] w-full rounded-full bg-[#f5f5f7] text-[#000000] hover:bg-[#1d1d1f] hover:text-[#ffffff] transition-colors cursor-pointer"
                  >
                    Choose original
                  </button>
                </div>
              </div>
              </details>
            </div>

            {/* Grade 02 - Athletic / Player Version */}
            <div className="kv-grade-card card-105-wrap">
              <details className="kv-grade-accordion kv-grade-accordion--athletic" open={!isMobileViewport}>
                <summary className="kv-grade-summary">
                  <span><strong>Athletic</strong><small>Pro match issue</small></span>
                  <span className="kv-grade-accordion-indicator" aria-hidden="true">+</span>
                </summary>
              <div className="card-105 group h-full p-5 sm:p-8 rounded-[20px] bg-[#1d1d1f] text-[#ffffff] shadow-[0_18px_40px_rgba(0,0,0,0.16)] flex flex-col justify-between relative">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <h3 className="kv-grade-title font-condensed text-[26px] font-medium tracking-[-0.02em] text-[#ffffff] leading-none">
                      Athletic
                    </h3>
                    <span className="kv-grade-highlight inline-flex items-center gap-1.5 bg-[#ffffff]/12 text-[#ffffff] text-[11px] font-medium tracking-[0.04em] px-3 py-1 rounded-full">
                      Most chosen
                    </span>
                  </div>
                  <span className="kv-grade-subtitle kv-kicker text-[#a1a1a6] block mb-6">
                    Pro Match Issue
                  </span>
                  <ul className="space-y-3 text-[15px] text-[#e5e5ea] my-4 leading-relaxed">
                    <li className="flex items-start gap-2.5">
                      <span className="text-[#a1a1a6]">—</span>
                      <span>Heat-applied bonded crest &amp; sponsor logos (exact match spec)</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-[#a1a1a6]">—</span>
                      <span>Laser-cut ventilation and ultra-lightweight matchday fabric</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-[#a1a1a6]">—</span>
                      <span>Athletic aerodynamic slim cut (same cut as worn by pro athletes)</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-[#a1a1a6]">—</span>
                      <span>Built for high-intensity match-day play &amp; tournament action</span>
                    </li>
                  </ul>
                </div>
                <div className="pt-5 mt-auto">
                  <button
                    type="button"
                    onClick={() => navigate('/shop?quality=player')}
                    className="kv-btn-label h-[44px] w-full rounded-full bg-[#ffffff] text-[#000000] hover:bg-[#f5f5f7] transition-colors cursor-pointer"
                  >
                    Choose athletic
                  </button>
                </div>
              </div>
              </details>
            </div>

            {/* Grade 03 - Master Version */}
            <div className="kv-grade-card card-105-wrap">
              <details className="kv-grade-accordion" open={!isMobileViewport}>
                <summary className="kv-grade-summary">
                  <span><strong>Showroom</strong><small>For collectors</small></span>
                  <span className="kv-grade-accordion-indicator" aria-hidden="true">+</span>
                </summary>
              <div className="card-105 group relative h-full p-5 sm:p-8 rounded-[20px] bg-[#ffffff] shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-[0_14px_34px_rgba(0,0,0,0.08)] text-[#000000] flex flex-col justify-between transition-all duration-300">
                <span className="card-105-reveal absolute top-7 right-7 text-[11px] font-medium tracking-[0.06em] uppercase text-[#000000]">
                  GRADE 03
                </span>
                <div>
                  <h3 className="kv-grade-title font-condensed text-[26px] font-medium tracking-[-0.02em] text-[#000000] leading-none mb-1.5">
                    Showroom
                  </h3>
                  <span className="kv-grade-subtitle kv-kicker text-[#000000] block mb-6">
                    For collectors
                  </span>
                  <ul className="space-y-3 text-[15px] text-[#000000] my-4 leading-relaxed">
                    <li className="flex items-start gap-2.5">
                      <span className="text-[#000000]">—</span>
                      <span>1:1 Stadium showroom recreation with sharpest stitch density</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-[#000000]">—</span>
                      <span>Heavyweight premium textile with authentic woven club patches</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-[#000000]">—</span>
                      <span>Limited single production run with archival packaging</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-[#000000]">—</span>
                      <span>Flawless collector-grade finish, swing tags, and garment bag</span>
                    </li>
                  </ul>
                </div>
                <div className="pt-5 mt-auto">
                  <button
                    type="button"
                    onClick={() => navigate('/shop?quality=master')}
                    className="kv-btn-label h-[44px] w-full rounded-full bg-[#f5f5f7] text-[#000000] hover:bg-[#1d1d1f] hover:text-[#ffffff] transition-colors cursor-pointer"
                  >
                    Choose showroom
                  </button>
                </div>
              </div>
              </details>
            </div>
          </div>
        </div>
      </section>

      {/* BEGIN: CommunityReviewsSection (COMMUNITY DISPATCH & REVIEWS — Horizontal Marquee) */}
      <section className="py-10 sm:py-12 lg:py-16 bg-[#ffffff] text-[#000000] scroll-mt-24 kv-section" id="reviews">
        <TestimonialsSection
          data={{
            kicker: '08 — Collector Dispatch',
            title: 'What fans say',
            subtitle: 'Verified collector dispatches across Europe and India.',
            rows: [
              {
                id: 'kitverse-dispatches-1',
                speed: '36s',
                direction: 'left',
                testimonials: [
                  {
                    id: 'rev-marcus',
                    quote: 'The showroom grade looks identical to the one on the pitch. Very impressed.',
                    authorName: 'Marcus N.',
                    authorTitle: 'London, UK · Showroom Grade',
                    rating: '5.0',
                    initials: 'MN',
                  },
                  {
                    id: 'rev-tomas',
                    quote: 'The fit is exactly right and the crest is crisp. Worth every rupee.',
                    authorName: 'Tomas R.',
                    authorTitle: 'Madrid, ES · Athletic Grade',
                    rating: '5.0',
                    initials: 'TR',
                  },
                  {
                    id: 'rev-amrit',
                    quote: 'Fabric feels light on match day. Delivery was fast and packaging was careful.',
                    authorName: 'Amrit S.',
                    authorTitle: 'Kochi, IN · Original Grade',
                    rating: '5.0',
                    initials: 'AS',
                  },
                ],
              },
            ],
          }}
        />
        </section>
      </main>

      {/* BEGIN: Cinematic Curtain-Reveal Footer */}
      <CinematicFooter onSubscribe={() => showToast('Subscribed to drop dispatches')} />

      {/* QUICK PRODUCT DETAIL MODAL */}
      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          cart={cart}
          onClose={() => setSelectedProduct(null)}
          onAdd={(prod, size, qty) => handleQuickAdd(prod, size, null, qty)}
        />
      )}

      {/* CART DRAWER */}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />

    </div>
  );

}
