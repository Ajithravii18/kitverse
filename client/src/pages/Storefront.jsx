import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import useBag from '../useBag.js';
import { addItem } from '../../../shared/inventory.js';
import CartDrawer from '../components/CartDrawer.jsx';
import ProductDetailModal from '../components/ProductDetailModal.jsx';
import {
  FEATURED_KITS,
  PROTOTYPE_KITS,
  SHORTS,
  TRACK_PANTS,
  TEAMS,
  PRODUCT_CATEGORIES,
} from '../data/storefront.js';
import '../morrow-landing.css';

gsap.registerPlugin(ScrollTrigger, SplitText);

const NAV_ITEMS = [
  { label: 'Home', num: '01', href: '#top' },
  { label: 'Shop', num: '02', to: '/shop' },
  { label: 'Process', num: '03', href: '#why-kitverse' },
  { label: '26/27 Kits', num: '04', href: '#archive' },
  { label: 'Grades', num: '05', href: '#quality-grades' },
];

const LOOKBOOK = [
  {
    id: 'launch',
    src: '/images/hero/liverpool-launch.jpg',
    alt: 'Three models in matchday shirts photographed for a studio campaign',
    label: 'The launch film',
    meta: 'Terrace campaign — studio 01',
  },
  {
    id: 'hanger',
    src: '/images/hero/real-madrid-26-27-hanger.jpg',
    alt: 'A football shirt hanging against a neon-lit concrete wall',
    label: 'The hanger study',
    meta: 'Atelier study — neon light',
  },
  {
    id: 'terrace',
    src: '/images/hero/kitverse-stitch-lookbook.jpg',
    alt: 'A terrace editorial with three models in matchday shirts',
    label: 'The terrace edit',
    meta: 'KITVERSE stitch — 26.27',
  },
  {
    id: 'plinth',
    src: '/images/hero/barca-26-27-plinth.jpg',
    alt: 'A football shirt displayed on a plinth under a strip light',
    label: 'The plinth study',
    meta: 'Archive object — studio 26',
  },
];

const QUALITY_GRADES = [
  {
    index: '01',
    name: 'Original',
    sub: 'For fans · Daily terrace',
    tag: '',
    cardClass: '',
    points: [
      'Relaxed streetwear drape',
      'Woven heritage badge',
      'Breathable everyday weave',
      'Ships in 2–4 working days',
    ],
    cta: 'Choose original',
    link: '/shop?quality=fan',
  },
  {
    index: '02',
    name: 'Athletic',
    sub: 'Pro match issue',
    tag: '',
    cardClass: 'mrw-grade-card--mid',
    points: [
      'Athletic aerodynamic taper',
      'Laser-cut ventilation',
      'Ultra-lightweight match fabric',
      'Heat-pressed match crest',
      'Studio-inspected seams',
    ],
    cta: 'Choose athletic',
    link: '/shop?quality=player',
  },
  {
    index: '03',
    name: 'Showroom',
    sub: 'For collectors · Collector spec',
    tag: 'Most chosen',
    cardClass: 'mrw-grade-card--black',
    points: [
      '1:1 stadium showroom detailing',
      'High-density embroidered crest',
      'Authentic woven patches',
      'Custom heat-pressed name & number',
      'Individually inspected',
      'Archival dust-bag packaging',
    ],
    cta: 'Choose showroom',
    link: '/shop?quality=master',
  },
];

const REVIEWS = [
  {
    quote: 'The showroom grade looks identical to the one on the pitch. Very impressed.',
    name: 'Marcus N.',
    meta: 'London, UK · Showroom grade',
  },
  {
    quote: 'The fit is exactly right and the crest is crisp. Worth every rupee.',
    name: 'Tomas R.',
    meta: 'Madrid, ES · Athletic grade',
  },
  {
    quote: 'Fabric feels light on match day. Delivery was fast and packaging was careful.',
    name: 'Amrit S.',
    meta: 'Kochi, IN · Original grade',
  },
];

const SEARCH_TERMS = ['Barcelona', 'Real Madrid', 'Arsenal', 'Match shorts', 'Retro', '26/27'];

function ArrowUpRight() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <path d="M4 12 12 4M5.5 4H12v6.5" strokeLinecap="square" />
    </svg>
  );
}

function SunMark() {
  return (
    <svg className="mrw-brand-mark" viewBox="0 0 28 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M2 14h24" />
      <path d="M6 14a8 8 0 0 1 16 0" />
      <path d="M14 2v3M5 6l2 2M23 6l-2 2" />
    </svg>
  );
}

function HeartIcon({ filled = false }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M8 13.2S2.7 10 2.7 6.4A3 3 0 0 1 8 4.6a3 3 0 0 1 5.3 1.8C13.3 10 8 13.2 8 13.2Z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ScrubText({ text, className = '' }) {
  return (
    <p className={`mrw-high-text ${className}`} data-no-split-mask>
      {text}
    </p>
  );
}

function MaskedTitle({ text }) {
  const words = useMemo(() => text.split(' '), [text]);
  return (
    <h2 className="mrw-sec-title" data-no-split-mask aria-label={text}>
      {words.map((word, idx) => (
        <React.Fragment key={`${word}-${idx}`}>
          <span className="mrw-word-mask" aria-hidden="true">
            <span className="mrw-word-inner">{word}</span>
          </span>
          {idx < words.length - 1 ? ' ' : ''}
        </React.Fragment>
      ))}
    </h2>
  );
}

function SectionHead({ ruleLeft, ruleRight, title, description, action }) {
  return (
    <>
      <div className="mrw-section-rule">
        <span>{ruleLeft}</span>
        <span>{ruleRight}</span>
      </div>
      <div className="mrw-sec-head">
        <MaskedTitle text={title} />
        {description ? <p className="mrw-sec-desc mrw-aos">{description}</p> : <span />}
        {action ? <div className="mrw-aos" style={{ '--aos-delay': '120ms' }}>{action}</div> : null}
      </div>
    </>
  );
}

export default function Storefront() {
  const { cart, setCart } = useBag();
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [wishlist, setWishlist] = useState([]);
  const [toastMessage, setToastMessage] = useState('');
  const [showStickyNav, setShowStickyNav] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(!reducedMotion);
  const [filmPlaying, setFilmPlaying] = useState(!reducedMotion);
  const [visibleTeamCount, setVisibleTeamCount] = useState(() =>
    window.matchMedia('(max-width: 760px)').matches ? 6 : 12
  );

  const pageRef = useRef(null);
  const heroVideoRef = useRef(null);
  const filmVideoRef = useRef(null);
  const searchInputRef = useRef(null);

  const cartCount = useMemo(
    () => cart.reduce((total, item) => total + (item.qty || 0), 0),
    [cart]
  );

  const initialTeamCount = () =>
    window.matchMedia('(max-width: 760px)').matches ? 6 : 12;
  const visibleTeams = TEAMS.slice(0, visibleTeamCount);
  const hasMoreTeams = visibleTeamCount < TEAMS.length;

  const showToast = (msg) => setToastMessage(msg);

  useEffect(() => {
    if (!toastMessage) return;
    const id = window.setTimeout(() => setToastMessage(''), 2800);
    return () => window.clearTimeout(id);
  }, [toastMessage]);

  useEffect(() => {
    const onScroll = () => setShowStickyNav(window.scrollY > window.innerHeight * 0.72);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!isSearchOpen) return;
    const id = window.setTimeout(() => searchInputRef.current?.focus(), 60);
    return () => window.clearTimeout(id);
  }, [isSearchOpen]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // GSAP ScrollTrigger: Hero entrance + Rule draws + High-Text scrub + Batch card reveals
  useLayoutEffect(() => {
    if (reducedMotion || !pageRef.current) return undefined;

    const splitCleanups = [];
    let cancelled = false;
    const ctx = gsap.context(() => {
      // Hero landing choreography
      gsap.from('.mrw-hero-media', {
        scale: 1.09,
        duration: 1.45,
        ease: 'power3.out',
      });
      gsap.from('.mrw-hero .mrw-nav', {
        y: -18,
        opacity: 0,
        duration: 0.85,
        delay: 0.15,
        ease: 'power3.out',
      });
      gsap.from('.mrw-hero-meta', {
        y: 16,
        opacity: 0,
        duration: 0.8,
        delay: 0.35,
        ease: 'power3.out',
      });

      // Scroll progress bar
      gsap.to('.mrw-progress-bar', {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: pageRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
        },
      });

      // Animated hairline rule draw on scroll
      gsap.utils.toArray('.mrw-section-rule').forEach((rule) => {
        gsap.fromTo(
          rule,
          { '--rule-scale': 0 },
          {
            '--rule-scale': 1,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: rule,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });

      // Masked word reveals for all section titles
      gsap.utils.toArray('.mrw-sec-title').forEach((titleEl) => {
        const words = titleEl.querySelectorAll('.mrw-word-inner');
        if (!words.length) return;
        gsap.fromTo(
          words,
          { yPercent: 110 },
          {
            yPercent: 0,
            duration: 0.8,
            stagger: 0.04,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: titleEl,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });

      // Subtle parallax on process film media
      gsap.fromTo(
        '.mrw-about-media video',
        { yPercent: -5 },
        {
          yPercent: 5,
          ease: 'none',
          scrollTrigger: {
            trigger: '.mrw-about-media',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );

      // Editorial section head reveal
      gsap.utils.toArray('.mrw-sec-head').forEach((head) => {
        gsap.from(head, {
          y: 26,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: head,
            start: 'top 86%',
            once: true,
          },
        });
      });

      // Line-by-line masked font reveal (Morrow recording 00:01–00:02)
      const runSplits = () => {
        if (cancelled) return;
        gsap.utils.toArray('.mrw-high-text').forEach((block) => {
          if (block.dataset.lineSplit === '1') return;
          block.dataset.lineSplit = '1';
          const split = SplitText.create(block, {
            type: 'lines',
            linesClass: 'mrw-line-inner',
          });
          if (!split.lines?.length) return;
          split.lines.forEach((line) => {
            const mask = document.createElement('span');
            mask.className = 'mrw-line-mask';
            line.parentNode.insertBefore(mask, line);
            mask.appendChild(line);
          });
          gsap.fromTo(
            split.lines,
            { yPercent: 110 },
            {
              yPercent: 0,
              duration: 0.9,
              stagger: 0.09,
              ease: 'power3.out',
              clearProps: 'transform',
              scrollTrigger: {
                trigger: block,
                start: 'top 86%',
                once: true,
              },
            }
          );
          splitCleanups.push(() => {
            split.revert();
            delete block.dataset.lineSplit;
          });
        });
        ScrollTrigger.refresh();
      };

      if (document.fonts?.ready) {
        document.fonts.ready.then(runSplits);
      } else {
        runSplits();
      }

      // Staggered batch reveals for cards & index rows
      ScrollTrigger.batch(
        '.mrw-product-card, .mrw-cat-row, .mrw-grade-card, .mrw-review-card, .mrw-team-card',
        {
          start: 'top 88%',
          once: true,
          onEnter: (batch) => {
            gsap.from(batch, {
              y: 28,
              opacity: 0,
              duration: 0.72,
              stagger: 0.06,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            });
          },
        }
      );
    }, pageRef);

    return () => {
      cancelled = true;
      splitCleanups.forEach((fn) => fn());
      ctx.revert();
    };
  }, [reducedMotion]);

  // MengTo Animation-On-Scroll (IntersectionObserver)
  useEffect(() => {
    if (!pageRef.current) return undefined;
    const els = Array.from(pageRef.current.querySelectorAll('.mrw-aos'));
    if (!els.length) return undefined;

    if (reducedMotion || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-inview'));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-inview');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -6% 0px' }
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [reducedMotion]);

  // MengTo Gradient Border Flashlight across card groups
  useEffect(() => {
    if (reducedMotion || !pageRef.current) return undefined;
    if (window.matchMedia('(pointer: coarse)').matches) return undefined;

    const cards = () => Array.from(pageRef.current?.querySelectorAll('.mrw-flashlight') || []);
    let rafId = null;
    let lastX = -999;
    let lastY = -999;
    const radius = 260;

    const paint = () => {
      rafId = null;
      const list = cards();
      const rects = list.map((el) => el.getBoundingClientRect());
      list.forEach((el, i) => {
        const r = rects[i];
        const x = lastX - r.left;
        const y = lastY - r.top;
        const dx = Math.max(0, -x, x - r.width);
        const dy = Math.max(0, -y, y - r.height);
        const lit = Math.hypot(dx, dy) < radius;
        el.style.setProperty('--fl-x', `${x}px`);
        el.style.setProperty('--fl-y', `${y}px`);
        el.style.setProperty('--fl-opacity', lit ? '1' : '0');
      });
    };

    const onMove = (e) => {
      lastX = e.clientX;
      lastY = e.clientY;
      if (rafId === null) rafId = window.requestAnimationFrame(paint);
    };

    const onLeave = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      cards().forEach((el) => el.style.setProperty('--fl-opacity', '0'));
    };

    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  const handleToggleWishlist = (product, event) => {
    if (event) event.stopPropagation();
    const exists = wishlist.includes(product.slug);
    setWishlist((current) =>
      exists ? current.filter((slug) => slug !== product.slug) : [...current, product.slug]
    );
    showToast(exists ? 'Removed from wishlist' : `Saved ${product.name} to wishlist`);
  };

  const handleQuickAdd = (product, size = 'M', event) => {
    if (event) event.stopPropagation();
    try {
      setCart(addItem(cart, product, size, 1));
      showToast(`Added ${product.name} (${size}) to bag`);
      setIsCartOpen(true);
    } catch (err) {
      showToast(err.message || 'Item unavailable in that size');
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setIsSearchOpen(false);
    navigate(`/shop?q=${encodeURIComponent(q)}`);
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const email = String(new FormData(form).get('email') || '').trim();
    if (!email) return;
    showToast('You are on the drop list. Watch your inbox.');
    form.reset();
  };

  const toggleHeroVideo = () => {
    const v = heroVideoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().then(() => setVideoPlaying(true)).catch(() => {});
    } else {
      v.pause();
      setVideoPlaying(false);
    }
  };

  const toggleFilmVideo = () => {
    const v = filmVideoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().then(() => setFilmPlaying(true)).catch(() => {});
    } else {
      v.pause();
      setFilmPlaying(false);
    }
  };

  const renderProductCard = (item) => {
    const isWishlisted = wishlist.includes(item.slug);
    return (
      <article className="mrw-product-card" key={item.slug}>
        <div className="mrw-product-img">
          <button
            type="button"
            className="mrw-stage-open"
            onClick={() => setSelectedProduct(item)}
            aria-label={`View ${item.name} ${item.subtitle}`}
          >
            <img
              src={item.image}
              alt={`${item.name} ${item.subtitle}`}
              width="400"
              height="500"
              loading="lazy"
              decoding="async"
            />
          </button>
          {item.badge ? <span className="mrw-stack-badge">{item.badge}</span> : null}
          <button
            type="button"
            className={`mrw-wish-btn ${isWishlisted ? 'is-active' : ''}`}
            onClick={(e) => handleToggleWishlist(item, e)}
            aria-label={isWishlisted ? `Remove ${item.name} from wishlist` : `Save ${item.name} to wishlist`}
            aria-pressed={isWishlisted}
          >
            <HeartIcon filled={isWishlisted} />
          </button>
        </div>

        <div className="mrw-product-info">
          <div>
            <h3 className="mrw-product-name">{item.name}</h3>
            <div className="mrw-product-meta">
              {item.subtitle} — {item.quality}
            </div>
          </div>
          <span className="mrw-product-price">{item.priceDisplay}</span>
        </div>

        <div className="mrw-product-actions">
          <span className="mrw-product-code">{item.code}</span>
          <button
            type="button"
            className="mrw-stack-add"
            onClick={(e) => handleQuickAdd(item, 'M', e)}
          >
            Add +
          </button>
        </div>
      </article>
    );
  };

  const renderNav = (isSticky = false) => (
    <div className="mrw-nav">
      <Link className="mrw-brand" to="/" aria-label="KITVERSE home">
        <SunMark />
        <span>KITVERSE</span>
      </Link>

      <nav className="mrw-nav-links" aria-label={isSticky ? 'Sticky navigation' : 'Primary navigation'}>
        {NAV_ITEMS.map((item) =>
          item.to ? (
            <Link key={item.label} className="mrw-nav-link" to={item.to}>
              {item.label}
              <sup>{item.num}</sup>
            </Link>
          ) : (
            <a key={item.label} className="mrw-nav-link" href={item.href}>
              {item.label}
              <sup>{item.num}</sup>
            </a>
          )
        )}
      </nav>

      <div className="mrw-nav-actions">
        <button type="button" className="mrw-icon-btn" onClick={() => setIsSearchOpen(true)}>
          Search
        </button>
        <button type="button" className="mrw-icon-btn" onClick={() => setIsCartOpen(true)}>
          Bag ({cartCount})
        </button>
        <button
          type="button"
          className="mrw-menu-toggle"
          aria-label="Open menu"
          onClick={() => setIsMobileMenuOpen(true)}
        >
          <span />
          <span />
        </button>
      </div>
    </div>
  );

  return (
    <div className="mrw-page" id="top" ref={pageRef}>
      <div className="mrw-progress" aria-hidden="true">
        <span className="mrw-progress-bar" />
      </div>

      <a className="mrw-skip" href="#main-content">
        Skip to content
      </a>

      {showStickyNav ? (
        <header className="mrw-sticky-header is-visible">{renderNav(true)}</header>
      ) : null}

      <main id="main-content">
        <div className="mrw-hero-stage">
        {/* 1. MORROW HERO SECTION */}
        <section className="mrw-hero" aria-labelledby="mrw-hero-title">
          <h1 id="mrw-hero-title" className="mrw-visually-hidden">
            KITVERSE — matchday kits, isolated and inspected
          </h1>

          <div className="mrw-hero-media">
            {reducedMotion ? (
              <img
                className="mrw-hero-poster"
                src="/images/hero/heatpress-poster.jpg"
                alt=""
                width="1920"
                height="1080"
              />
            ) : (
              <video
                ref={heroVideoRef}
                className="mrw-hero-video"
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                poster="/images/hero/heatpress-poster.jpg"
                aria-hidden="true"
              >
                <source src="/videos/jersey-heatpress.mp4" type="video/mp4" />
              </video>
            )}
            <div className="mrw-hero-scrim" aria-hidden="true" />
          </div>

          {renderNav(false)}

          {!reducedMotion && (
            <button
              type="button"
              className="mrw-hero-pause"
              onClick={toggleHeroVideo}
              aria-label={videoPlaying ? 'Pause hero video' : 'Play hero video'}
            >
              {videoPlaying ? '❚❚' : '▶'}
            </button>
          )}

          <div className="mrw-hero-mid">
            <motion.div
              className="mrw-hero-copy-block"
              initial={reducedMotion ? false : { opacity: 0, y: 24 }}
              animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="mrw-hero-lede">
                Pick your club, choose your grade, <span>and your matchday kit ships heat-pressed from our studio.</span>
              </p>
              <a className="mrw-link-cta mrw-hero-cta" href="#featured-kits">
                <span>Explore Now</span>
                <ArrowUpRight />
              </a>
            </motion.div>
          </div>

          <div className="mrw-hero-bottom">
            <div className="mrw-hero-meta">
              <span className="mrw-hero-year">2026</span>
              <div className="mrw-hero-tags">
                <span>
                  <i>01/</i> Matchday
                </span>
                <span>Heat-Pressed</span>
                <span>Archive</span>
              </div>
            </div>

            <div className="mrw-hero-wordmark" aria-hidden="true">
              {'KITVERSE'.split('').map((char, i) => (
                <motion.span
                  key={`${char}-${i}`}
                  className="mrw-hero-wordmark-letter"
                  initial={reducedMotion ? false : { y: '105%' }}
                  animate={reducedMotion ? undefined : { y: '0%' }}
                  transition={{
                    duration: 0.85,
                    delay: 0.12 + i * 0.035,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  {char}
                </motion.span>
              ))}
            </div>
          </div>
        </section>

        {/* 2. WHY KITVERSE / PROCESS FILM — White Trapezoid Section + Line-Mask Reveal */}
        <section className="mrw-services" id="why-kitverse">
          <div className="mrw-container">
            <div className="mrw-section-rule">
              <span>01 — Inside the atelier</span>
              <span>KITVERSE / Process film</span>
            </div>

            <div className="mrw-services-intro">
              <div className="mrw-aos">
                <div className="mrw-about-media">
                  <video
                    ref={filmVideoRef}
                    muted
                    loop
                    autoPlay={!reducedMotion}
                    playsInline
                    preload="metadata"
                    poster="/images/hero/heatpress-portrait-poster.jpg"
                    onPlay={() => setFilmPlaying(true)}
                    onPause={() => setFilmPlaying(false)}
                  >
                    <source src="/videos/heatpress-portrait.mp4" type="video/mp4" />
                  </video>
                  <span className="mrw-about-media-badge">148°C · 12 sec · 4 bar</span>
                </div>
                {!reducedMotion && (
                  <button
                    type="button"
                    className="mrw-icon-btn"
                    style={{ marginTop: 12 }}
                    onClick={toggleFilmVideo}
                  >
                    {filmPlaying ? '❚❚ Pause film' : '▶ Play film'}
                  </button>
                )}
              </div>

              <div className="mrw-services-statement">
                <ScrubText
                  dark
                  text="Built in the heat press. We do not drop seasons—we build matchday objects with imported fabric, bonded crests, and a fit that survives the terrace."
                />
                <a className="mrw-link-cta" href="#featured-kits">
                  <span>Shop the process</span>
                  <ArrowUpRight />
                </a>
              </div>
            </div>
          </div>
        </section>
        </div>

        {/* 3. FEATURED KITS — Unified Borderless Product Grid */}
        <section className="mrw-section" id="featured-kits">
          <div className="mrw-container">
            <SectionHead
              ruleLeft="02 — Most demanded"
              ruleRight="2024/25 — Matchday"
              title="Featured kits."
              description="Matchday shirts selected for weave, crest detail, and terrace fit. Every one is inspected before it leaves the studio."
              action={
                <Link className="mrw-link-cta" to="/shop">
                  <span>Shop all kits</span>
                  <ArrowUpRight />
                </Link>
              }
            />

            <div className="mrw-product-grid">
              {FEATURED_KITS.map((item) => renderProductCard(item))}
            </div>
          </div>
        </section>

        {/* 4. INFINITE CLUB MARQUEE */}
        <div className="mrw-marquee mrw-aos" aria-label="Featured clubs and federations">
          <div className="mrw-marquee-track">
            {[...TEAMS.slice(0, 12), ...TEAMS.slice(0, 12)].map((team, idx) => (
              <button
                key={`${team.code}-${idx}`}
                type="button"
                className="mrw-marquee-pill"
                onClick={() => navigate(`/shop?q=${encodeURIComponent(team.name)}`)}
              >
                {team.image ? (
                  <img
                    src={team.image}
                    alt=""
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : null}
                <span>{team.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 5. SILHOUETTES — Numbered Index Rows */}
        <section className="mrw-section" id="silhouettes">
          <div className="mrw-container">
            <SectionHead
              ruleLeft="04 — Index"
              ruleRight="08 entries — 26/27"
              title="Shop by category."
              description="Eight match-grade silhouettes, indexed for the archive."
            />

            <div className="mrw-cat-list">
              {PRODUCT_CATEGORIES.map((category, index) => (
                <button
                  type="button"
                  className="mrw-cat-row"
                  key={category.id}
                  onClick={() => navigate(category.link)}
                >
                  <span className="mrw-cat-idx">{String(index + 1).padStart(2, '0')}</span>
                  <img
                    className="mrw-cat-thumb"
                    src={category.image}
                    alt=""
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.visibility = 'hidden';
                    }}
                  />
                  <span>
                    <span className="mrw-cat-name">{category.name}</span>
                    <span className="mrw-cat-sub">{category.subtitle}</span>
                  </span>
                  <span className="mrw-cat-stat">{category.stat}</span>
                  <ArrowUpRight />
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 7. 26/27 SEASON KITS */}
        <section className="mrw-section" id="archive">
          <div className="mrw-container">
            <SectionHead
              ruleLeft="05 — 26/27 Season"
              ruleRight="New season / first look"
              title="26/27 Season Kits."
              description="Four official 26/27 season releases. Engineered in breathable player-spec weave with club-authentic detailing."
              action={
                <Link className="mrw-link-cta" to="/shop">
                  <span>Shop 26/27 kits</span>
                  <ArrowUpRight />
                </Link>
              }
            />

            <div className="mrw-product-grid">
              {PROTOTYPE_KITS.map((item) => renderProductCard(item))}
            </div>
          </div>
        </section>

        {/* 8. CLUBS & NATIONS */}
        <section className="mrw-section" id="clubs">
          <div className="mrw-container">
            <SectionHead
              ruleLeft="06 — Clubs & nations"
              ruleRight="Choose your team"
              title="Find your crest."
              description="Domestic giants and national federations. New kits are added each season."
            />

            <div className="mrw-teams-grid">
              {visibleTeams.map((team) => (
                <button
                  type="button"
                  className="mrw-team-card mrw-flashlight"
                  key={team.code}
                  onClick={() => navigate(`/shop?q=${encodeURIComponent(team.name)}`)}
                  aria-label={`Shop ${team.name} kits`}
                >
                  {team.image ? (
                    <img
                      src={team.image}
                      alt=""
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.visibility = 'hidden';
                      }}
                    />
                  ) : null}
                  <span className="mrw-team-name">{team.name}</span>
                  <span className="mrw-team-league">{team.league}</span>
                </button>
              ))}
            </div>

            {TEAMS.length > initialTeamCount() ? (
              <div className="mrw-center-cta" style={{ marginTop: 32 }}>
                <button
                  type="button"
                  className="mrw-link-cta"
                  onClick={() =>
                    setVisibleTeamCount(
                      hasMoreTeams ? Math.min(visibleTeamCount + 12, TEAMS.length) : initialTeamCount()
                    )
                  }
                >
                  <span>
                    {hasMoreTeams
                      ? `Show more teams (${TEAMS.length - visibleTeamCount})`
                      : 'Show fewer teams'}
                  </span>
                  <ArrowUpRight />
                </button>
              </div>
            ) : null}
          </div>
        </section>

        {/* 9. BOTTOMS (SHORTS & TRACK PANTS) */}
        <section className="mrw-section" id="bottoms">
          <div className="mrw-container">
            <SectionHead
              ruleLeft="07 — Bottoms"
              ruleRight="Finish the kit"
              title="Shorts & track pants."
              description="Technical bottoms cut from the same matchday cloth as the shirts."
              action={
                <Link className="mrw-link-cta" to="/shop">
                  <span>Shop all bottoms</span>
                  <ArrowUpRight />
                </Link>
              }
            />

            <div style={{ marginBottom: 48 }}>
              <div className="mrw-archive-bar">
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 500, margin: 0 }}>
                  Match shorts
                </h3>
                <Link className="mrw-link-cta" to="/shop?type=shorts">
                  <span>Shop all shorts</span>
                  <ArrowUpRight />
                </Link>
              </div>
              <div className="mrw-product-grid">{SHORTS.map((item) => renderProductCard(item))}</div>
            </div>

            <div>
              <div className="mrw-archive-bar">
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 500, margin: 0 }}>
                  Track pants
                </h3>
                <Link className="mrw-link-cta" to="/shop?type=track-pants">
                  <span>Shop track pants</span>
                  <ArrowUpRight />
                </Link>
              </div>
              <div className="mrw-product-grid">{TRACK_PANTS.map((item) => renderProductCard(item))}</div>
            </div>
          </div>
        </section>

        {/* 10. QUALITY GRADES — Morrow Staggered 3-Column + Inverted Black Card */}
        <section className="mrw-grades" id="quality-grades">
          <div className="mrw-container">
            <SectionHead
              ruleLeft="08 — Engineering specs"
              ruleRight="Choose your grade"
              title="Three ways to wear it."
              description="Every grade is checked before it ships. Pick the one that fits how you wear it."
            />

            <div className="mrw-grades-grid">
              {QUALITY_GRADES.map((grade) => (
                <article key={grade.index} className={`mrw-grade-card mrw-flashlight ${grade.cardClass}`}>
                  <div>
                    <div className="mrw-grade-head">
                      <span>{grade.index}</span>
                      {grade.tag ? (
                        <span className="mrw-grade-tag">{grade.tag}</span>
                      ) : (
                        <span>Checked in studio</span>
                      )}
                    </div>
                    <h3 className="mrw-grade-title">{grade.name}</h3>
                    <p className="mrw-grade-sub">{grade.sub}</p>
                  </div>

                  <ul className="mrw-grade-list">
                    {grade.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>

                  <div>
                    <button
                      type="button"
                      className="mrw-link-cta"
                      onClick={() => navigate(grade.link)}
                    >
                      <span>{grade.cta}</span>
                      <ArrowUpRight />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 11. REVIEWS / DISPATCHES */}
        <section className="mrw-section" id="reviews">
          <div className="mrw-container">
            <SectionHead
              ruleLeft="09 — Collector dispatch"
              ruleRight="5.0 / verified"
              title="What fans say."
              description="Dispatches from the archive. Every review is tied to a shipped order."
            />

            <div className="mrw-reviews-grid">
              {REVIEWS.map((review) => (
                <figure className="mrw-review-card mrw-flashlight" key={review.name}>
                  <span className="mrw-review-stars" aria-label="5 out of 5 stars">
                    ★★★★★
                  </span>
                  <blockquote>“{review.quote}”</blockquote>
                  <figcaption>
                    <span>{review.name}</span>
                    <span>{review.meta}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* 12. NEWSLETTER — High-Text Scroll + Underlined Form */}
        <section className="mrw-section" id="newsletter">
          <div className="mrw-container">
            <div className="mrw-section-rule">
              <span>10 — Drop list</span>
              <span>Early access & archive releases</span>
            </div>

            <div className="mrw-newsletter-grid mrw-aos">
              <div>
                <ScrubText text="Get first access. One email per drop. Early access, restocks, and archive releases." />
              </div>
              <div>
                <form className="mrw-newsletter-form" onSubmit={handleSubscribe}>
                  <label className="mrw-visually-hidden" htmlFor="mrw-newsletter-email">
                    Email address
                  </label>
                  <input
                    id="mrw-newsletter-email"
                    type="email"
                    name="email"
                    placeholder="you@domain.com"
                    autoComplete="email"
                    spellCheck={false}
                    required
                  />
                  <button type="submit" className="mrw-link-cta">
                    <span>Subscribe</span>
                    <ArrowUpRight />
                  </button>
                </form>
                <p style={{ fontSize: 12, color: 'var(--mrw-muted)', marginTop: 12 }}>
                  By subscribing you agree to occasional KITVERSE drop dispatches. Unsubscribe anytime.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 13. MORROW DARK-TO-VERMILION ANGLED FOOTER */}
      <footer className="mrw-footer" id="footer">
        <div className="mrw-container">
          <div className="mrw-footer-top mrw-aos">
            <div>
              <p className="mrw-footer-kicker">Matchday kits, isolated and inspected</p>
              <a className="mrw-footer-email" href="mailto:hello@kitverse.store">
                hello@kitverse.store
              </a>
              <Link className="mrw-link-cta" to="/shop">
                <span>Shop All Kits</span>
                <ArrowUpRight />
              </Link>
            </div>

            <nav className="mrw-footer-nav" aria-label="Footer navigation">
              <a href="#top">
                <span>Home</span>
                <sup>01</sup>
              </a>
              <Link to="/shop">
                <span>Shop</span>
                <sup>02</sup>
              </Link>
              <a href="#why-kitverse">
                <span>The process</span>
                <sup>03</sup>
              </a>
              <a href="#archive">
                <span>26/27 season kits</span>
                <sup>04</sup>
              </a>
              <Link to="/profile">
                <span>Profile</span>
                <sup>05</sup>
              </Link>
            </nav>
          </div>

          <div className="mrw-footer-wordmark mrw-aos" style={{ '--aos-delay': '120ms' }} aria-hidden="true">
            KITVERSE
          </div>

          <div className="mrw-footer-meta">
            <span>© 2026 KITVERSE — Matchday archive</span>
            <span>Kochi, India — shipping worldwide</span>
          </div>
        </div>
      </footer>

      {/* Search Overlay */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            className="mrw-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Search KITVERSE"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="mrw-overlay-inner">
              <div className="mrw-overlay-top">
                <span className="mrw-brand">
                  <SunMark />
                  <span>KITVERSE</span>
                </span>
                <button type="button" className="mrw-close" onClick={() => setIsSearchOpen(false)}>
                  Close
                </button>
              </div>
              <form className="mrw-search-form" onSubmit={handleSearchSubmit}>
                <label className="mrw-visually-hidden" htmlFor="mrw-search-input">
                  Search clubs, seasons, or silhouettes
                </label>
                <input
                  ref={searchInputRef}
                  id="mrw-search-input"
                  name="q"
                  type="search"
                  autoComplete="off"
                  spellCheck={false}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search clubs, seasons, or silhouettes…"
                />
                <button type="submit" className="mrw-close">
                  Search
                </button>
              </form>
              <div className="mrw-search-terms">
                {SEARCH_TERMS.map((term) => (
                  <button
                    key={term}
                    type="button"
                    className="mrw-search-term"
                    onClick={() => {
                      setIsSearchOpen(false);
                      navigate(`/shop?q=${encodeURIComponent(term)}`);
                    }}
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            className="mrw-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="mrw-overlay-inner">
              <div className="mrw-overlay-top">
                <span className="mrw-brand">
                  <SunMark />
                  <span>KITVERSE</span>
                </span>
                <button type="button" className="mrw-close" onClick={() => setIsMobileMenuOpen(false)}>
                  Close
                </button>
              </div>
              <nav className="mrw-footer-nav">
                {NAV_ITEMS.map((item) =>
                  item.to ? (
                    <Link key={item.label} to={item.to} onClick={() => setIsMobileMenuOpen(false)}>
                      <span>{item.label}</span>
                      <sup>{item.num}</sup>
                    </Link>
                  ) : (
                    <a key={item.label} href={item.href} onClick={() => setIsMobileMenuOpen(false)}>
                      <span>{item.label}</span>
                      <sup>{item.num}</sup>
                    </a>
                  )
                )}
                <Link to="/profile" onClick={() => setIsMobileMenuOpen(false)}>
                  <span>Profile</span>
                  <sup>06</sup>
                </Link>
              </nav>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          products={[...FEATURED_KITS, ...PROTOTYPE_KITS, ...SHORTS, ...TRACK_PANTS]}
          cart={cart}
          onSelectRelated={setSelectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAdd={(product, size, qty = 1) => {
            try {
              setCart(addItem(cart, product, size, qty));
              setSelectedProduct(null);
              showToast(`Added ${product.name} (${size}) to bag`);
              setIsCartOpen(true);
            } catch (err) {
              showToast(err.message || 'Item unavailable');
            }
          }}
        />
      )}

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />

      {toastMessage && (
        <div className="mrw-toast" role="status" aria-live="polite">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
