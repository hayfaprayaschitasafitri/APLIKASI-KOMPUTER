import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  usePrefersReducedMotion,
  useViewportMotionTier,
} from '../../motion/motionConfig';

/**
 * Restrained desktop pointer halo that tracks pointer movement with smooth damping
 * and gently expands over interactive targets without ever blocking clicks or hiding the native cursor.
 */
export const PointerFollower: React.FC = () => {
  const reducedMotion = usePrefersReducedMotion();
  const tier = useViewportMotionTier();
  const [isFinePointer, setIsFinePointer] = useState(false);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(pointer: fine)');
    const update = () => setIsFinePointer(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const enabled = isFinePointer && tier !== 'mobile' && !reducedMotion;

  useEffect(() => {
    if (!enabled) return;
    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!ring || !dot) return;

    gsap.set([ring, dot], { xPercent: -50, yPercent: -50, opacity: 0 });

    const ringX = gsap.quickTo(ring, 'x', { duration: 0.28, ease: 'power3.out' });
    const ringY = gsap.quickTo(ring, 'y', { duration: 0.28, ease: 'power3.out' });
    const ringScale = gsap.quickTo(ring, 'scale', {
      duration: 0.24,
      ease: 'power2.out',
    });
    const dotX = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power2.out' });
    const dotY = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power2.out' });

    let visible = false;
    let isInteractive = false;

    const handleMove = (e: MouseEvent) => {
      if (!visible) {
        visible = true;
        gsap.to([ring, dot], { opacity: 1, duration: 0.2, overwrite: 'auto' });
      }
      ringX(e.clientX);
      ringY(e.clientY);
      dotX(e.clientX);
      dotY(e.clientY);

      const target = e.target as HTMLElement | null;
      const interactiveEl = target?.closest(
        'a, button, [role="button"], label.seek-rec-card, [data-cursor="interactive"]'
      );
      const nextInteractive = Boolean(interactiveEl);
      if (nextInteractive !== isInteractive) {
        isInteractive = nextInteractive;
        ringScale(isInteractive ? 1.85 : 1);
        gsap.to(ring, {
          borderColor: isInteractive
            ? 'rgba(20, 45, 78, 0.45)'
            : 'rgba(167, 199, 231, 0.72)',
          backgroundColor: isInteractive
            ? 'rgba(167, 199, 231, 0.14)'
            : 'rgba(238, 245, 251, 0.04)',
          duration: 0.22,
          overwrite: 'auto',
        });
        gsap.to(dot, {
          scale: isInteractive ? 0.55 : 1,
          duration: 0.2,
          overwrite: 'auto',
        });
      }
    };

    const handleDown = () => {
      ringScale(isInteractive ? 1.45 : 0.8);
    };

    const handleUp = () => {
      ringScale(isInteractive ? 1.85 : 1);
    };

    const handleLeave = () => {
      visible = false;
      gsap.to([ring, dot], { opacity: 0, duration: 0.2, overwrite: 'auto' });
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('mousedown', handleDown, { passive: true });
    window.addEventListener('mouseup', handleUp, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-[90] overflow-hidden"
    >
      <div
        ref={ringRef}
        className="fixed top-0 left-0 h-7 w-7 rounded-full border border-[#A7C7E7]/75"
        style={{ opacity: 0 }}
      />
      <div
        ref={dotRef}
        className="fixed top-0 left-0 h-1.5 w-1.5 rounded-full bg-[#142D4E]/65"
        style={{ opacity: 0 }}
      />
    </div>
  );
};
