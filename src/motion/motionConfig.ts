import { useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let gsapRegistered = false;

export function ensureGsapRegistered(): void {
  if (typeof window === 'undefined' || gsapRegistered) return;
  gsap.registerPlugin(ScrollTrigger);
  gsapRegistered = true;
}

export const SEEK_MOTION = {
  easeSettle: 'power3.out',
  easeRestrained: 'power2.out',
  easeBalanced: 'power2.inOut',
  easeOrganic: 'sine.inOut',
  easeCrisp: 'cubic-bezier(0.16, 1, 0.3, 1)',
  pageTransitionSec: 0.24,
  textRevealSec: 0.72,
  largeEntranceSec: 0.95,
  sectionTransitionSec: 1.05,
  hoverSec: 0.28,
  staggerSec: 0.08,
} as const;

export interface ZeroGravityProfile {
  yAmp: number;
  xAmp: number;
  rotZ: number;
  rotX: number;
  rotY: number;
  scaleDelta: number;
  duration: number;
  delay: number;
  depthZ: number;
}

/**
 * Distinct organic zero-gravity profiles so floating SEEK elements
 * drift independently with varied speeds, directions, phases, and Z-depths.
 */
export const ZERO_GRAVITY_PROFILES: ZeroGravityProfile[] = [
  {
    yAmp: 12,
    xAmp: 6,
    rotZ: 1.4,
    rotX: 1.6,
    rotY: -1.8,
    scaleDelta: 0.008,
    duration: 6.4,
    delay: 0.0,
    depthZ: 34,
  },
  {
    yAmp: -15,
    xAmp: 8,
    rotZ: -1.6,
    rotX: -1.4,
    rotY: 1.5,
    scaleDelta: 0.009,
    duration: 7.8,
    delay: 0.7,
    depthZ: 48,
  },
  {
    yAmp: 10,
    xAmp: -7,
    rotZ: 1.2,
    rotX: 1.2,
    rotY: 1.4,
    scaleDelta: 0.007,
    duration: 8.6,
    delay: 1.3,
    depthZ: 22,
  },
  {
    yAmp: -11,
    xAmp: -5,
    rotZ: -1.3,
    rotX: 1.5,
    rotY: -1.2,
    scaleDelta: 0.008,
    duration: 6.9,
    delay: 0.4,
    depthZ: 30,
  },
  {
    yAmp: 16,
    xAmp: 5,
    rotZ: 1.8,
    rotX: -1.3,
    rotY: 1.6,
    scaleDelta: 0.009,
    duration: 9.1,
    delay: 1.8,
    depthZ: 42,
  },
  {
    yAmp: -13,
    xAmp: 9,
    rotZ: -1.1,
    rotX: 1.4,
    rotY: -1.5,
    scaleDelta: 0.007,
    duration: 7.3,
    delay: 1.1,
    depthZ: 26,
  },
  {
    yAmp: 14,
    xAmp: -6,
    rotZ: 1.5,
    rotX: -1.6,
    rotY: 1.3,
    scaleDelta: 0.01,
    duration: 8.2,
    delay: 0.9,
    depthZ: 52,
  },
];

export type ViewportMotionTier = 'desktop' | 'tablet' | 'mobile';

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

export function useViewportMotionTier(): ViewportMotionTier {
  const [tier, setTier] = useState<ViewportMotionTier>(() => {
    if (typeof window === 'undefined') return 'desktop';
    if (window.innerWidth >= 1024) return 'desktop';
    if (window.innerWidth >= 640) return 'tablet';
    return 'mobile';
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const update = () => {
      if (window.innerWidth >= 1024) setTier('desktop');
      else if (window.innerWidth >= 640) setTier('tablet');
      else setTier('mobile');
    };
    update();
    window.addEventListener('resize', update, { passive: true });
    return () => window.removeEventListener('resize', update);
  }, []);

  return tier;
}

export function useIsFinePointer(): boolean {
  const [fine, setFine] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    return window.matchMedia('(pointer: fine)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(pointer: fine)');
    const onChange = () => setFine(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return fine;
}

