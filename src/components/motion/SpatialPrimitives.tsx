import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  SEEK_MOTION,
  ZERO_GRAVITY_PROFILES,
  ensureGsapRegistered,
  useIsFinePointer,
  usePrefersReducedMotion,
  useViewportMotionTier,
} from '../../motion/motionConfig';

interface CountUpNumberProps {
  value: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
  className?: string;
  duration?: number;
}

/**
 * Counts up smoothly on reveal and tweens dynamically if the underlying value changes.
 */
export const CountUpNumber: React.FC<CountUpNumberProps> = ({
  value,
  decimals = 0,
  suffix = '',
  prefix = '',
  className = '',
  duration = 0.95,
}) => {
  const reducedMotion = usePrefersReducedMotion();
  const elRef = useRef<HTMLSpanElement | null>(null);
  const hasAnimatedRef = useRef(false);
  const lastValueRef = useRef(value);
  const [display, setDisplay] = useState<string>(() => {
    const formatted = decimals > 0 ? value.toFixed(decimals) : String(Math.round(value));
    return `${prefix}${formatted}${suffix}`;
  });

  useEffect(() => {
    const formatVal = (n: number) => {
      const num = decimals > 0 ? n.toFixed(decimals) : String(Math.round(n));
      return `${prefix}${num}${suffix}`;
    };

    if (reducedMotion) {
      setDisplay(formatVal(value));
      hasAnimatedRef.current = true;
      lastValueRef.current = value;
      return;
    }

    ensureGsapRegistered();
    const el = elRef.current;
    if (!el) return;

    if (hasAnimatedRef.current) {
      const proxy = { val: lastValueRef.current };
      const tween = gsap.to(proxy, {
        val: value,
        duration: 0.48,
        ease: SEEK_MOTION.easeRestrained,
        onUpdate: () => setDisplay(formatVal(proxy.val)),
      });
      lastValueRef.current = value;
      return () => {
        tween.kill();
      };
    }

    const proxy = { val: 0 };
    let tween: gsap.core.Tween | null = null;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !hasAnimatedRef.current) {
          hasAnimatedRef.current = true;
          lastValueRef.current = value;
          tween = gsap.to(proxy, {
            val: value,
            duration,
            ease: SEEK_MOTION.easeSettle,
            onUpdate: () => setDisplay(formatVal(proxy.val)),
          });
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      tween?.kill();
    };
  }, [value, decimals, suffix, prefix, duration, reducedMotion]);

  return (
    <span ref={elRef} className={`tabular-nums ${className}`}>
      {display}
    </span>
  );
};

interface MagneticWrapperProps {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}

/**
 * Subtle desktop-only magnetic attraction toward pointer proximity with smooth return.
 * Preserves 100% of native button/link clicks and keyboard accessibility.
 */
export const MagneticWrapper: React.FC<MagneticWrapperProps> = ({
  children,
  strength = 6,
  className = '',
}) => {
  const reducedMotion = usePrefersReducedMotion();
  const isFinePointer = useIsFinePointer();
  const ref = useRef<HTMLDivElement | null>(null);
  const enabled = !reducedMotion && isFinePointer;

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;

    const xTo = gsap.quickTo(el, 'x', { duration: 0.32, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.32, ease: 'power3.out' });

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      xTo(Math.max(-1, Math.min(1, dx)) * strength);
      yTo(Math.max(-1, Math.min(1, dy)) * strength);
    };

    const onLeave = () => {
      xTo(0);
      yTo(0);
    };

    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);

    return () => {
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('mouseleave', onLeave);
      gsap.set(el, { clearProps: 'x,y' });
    };
  }, [enabled, strength]);

  return (
    <div ref={ref} data-cursor="interactive" className={`inline-block ${className}`}>
      {children}
    </div>
  );
};

interface SpatialCardProps {
  children: React.ReactNode;
  className?: string;
  floatIndex?: number;
  enableTilt?: boolean;
  enableFloat?: boolean;
  onClick?: () => void;
  asButton?: boolean;
  ariaLabel?: string;
  style?: React.CSSProperties;
}

/**
 * Interactive spatial card supporting:
 * - Independent zero-gravity floating loop (desktop/tablet, disabled on mobile/reduced-motion)
 * - Smooth cursor-reactive 3D tilt & subtle lift via GSAP quickTo (no React re-renders)
 * - Spatial forward-Z press feedback on click
 */
export const SpatialCard: React.FC<SpatialCardProps> = ({
  children,
  className = '',
  floatIndex = 0,
  enableTilt = true,
  enableFloat = false,
  onClick,
  asButton = false,
  ariaLabel,
  style,
}) => {
  const reducedMotion = usePrefersReducedMotion();
  const tier = useViewportMotionTier();
  const isFinePointer = useIsFinePointer();
  const outerRef = useRef<HTMLDivElement | null>(null);
  const floatRef = useRef<HTMLDivElement | null>(null);

  const canTilt = enableTilt && !reducedMotion && isFinePointer;
  const canFloat = enableFloat && !reducedMotion && tier !== 'mobile';

  // Ambient zero-gravity float
  useEffect(() => {
    const target = floatRef.current;
    if (!target || !canFloat) {
      if (target) {
        gsap.set(target, { clearProps: 'x,y,rotation,rotationX,rotationY,scale' });
      }
      return;
    }

    const profile =
      ZERO_GRAVITY_PROFILES[floatIndex % ZERO_GRAVITY_PROFILES.length];
    const ampScale = tier === 'tablet' ? 0.55 : 1;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        target,
        {
          y: -profile.yAmp * 0.45 * ampScale,
          x: -profile.xAmp * 0.45 * ampScale,
          rotation: -profile.rotZ * 0.45 * ampScale,
          scale: 1 - profile.scaleDelta * 0.5,
        },
        {
          y: profile.yAmp * 0.55 * ampScale,
          x: profile.xAmp * 0.55 * ampScale,
          rotation: profile.rotZ * 0.55 * ampScale,
          scale: 1 + profile.scaleDelta * 0.5,
          duration: profile.duration,
          delay: profile.delay,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        }
      );
    }, target);

    return () => ctx.revert();
  }, [canFloat, floatIndex, tier]);

  // Interactive cursor tilt via GSAP quickTo
  useEffect(() => {
    const card = outerRef.current;
    if (!card || !canTilt) return;

    gsap.set(card, { transformPerspective: 1000 });

    const rotXTo = gsap.quickTo(card, 'rotationX', {
      duration: 0.28,
      ease: 'power2.out',
    });
    const rotYTo = gsap.quickTo(card, 'rotationY', {
      duration: 0.28,
      ease: 'power2.out',
    });
    const xTo = gsap.quickTo(card, 'x', { duration: 0.28, ease: 'power2.out' });
    const yTo = gsap.quickTo(card, 'y', { duration: 0.28, ease: 'power2.out' });
    const scaleTo = gsap.quickTo(card, 'scale', {
      duration: 0.24,
      ease: 'power2.out',
    });

    const handleMove = (e: MouseEvent) => {
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      rotYTo(nx * 10);
      rotXTo(-ny * 10);
      xTo(nx * 10);
      yTo(ny * 10);
      scaleTo(1.022);
    };

    const handleLeave = () => {
      rotXTo(0);
      rotYTo(0);
      xTo(0);
      yTo(0);
      scaleTo(1);
    };

    card.addEventListener('mousemove', handleMove);
    card.addEventListener('mouseleave', handleLeave);

    return () => {
      card.removeEventListener('mousemove', handleMove);
      card.removeEventListener('mouseleave', handleLeave);
      gsap.set(card, { clearProps: 'transform' });
    };
  }, [canTilt]);

  const handleClick = () => {
    if (!onClick) return;
    if (!reducedMotion && outerRef.current) {
      gsap.fromTo(
        outerRef.current,
        { scale: 1.03 },
        {
          scale: 1,
          duration: 0.24,
          ease: 'power2.out',
          onComplete: onClick,
        }
      );
      return;
    }
    onClick();
  };

  if (asButton || onClick) {
    return (
      <div
        ref={outerRef}
        style={style}
        data-cursor="interactive"
        className={`seek-preserve-3d ${className}`}
      >
        <div ref={floatRef} className="h-full w-full">
          <button
            type="button"
            onClick={handleClick}
            aria-label={ariaLabel}
            className="block h-full w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#142D4E]"
          >
            {children}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={outerRef}
      style={style}
      className={`seek-preserve-3d ${className}`}
    >
      <div ref={floatRef} className="h-full w-full">
        {children}
      </div>
    </div>
  );
};
