import React, { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import {
  SEEK_MOTION,
  ensureGsapRegistered,
  usePrefersReducedMotion,
} from '../../motion/motionConfig';

type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'div';

interface KineticTextProps {
  text: string;
  as?: HeadingTag;
  className?: string;
  mode?: 'mount' | 'scroll';
  delay?: number;
  stagger?: number;
  duration?: number;
  exitOnScroll?: boolean;
  highlightWords?: string[];
  highlightClassName?: string;
}

/**
 * Editorial kinetic typography component.
 * Splits text into complete words (never individual letters) inside clipping masks,
 * animating entrance with controlled displacement and supporting reversible scroll choreography.
 */
export const KineticText: React.FC<KineticTextProps> = ({
  text,
  as: Tag = 'h2',
  className = '',
  mode = 'scroll',
  delay = 0,
  stagger = 0.045,
  duration = SEEK_MOTION.textRevealSec,
  exitOnScroll = false,
  highlightWords = [],
  highlightClassName = '',
}) => {
  const reducedMotion = usePrefersReducedMotion();
  const rootRef = useRef<HTMLElement | null>(null);

  const tokens = useMemo(() => {
    return text.split(/\s+/).filter(Boolean);
  }, [text]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || reducedMotion) return;

    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const wordEls = el.querySelectorAll<HTMLElement>('.seek-kinetic-word');
      if (!wordEls.length) return;

      if (mode === 'mount') {
        gsap.fromTo(
          wordEls,
          {
            yPercent: 112,
            opacity: 0.05,
            rotateX: 10,
          },
          {
            yPercent: 0,
            opacity: 1,
            rotateX: 0,
            duration,
            delay,
            stagger,
            ease: SEEK_MOTION.easeSettle,
            clearProps: 'transform',
          }
        );

        if (exitOnScroll) {
          const mm = gsap.matchMedia();
          mm.add('(min-width: 1024px)', () => {
            gsap.to(wordEls, {
              yPercent: -24,
              opacity: 0.48,
              stagger: 0.012,
              ease: 'none',
              scrollTrigger: {
                trigger: el,
                start: 'top top+=110',
                end: 'bottom top-=140',
                scrub: 0.65,
              },
            });
          });
        }
      } else {
        gsap.fromTo(
          wordEls,
          {
            yPercent: 108,
            opacity: 0,
          },
          {
            yPercent: 0,
            opacity: 1,
            duration: Math.min(0.75, duration),
            stagger: Math.min(0.04, stagger),
            ease: SEEK_MOTION.easeSettle,
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              end: 'bottom 10%',
              toggleActions: 'play reverse play reverse',
            },
          }
        );
      }
    }, el);

    return () => ctx.revert();
  }, [text, mode, delay, stagger, duration, exitOnScroll, reducedMotion]);

  if (reducedMotion) {
    return <Tag className={className}>{text}</Tag>;
  }

  return (
    <Tag
      ref={rootRef as React.RefObject<never>}
      className={`seek-perspective ${className}`}
      aria-label={text}
    >
      {tokens.map((word, idx) => {
        const cleanWord = word.replace(/[.,:;!?]/g, '');
        const isHighlighted = highlightWords.includes(cleanWord);
        return (
          <React.Fragment key={`${word}-${idx}`}>
            <span className="inline-block overflow-hidden align-bottom py-[0.06em] -my-[0.06em]">
              <span
                className={`seek-kinetic-word inline-block will-change-transform ${
                  isHighlighted ? highlightClassName : ''
                }`}
              >
                {word}
              </span>
            </span>
            {idx < tokens.length - 1 ? ' ' : ''}
          </React.Fragment>
        );
      })}
    </Tag>
  );
};
