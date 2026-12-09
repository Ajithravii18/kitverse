'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useTransform, MotionValue } from 'motion/react';

interface StackCardProps {
  index: number;
  total: number;
  progress: MotionValue<number>;
  shouldReduceMotion: boolean;
  children: React.ReactNode;
}

const StackCard: React.FC<StackCardProps> = ({
  index,
  total,
  progress,
  shouldReduceMotion,
  children,
}) => {
  const isLast = index === total - 1;
  const targetScale = 1 - (total - index) * 0.04;
  const rangeStart = index / (total + 0.5);
  const scale = useTransform(progress, [rangeStart, 1], [1, targetScale]);

  if (isLast) {
    return (
      <div
        className="relative bg-[#ffffff] rounded-t-[20px] shadow-[0_-10px_32px_rgba(0,0,0,0.04)]"
        style={{ zIndex: 10 + index }}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      className="lg:sticky will-change-transform"
      style={{
        top: `${64 + index * 14}px`,
        zIndex: 10 + index,
      }}
    >
      <motion.div
        style={shouldReduceMotion ? undefined : { scale }}
        className="origin-top bg-[#ffffff] rounded-t-[20px] shadow-[0_-10px_32px_rgba(0,0,0,0.04)] will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
};

export interface SmoothScrollStackProps {
  sections: React.ReactNode[];
  shouldReduceMotion?: boolean;
  className?: string;
}

/**
 * UI Layouts 3-section SmoothScroll sticky-stacking transition:
 * Each section sticks cleanly below the navbar and scales down progressively
 * as the next section scrolls up and stacks over it.
 */
const SmoothScrollStack: React.FC<SmoothScrollStackProps> = ({
  sections,
  shouldReduceMotion = false,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 64px', 'end 64px'],
  });

  return (
    <div
      ref={containerRef}
      className={`relative z-30 bg-[#ffffff] overflow-x-clip ${className}`}
    >
      {sections.map((section, index) => (
        <StackCard
          key={index}
          index={index}
          total={sections.length}
          progress={scrollYProgress}
          shouldReduceMotion={shouldReduceMotion}
        >
          {section}
        </StackCard>
      ))}
    </div>
  );
};

export default SmoothScrollStack;
