import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ensureGsapRegistered, usePrefersReducedMotion } from './motionConfig';

interface LenisContextValue {
  scrollToTop: (immediate?: boolean) => void;
  scrollToElement: (el: HTMLElement | null, offset?: number) => void;
  scrollVelocityRef: React.MutableRefObject<number>;
}

const LenisContext = createContext<LenisContextValue | null>(null);

export function useLenisScroll(): LenisContextValue {
  const ctx = useContext(LenisContext);
  const fallbackVel = useRef(0);

  return (
    ctx ?? {
      scrollToTop: (immediate = false) => {
        if (typeof window !== 'undefined') {
          window.scrollTo({ top: 0, behavior: immediate ? 'auto' : 'smooth' });
        }
      },
      scrollToElement: (el) => {
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      },
      scrollVelocityRef: fallbackVel,
    }
  );
}

interface LenisProviderProps {
  children: React.ReactNode;
}

export const LenisProvider: React.FC<LenisProviderProps> = ({ children }) => {
  const reducedMotion = usePrefersReducedMotion();
  const lenisRef = useRef<Lenis | null>(null);
  const scrollVelocityRef = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined' || reducedMotion) {
      lenisRef.current = null;
      scrollVelocityRef.current = 0;
      return;
    }

    ensureGsapRegistered();

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.1,
      autoRaf: false,
      prevent: (node) => {
        return Boolean(node.closest('[data-lenis-prevent]'));
      },
    });

    lenisRef.current = lenis;

    const handleScroll = (instance: Lenis) => {
      scrollVelocityRef.current = instance.velocity;
      ScrollTrigger.update();
    };

    lenis.on('scroll', handleScroll);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Ensure ScrollTrigger recalculates cleanly after smooth scroll mount
    const refreshId = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 120);

    return () => {
      window.clearTimeout(refreshId);
      gsap.ticker.remove(tick);
      lenis.off('scroll', handleScroll);
      lenis.destroy();
      lenisRef.current = null;
      scrollVelocityRef.current = 0;
    };
  }, [reducedMotion]);

  const scrollToTop = useCallback(
    (immediate = false) => {
      const lenis = lenisRef.current;
      if (lenis && !reducedMotion) {
        lenis.scrollTo(0, { immediate });
      } else if (typeof window !== 'undefined') {
        window.scrollTo({
          top: 0,
          behavior: immediate || reducedMotion ? 'auto' : 'smooth',
        });
      }
    },
    [reducedMotion]
  );

  const scrollToElement = useCallback(
    (el: HTMLElement | null, offset = -96) => {
      if (!el) return;
      const lenis = lenisRef.current;
      if (lenis && !reducedMotion) {
        lenis.scrollTo(el, { offset, duration: 1.05 });
      } else {
        el.scrollIntoView({
          behavior: reducedMotion ? 'auto' : 'smooth',
          block: 'center',
        });
      }
    },
    [reducedMotion]
  );

  const value = useMemo<LenisContextValue>(
    () => ({
      scrollToTop,
      scrollToElement,
      scrollVelocityRef,
    }),
    [scrollToTop, scrollToElement]
  );

  return <LenisContext.Provider value={value}>{children}</LenisContext.Provider>;
};
