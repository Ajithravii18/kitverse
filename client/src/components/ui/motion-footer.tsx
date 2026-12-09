"use client";

import * as React from "react";
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export type MagneticButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  React.AnchorHTMLAttributes<HTMLAnchorElement> & {
    as?: React.ElementType;
    to?: string;
  };

export const MagneticButton = React.forwardRef<HTMLElement, MagneticButtonProps>(
  ({ className, children, as: Component = "button", ...props }, forwardedRef) => {
    const localRef = useRef<HTMLElement>(null);

    useEffect(() => {
      if (typeof window === "undefined") return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const element = localRef.current;
      if (!element) return;

      const ctx = gsap.context(() => {
        const handleMouseMove = (e: MouseEvent) => {
          const rect = element.getBoundingClientRect();
          const h = rect.width / 2;
          const w = rect.height / 2;
          const x = e.clientX - rect.left - h;
          const y = e.clientY - rect.top - w;

          gsap.to(element, {
            x: x * 0.3,
            y: y * 0.3,
            scale: 1.03,
            ease: "power2.out",
            duration: 0.35,
          });
        };

        const handleMouseLeave = () => {
          gsap.to(element, {
            x: 0,
            y: 0,
            scale: 1,
            ease: "elastic.out(1, 0.35)",
            duration: 0.9,
          });
        };

        element.addEventListener("mousemove", handleMouseMove as EventListener);
        element.addEventListener("mouseleave", handleMouseLeave);

        return () => {
          element.removeEventListener("mousemove", handleMouseMove as EventListener);
          element.removeEventListener("mouseleave", handleMouseLeave);
        };
      }, element);

      return () => ctx.revert();
    }, []);

    return (
      <Component
        ref={(node: HTMLElement) => {
          (localRef as React.MutableRefObject<HTMLElement | null>).current = node;
          if (typeof forwardedRef === "function") forwardedRef(node);
          else if (forwardedRef) (forwardedRef as React.MutableRefObject<HTMLElement | null>).current = node;
        }}
        className={cn("cursor-pointer", className)}
        {...props}
      >
        {children}
      </Component>
    );
  }
);
MagneticButton.displayName = "MagneticButton";

interface CinematicFooterProps {
  onSubscribe?: (email: string) => void;
}

export function CinematicFooter({ onSubscribe }: CinematicFooterProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const giantTextRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const [isCompactFooter, setIsCompactFooter] = React.useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 640px)").matches
  );

  useEffect(() => {
    const compactQuery = window.matchMedia("(max-width: 640px)");
    const updateViewport = (event: MediaQueryListEvent) => setIsCompactFooter(event.matches);
    compactQuery.addEventListener("change", updateViewport);
    return () => compactQuery.removeEventListener("change", updateViewport);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!wrapperRef.current) return;
    if (isCompactFooter) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        giantTextRef.current,
        { y: "8vh", scale: 0.88, opacity: 0 },
        {
          y: "0vh",
          scale: 1,
          opacity: 1,
          ease: "power1.out",
          scrollTrigger: {
            trigger: wrapperRef.current,
            start: "top 85%",
            end: "bottom bottom",
            scrub: 0.45,
          },
        }
      );

      gsap.fromTo(
        [gridRef.current, bottomRef.current],
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: {
            trigger: wrapperRef.current,
            start: "top 75%",
            end: "bottom bottom",
            scrub: 0.45,
          },
        }
      );
    }, wrapperRef);

    return () => ctx.revert();
  }, [isCompactFooter]);

  return (
    <div
      ref={wrapperRef}
      className="relative min-h-[520px] lg:h-[460px] w-full"
      style={{ clipPath: "polygon(0% 0, 100% 0%, 100% 100%, 0 100%)" }}
    >
      <footer
        data-purpose="site-footer"
        className="lg:fixed lg:bottom-0 lg:left-0 flex lg:h-[460px] w-full flex-col justify-between overflow-hidden bg-[#000000] text-[#a3a3a3] pt-12 sm:pt-16 pb-8 sm:pb-10 rounded-t-[22px] md:rounded-t-[36px] kv-footer kv-dark-surface"
      >
        {/* Subtle Giant KITVERSE Parallax Wordmark */}
        <div
          ref={giantTextRef}
          aria-hidden="true"
          className="font-condensed text-[22vw] leading-[0.78] font-black tracking-[-0.03em] text-[#ffffff]/[0.035] absolute -bottom-[2vh] left-1/2 -translate-x-1/2 whitespace-nowrap z-0 pointer-events-none select-none uppercase"
        >
          KITVERSE
        </div>

        <div className="relative z-10 max-w-[1200px] w-full mx-auto px-6 flex-1 flex flex-col justify-between">
          <div
            ref={gridRef}
            className="kv-footer-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.35fr_1.75fr_1fr_1fr_1fr_1fr] gap-8 lg:gap-6 pb-10 sm:pb-12 border-b border-[#ffffff]/12"
          >
            <div className="kv-footer-brand pr-2">
              <Link className="font-condensed text-[26px] font-extrabold uppercase tracking-[-0.02em] text-[#ffffff] block mb-3 sm:mb-4" to="/">
                KITVERSE
              </Link>
              <p className="text-[14px] text-[#a3a3a3] leading-relaxed mb-4 sm:mb-6 max-w-xs">
                Authentic and fan-grade football kits, released in limited drops from the clubs you follow.
              </p>
              <div className="flex items-center gap-2.5 text-[12px] uppercase tracking-[0.1em] text-[#a3a3a3] whitespace-nowrap">
                <span>Est. 2026</span>
                <span>·</span>
                <span>Matchday Archive</span>
              </div>
            </div>

            <div className="kv-footer-newsletter pr-2">
              <span className="text-[12px] uppercase tracking-[0.1em] text-[#ffffff] font-semibold block mb-2.5">
                Join the Archive
              </span>
              <p className="text-[14px] text-[#a3a3a3] leading-relaxed mb-3 sm:mb-4">
                First-look alerts for limited drops, matchday codes, and prototype restocks.
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const input = e.currentTarget.elements.namedItem("email") as HTMLInputElement | null;
                  onSubscribe?.(input?.value || "");
                }}
                className="flex items-center gap-3 w-full"
              >
                <input
                  type="email"
                  name="email"
                  aria-label="Email address"
                  autoComplete="email"
                  required
                  placeholder="Enter email…"
                  className="w-full bg-transparent border-0 border-b border-[#ffffff]/35 px-0 h-[44px] rounded-none text-[14px] text-[#ffffff] placeholder-[#8c8c8c] focus:border-[#ffffff] transition-colors"
                />
                <MagneticButton
                  as="button"
                  type="submit"
                  className="h-[40px] px-6 bg-[#ffffff] text-[#090d16] text-[13px] font-medium rounded-[24px] hover:bg-[#e5e5e5] transition-colors whitespace-nowrap"
                >
                  Join
                </MagneticButton>
              </form>
            </div>

            <details open={!isCompactFooter} className="kv-footer-links flex flex-col gap-2.5 text-[14px]">
              <summary className="kv-footer-summary font-semibold text-[12px] uppercase tracking-[0.1em] text-[#ffffff] mb-1">
                Shop <span aria-hidden="true">+</span>
              </summary>
              <div className="kv-footer-link-list flex flex-col gap-2.5">
                <a className="text-[#a3a3a3] hover:text-[#ffffff] transition-colors py-0.5" href="#featured-kits">New Season</a>
                <a className="text-[#a3a3a3] hover:text-[#ffffff] transition-colors py-0.5" href="#shop-by-category">First Copy</a>
                <a className="text-[#a3a3a3] hover:text-[#ffffff] transition-colors py-0.5" href="#match-shorts">Match Shorts</a>
                <a className="text-[#a3a3a3] hover:text-[#ffffff] transition-colors py-0.5" href="#track-pants">Track Pants</a>
                <a className="text-[#a3a3a3] hover:text-[#ffffff] transition-colors py-0.5" href="#quality-grades">Player Version</a>
              </div>
            </details>

            <details open={!isCompactFooter} className="kv-footer-links flex flex-col gap-2.5 text-[14px]">
              <summary className="kv-footer-summary font-semibold text-[12px] uppercase tracking-[0.1em] text-[#ffffff] mb-1">
                Clubs <span aria-hidden="true">+</span>
              </summary>
              <div className="kv-footer-link-list flex flex-col gap-2.5">
                <Link className="text-[#a3a3a3] hover:text-[#ffffff] transition-colors py-0.5" to="/shop?q=Premier+League">Premier League</Link>
                <Link className="text-[#a3a3a3] hover:text-[#ffffff] transition-colors py-0.5" to="/shop?q=La+Liga">La Liga</Link>
                <Link className="text-[#a3a3a3] hover:text-[#ffffff] transition-colors py-0.5" to="/shop?q=Serie+A">Serie A</Link>
                <Link className="text-[#a3a3a3] hover:text-[#ffffff] transition-colors py-0.5" to="/shop?q=Bundesliga">Bundesliga</Link>
                <Link className="text-[#a3a3a3] hover:text-[#ffffff] transition-colors py-0.5" to="/shop?q=National">National Teams</Link>
              </div>
            </details>

            <details open={!isCompactFooter} className="kv-footer-links flex flex-col gap-2.5 text-[14px]">
              <summary className="kv-footer-summary font-semibold text-[12px] uppercase tracking-[0.1em] text-[#ffffff] mb-1">
                Quality <span aria-hidden="true">+</span>
              </summary>
              <div className="kv-footer-link-list flex flex-col gap-2.5">
                <a className="text-[#a3a3a3] hover:text-[#ffffff] transition-colors py-0.5" href="#quality-grades">Grade Guide</a>
                <a className="text-[#a3a3a3] hover:text-[#ffffff] transition-colors py-0.5" href="#quality-grades">Fabric Care</a>
                <a className="text-[#a3a3a3] hover:text-[#ffffff] transition-colors py-0.5" href="#quality-grades">Sizing Guide</a>
                <a className="text-[#a3a3a3] hover:text-[#ffffff] transition-colors py-0.5" href="#quality-grades">Thermo Badging</a>
              </div>
            </details>

            <details open={!isCompactFooter} className="kv-footer-links flex flex-col gap-2.5 text-[14px]">
              <summary className="kv-footer-summary font-semibold text-[12px] uppercase tracking-[0.1em] text-[#ffffff] mb-1">
                Help <span aria-hidden="true">+</span>
              </summary>
              <div className="kv-footer-link-list flex flex-col gap-2.5">
                <Link className="text-[#a3a3a3] hover:text-[#ffffff] transition-colors py-0.5" to="/profile">Delivery Info</Link>
                <Link className="text-[#a3a3a3] hover:text-[#ffffff] transition-colors py-0.5" to="/profile">Returns &amp; Swaps</Link>
                <Link className="text-[#a3a3a3] hover:text-[#ffffff] transition-colors py-0.5" to="/profile">Contact Team</Link>
                <Link className="text-[#a3a3a3] hover:text-[#ffffff] transition-colors py-0.5" to="/shop">Authenticity</Link>
              </div>
            </details>
          </div>

          <div
            ref={bottomRef}
            className="kv-footer-bottom pt-5 sm:pt-7 flex flex-col sm:flex-row items-center justify-between text-[13px] text-[#a3a3a3]"
          >
            <p>© 2026 KITVERSE. All rights reserved.</p>
            <div className="flex gap-5 sm:gap-8 mt-3 sm:mt-0 text-[13px]">
              <Link className="hover:text-[#ffffff] transition-colors" to="/shop">Privacy</Link>
              <Link className="hover:text-[#ffffff] transition-colors" to="/shop">Terms</Link>
              <Link className="hover:text-[#ffffff] transition-colors" to="/profile">Shipping</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
