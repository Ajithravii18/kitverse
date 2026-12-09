'use client';

import { useScroll, useTransform, motion, MotionValue } from 'motion/react';
import React, { useRef, forwardRef } from 'react';

interface SectionProps {
  scrollYProgress: MotionValue<number>;
  children?: React.ReactNode;
  shouldReduceMotion?: boolean;
}

export const HeroScrollSection1: React.FC<SectionProps> = ({
  scrollYProgress,
  children,
  shouldReduceMotion = false,
}) => {
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.94]);
  const rotate = useTransform(scrollYProgress, [0, 1], [0, -1.5]);
  const opacity = useTransform(scrollYProgress, [0, 0.85, 1], [1, 0.85, 0.4]);

  return (
    <motion.div
      style={shouldReduceMotion ? undefined : { scale, rotate, opacity }}
      className="sticky top-[64px] z-0 -mx-6 px-6 origin-center will-change-transform bg-[#ffffff] border-y border-[#ecece8]"
    >
      {children}
    </motion.div>
  );
};

export const HeroScrollSection2: React.FC<SectionProps> = ({
  scrollYProgress,
  children,
  shouldReduceMotion = false,
}) => {
  const scale = useTransform(scrollYProgress, [0, 1], [0.92, 1]);
  const rotate = useTransform(scrollYProgress, [0, 1], [2.5, 0]);
  const y = useTransform(scrollYProgress, [0, 1], [24, 0]);

  return (
    <motion.div
      style={shouldReduceMotion ? undefined : { scale, rotate, y }}
      className="relative z-10 origin-center will-change-transform bg-[#ffffff] rounded-t-[20px] shadow-[0_-12px_36px_rgba(0,0,0,0.06)]"
    >
      {children}
    </motion.div>
  );
};

export interface HeroScrollAnimationProps {
  section1: React.ReactNode;
  section2: React.ReactNode;
  shouldReduceMotion?: boolean;
  className?: string;
}

const HeroScrollAnimation = forwardRef<HTMLDivElement, HeroScrollAnimationProps>(
  ({ section1, section2, shouldReduceMotion = false, className = '' }, _ref) => {
    const container = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({
      target: container,
      offset: ['start end', 'end 85%'],
    });

    return (
      <div
        ref={container}
        className={`relative z-30 bg-[#f4f4f1] overflow-x-clip ${className}`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(17,17,17,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(17,17,17,0.04)_1px,transparent_1px)] bg-[size:54px_54px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]"
        />
        <HeroScrollSection1
          scrollYProgress={scrollYProgress}
          shouldReduceMotion={shouldReduceMotion}
        >
          {section1}
        </HeroScrollSection1>
        <HeroScrollSection2
          scrollYProgress={scrollYProgress}
          shouldReduceMotion={shouldReduceMotion}
        >
          {section2}
        </HeroScrollSection2>
      </div>
    );
  }
);

HeroScrollAnimation.displayName = 'HeroScrollAnimation';

export default HeroScrollAnimation;
