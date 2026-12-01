import React, { Suspense, lazy, useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  FileText,
  Layers,
  Plus,
  Users,
  Wallet,
} from 'lucide-react';
import { Campaign, EvaluationResult, PageId } from '../../types/campaign';
import {
  EFFECTIVENESS_THRESHOLD,
  calculateDurationDays,
  formatCurrencyIDR,
  formatDateId,
} from '../../data/mockCampaigns';
import {
  SEEK_MOTION,
  ensureGsapRegistered,
  useIsFinePointer,
  usePrefersReducedMotion,
} from '../../motion/motionConfig';
import { useLenisScroll } from '../../motion/LenisProvider';
import { SeekNetworkCanvas } from '../SeekNetworkCanvas';
import { KineticText } from './KineticText';
import { MagneticWrapper, SpatialCard } from './SpatialPrimitives';

const LazySpatialCore3D = lazy(() =>
  import('./SeekSpatialCore3D').then((m) => ({ default: m.SeekSpatialCore3D }))
);

interface HeroFloatingUniverseProps {
  activeCampaign: Campaign;
  activeEvaluation: EvaluationResult;
  avgKpiAll: number;
  totalCampaigns: number;
  onStartNewEvaluation: () => void;
  onSelectCampaignAndGo: (id: string, page: PageId) => void;
  workflowTrail: React.ReactNode;
}

export const HeroFloatingUniverse: React.FC<HeroFloatingUniverseProps> = ({
  activeCampaign,
  activeEvaluation,
  avgKpiAll,
  totalCampaigns: _totalCampaigns,
  onStartNewEvaluation,
  onSelectCampaignAndGo,
  workflowTrail,
}) => {
  const reducedMotion = usePrefersReducedMotion();
  const isFinePointer = useIsFinePointer();
  const { scrollVelocityRef } = useLenisScroll();

  const heroSectionRef = useRef<HTMLElement | null>(null);
  const headlineBlockRef = useRef<HTMLDivElement | null>(null);
  const universeStageRef = useRef<HTMLDivElement | null>(null);
  const coreWrapperRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const scrollProgressRef = useRef<number>(0);

  const durationDays = calculateDurationDays(
    activeCampaign.sebelum.periodeMulai,
    activeCampaign.sebelum.periodeSelesai
  );

  const headlineKpiValue = activeEvaluation.siapDievaluasi
    ? activeEvaluation.rataRataPencapaian
    : avgKpiAll;

  const isEffective = activeEvaluation.status === 'Efektif';

  // 4-Stage Choreographed Entrance & Bidirectional Scroll-Driven Exit Choreography
  useEffect(() => {
    const heroEl = heroSectionRef.current;
    if (!heroEl || reducedMotion) return;

    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const orbitCards = gsap.utils.toArray<HTMLElement>('.seek-hero-orbit-card');
      const cardOffsets = [
        { x: -34, y: -26, rot: -4 },
        { x: 36, y: -24, rot: 4 },
        { x: -42, y: 8, rot: -3 },
        { x: 40, y: 12, rot: 3 },
        { x: -32, y: 34, rot: 2.5 },
        { x: 18, y: 38, rot: -2.5 },
        { x: 36, y: 30, rot: 3.5 },
      ];

      // Stage 1: Controlled initial state before reveal
      gsap.set('.seek-hero-kicker', { y: 12, opacity: 0 });
      gsap.set('.seek-hero-desc', { y: 18, opacity: 0 });
      gsap.set('.seek-hero-cta', { y: 16, opacity: 0 });
      gsap.set('.seek-hero-trail', { y: 14, opacity: 0 });

      if (coreWrapperRef.current) {
        gsap.set(coreWrapperRef.current, { scale: 0.84, opacity: 0, y: 18 });
      }

      orbitCards.forEach((card, idx) => {
        const off = cardOffsets[idx % cardOffsets.length];
        gsap.set(card, {
          x: off.x,
          y: off.y,
          rotation: off.rot,
          scale: 0.9,
          opacity: 0,
        });
      });

      // Stage 2 & Stage 3: Main Composition -> Secondary Composition Stagger
      const tl = gsap.timeline({
        defaults: { ease: SEEK_MOTION.easeSettle },
      });

      tl.to('.seek-hero-kicker', {
        y: 0,
        opacity: 1,
        duration: 0.52,
      })
        .to(
          '.seek-hero-desc',
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
          },
          '+=0.18'
        )
        .to(
          '.seek-hero-cta',
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
          },
          '-=0.42'
        );

      if (coreWrapperRef.current) {
        tl.to(
          coreWrapperRef.current,
          {
            scale: 1,
            y: 0,
            opacity: 1,
            duration: SEEK_MOTION.largeEntranceSec,
            ease: SEEK_MOTION.easeSettle,
          },
          0.18
        );
      }

      // Stage 3: Orbiting spatial previews arrive sequentially along distinct vectors
      orbitCards.forEach((card, idx) => {
        tl.to(
          card,
          {
            x: 0,
            y: 0,
            rotation: 0,
            scale: 1,
            opacity: 1,
            duration: 0.72,
            ease: SEEK_MOTION.easeSettle,
            clearProps: 'x,y,rotation,scale',
          },
          0.34 + idx * 0.085
        );
      });

      // Stage 4: Workflow trail settles cleanly
      tl.to(
        '.seek-hero-trail',
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          clearProps: 'transform,opacity',
        },
        '-=0.35'
      );

      // Continuous Bidirectional Scroll Choreography (Scene 01 exit -> Section 02 entry)
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        gsap.to(heroEl, {
          scrollTrigger: {
            trigger: heroEl,
            start: 'top top+=70',
            end: 'bottom top',
            scrub: 0.65,
            onUpdate: (self) => {
              scrollProgressRef.current = self.progress;
            },
          },
        });

        if (headlineBlockRef.current) {
          gsap.to(headlineBlockRef.current, {
            y: -28,
            opacity: 0.68,
            ease: 'none',
            scrollTrigger: {
              trigger: heroEl,
              start: 'top top+=70',
              end: 'bottom top',
              scrub: 0.65,
            },
          });
        }

        if (coreWrapperRef.current) {
          gsap.to(coreWrapperRef.current, {
            y: -48,
            scale: 1.07,
            ease: 'none',
            scrollTrigger: {
              trigger: heroEl,
              start: 'top top+=70',
              end: 'bottom top',
              scrub: 0.65,
            },
          });
        }

        const layerFront = heroEl.querySelectorAll('.seek-scroll-front');
        const layerMid = heroEl.querySelectorAll('.seek-scroll-mid');
        const layerBack = heroEl.querySelectorAll('.seek-scroll-back');

        if (layerFront.length) {
          gsap.to(layerFront, {
            y: -46,
            ease: 'none',
            scrollTrigger: {
              trigger: heroEl,
              start: 'top top+=70',
              end: 'bottom top',
              scrub: 0.65,
            },
          });
        }
        if (layerMid.length) {
          gsap.to(layerMid, {
            y: -28,
            ease: 'none',
            scrollTrigger: {
              trigger: heroEl,
              start: 'top top+=70',
              end: 'bottom top',
              scrub: 0.65,
            },
          });
        }
        if (layerBack.length) {
          gsap.to(layerBack, {
            y: -14,
            ease: 'none',
            scrollTrigger: {
              trigger: heroEl,
              start: 'top top+=70',
              end: 'bottom top',
              scrub: 0.65,
            },
          });
        }
      });
    }, heroEl);

    return () => ctx.revert();
  }, [reducedMotion]);

  // Fine-Pointer Cursor Parallax across Hero Universe (does not obstruct controls)
  useEffect(() => {
    const heroEl = heroSectionRef.current;
    const stageEl = universeStageRef.current;
    if (!heroEl || !stageEl || reducedMotion || !isFinePointer) return;

    const frontEls = Array.from(stageEl.querySelectorAll<HTMLElement>('.seek-depth-front'));
    const midEls = Array.from(stageEl.querySelectorAll<HTMLElement>('.seek-depth-mid'));
    const backEls = Array.from(stageEl.querySelectorAll<HTMLElement>('.seek-depth-back'));

    gsap.set(stageEl, { transformPerspective: 1100, transformStyle: 'preserve-3d' });

    const stageX = gsap.quickTo(stageEl, 'x', { duration: 0.45, ease: 'power3.out' });
    const stageY = gsap.quickTo(stageEl, 'y', { duration: 0.45, ease: 'power3.out' });
    const stageRotY = gsap.quickTo(stageEl, 'rotationY', { duration: 0.45, ease: 'power3.out' });
    const stageRotX = gsap.quickTo(stageEl, 'rotationX', { duration: 0.45, ease: 'power3.out' });

    const frontSetters = frontEls.map((el) => ({
      x: gsap.quickTo(el, 'x', { duration: 0.34, ease: 'power3.out' }),
      y: gsap.quickTo(el, 'y', { duration: 0.34, ease: 'power3.out' }),
      rotY: gsap.quickTo(el, 'rotationY', { duration: 0.38, ease: 'power3.out' }),
      rotX: gsap.quickTo(el, 'rotationX', { duration: 0.38, ease: 'power3.out' }),
    }));

    const midSetters = midEls.map((el) => ({
      x: gsap.quickTo(el, 'x', { duration: 0.42, ease: 'power3.out' }),
      y: gsap.quickTo(el, 'y', { duration: 0.42, ease: 'power3.out' }),
      rotY: gsap.quickTo(el, 'rotationY', { duration: 0.44, ease: 'power3.out' }),
      rotX: gsap.quickTo(el, 'rotationX', { duration: 0.44, ease: 'power3.out' }),
    }));

    const backSetters = backEls.map((el) => ({
      x: gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' }),
      y: gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' }),
    }));

    const handleMove = (e: MouseEvent) => {
      const rect = heroEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
      pointerRef.current.x = nx;
      pointerRef.current.y = ny;

      stageX(nx * 8);
      stageY(ny * 6);
      stageRotY(nx * 4.5);
      stageRotX(-ny * 3.5);

      frontSetters.forEach((s) => {
        s.x(nx * 24);
        s.y(ny * 16);
        s.rotY(nx * 5);
        s.rotX(-ny * 4);
      });

      midSetters.forEach((s) => {
        s.x(nx * 14);
        s.y(ny * 10);
        s.rotY(nx * 3);
        s.rotX(-ny * 2.5);
      });

      backSetters.forEach((s) => {
        s.x(-nx * 11);
        s.y(-ny * 8);
      });
    };

    const handleLeave = () => {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
      stageX(0);
      stageY(0);
      stageRotY(0);
      stageRotX(0);

      frontSetters.forEach((s) => {
        s.x(0);
        s.y(0);
        s.rotY(0);
        s.rotX(0);
      });
      midSetters.forEach((s) => {
        s.x(0);
        s.y(0);
        s.rotY(0);
        s.rotX(0);
      });
      backSetters.forEach((s) => {
        s.x(0);
        s.y(0);
      });
    };

    heroEl.addEventListener('mousemove', handleMove);
    heroEl.addEventListener('mouseleave', handleLeave);
    return () => {
      heroEl.removeEventListener('mousemove', handleMove);
      heroEl.removeEventListener('mouseleave', handleLeave);
    };
  }, [reducedMotion, isFinePointer]);

  return (
    <section
      ref={heroSectionRef}
      className="seek-perspective relative overflow-hidden rounded-xl border border-[#D6E7F5] border-t-2 border-t-[#142D4E] bg-[#FFFFFF] px-5 py-7 shadow-2xs sm:px-8 sm:py-9 lg:px-10 lg:py-10"
    >
      <SeekNetworkCanvas />

      <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-6">
        {/* Left Primary Information Anchor */}
        <div ref={headlineBlockRef} className="lg:col-span-6">
          <div className="seek-hero-kicker inline-flex items-center gap-2 border-b border-[#D6E7F5] pb-1.5 text-xs leading-relaxed font-semibold tracking-[0.02em] text-[#365C7D]">
            <span className="font-bold text-[#142D4E]">Universitas Negeri Jakarta</span>
            <span aria-hidden="true">·</span>
            <span>BEM Humas &amp; Komdig</span>
          </div>

          <KineticText
            as="h2"
            mode="mount"
            delay={0.14}
            stagger={0.055}
            duration={0.8}
            exitOnScroll
            text="Evaluate Your Campaign."
            className="seek-hero-title mt-3 text-2xl leading-[1.2] font-bold tracking-[0.002em] text-[#142D4E] sm:text-3xl lg:text-[2.2rem]"
          />

          <p className="seek-hero-desc mt-2.5 max-w-xl text-sm leading-[1.6] text-[#365C7D]">
            Sistem evaluasi efektivitas kampanye kehumasan berbasis perbandingan target dan realisasi KPI terukur.
          </p>

          <div className="seek-hero-cta mt-5 flex flex-wrap items-center gap-3">
            <MagneticWrapper strength={6}>
              <button
                type="button"
                onClick={onStartNewEvaluation}
                className="inline-flex items-center gap-2 rounded-lg border border-[#142D4E] bg-[#142D4E] px-4 py-2.5 text-sm leading-none font-bold tracking-[0.015em] text-[#FFFFFF] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1F4268] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#142D4E] whitespace-nowrap"
              >
                <Plus className="h-4 w-4" />
                <span>Mulai Evaluasi</span>
              </button>
            </MagneticWrapper>

            <MagneticWrapper strength={5}>
              <button
                type="button"
                onClick={() => {
                  const nextStep: PageId = activeEvaluation.siapDievaluasi
                    ? 'evaluasi'
                    : 'sebelum';
                  onSelectCampaignAndGo(activeCampaign.id, nextStep);
                }}
                className="inline-flex items-center gap-2 rounded-lg border border-[#A7C7E7] bg-[#FFFFFF]/95 px-4 py-2.5 text-sm leading-none font-semibold tracking-[0.012em] text-[#142D4E] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#EEF5FB] hover:shadow-sm whitespace-nowrap"
              >
                <BarChart3 className="h-4 w-4 text-[#142D4E]" />
                <span>Buka Aktif</span>
              </button>
            </MagneticWrapper>
          </div>
        </div>

        {/* Right Spatial 3D Universe (Desktop & Tablet) */}
        <div
          ref={universeStageRef}
          className="relative hidden min-h-[340px] sm:block lg:col-span-6 lg:min-h-[370px]"
        >
          {/* Central 3D Evaluation Core */}
          <div
            ref={coreWrapperRef}
            className="pointer-events-none absolute inset-0 mx-auto my-auto h-[290px] w-[290px] lg:h-[340px] lg:w-[340px]"
          >
            <Suspense
              fallback={
                <div className="flex h-full w-full items-center justify-center">
                  <div className="h-36 w-36 rounded-full border border-[#D6E7F5] bg-[#EEF5FB]/60" />
                </div>
              }
            >
              <LazySpatialCore3D
                pointerRef={pointerRef}
                scrollProgressRef={scrollProgressRef}
                scrollVelocityRef={scrollVelocityRef}
                effectivenessRate={headlineKpiValue}
                isEffective={isEffective}
                reducedMotion={reducedMotion}
              />
            </Suspense>
          </div>

          {/* 1. Campaign Planning Preview (Top Left) */}
          <div className="seek-hero-orbit-card seek-scroll-front absolute top-1 left-0 z-20 w-[200px]">
            <div className="seek-depth-front">
              <SpatialCard
                enableFloat
                floatIndex={0}
                onClick={() => onSelectCampaignAndGo(activeCampaign.id, 'sebelum')}
                ariaLabel="Buka Perencanaan Kampanye"
                className="rounded-lg border border-[#D6E7F5] bg-[#FFFFFF]/95 p-3 shadow-sm transition-shadow hover:border-[#A7C7E7] hover:shadow-md"
              >
                <div className="flex items-center justify-between text-[11px] font-bold text-[#365C7D]">
                  <span className="inline-flex items-center gap-1">
                    <Layers className="h-3 w-3 text-[#142D4E]" />
                    Perencanaan
                  </span>
                  <span className="tabular-nums text-[#142D4E]">{activeCampaign.kode}</span>
                </div>
                <div className="mt-1 truncate text-xs font-bold text-[#142D4E]">
                  {activeCampaign.nama || 'Kampanye Baru'}
                </div>
              </SpatialCard>
            </div>
          </div>

          {/* 2. KPI Performance Card (Top Right) */}
          <div className="seek-hero-orbit-card seek-scroll-front absolute top-2 right-0 z-20 w-[182px]">
            <div className="seek-depth-front">
              <SpatialCard
                enableFloat
                floatIndex={1}
                onClick={() =>
                  onSelectCampaignAndGo(
                    activeCampaign.id,
                    activeEvaluation.siapDievaluasi ? 'evaluasi' : 'sebelum'
                  )
                }
                ariaLabel="Buka Evaluasi KPI"
                className="rounded-lg border border-[#A7C7E7] bg-[#EEF5FB]/95 p-3 shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="text-[11px] font-semibold text-[#365C7D]">
                  {activeEvaluation.siapDievaluasi ? 'KPI Aktif' : 'KPI Sistem'}
                </div>
                <div className="mt-1 flex items-baseline justify-between">
                  <span
                    className={`text-lg font-bold tabular-nums ${
                      headlineKpiValue >= EFFECTIVENESS_THRESHOLD
                        ? 'text-[#1B6B4F]'
                        : 'text-[#142D4E]'
                    }`}
                  >
                    {headlineKpiValue}%
                  </span>
                  <span className="text-[10px] font-semibold text-[#365C7D] tabular-nums">
                    ≥ {EFFECTIVENESS_THRESHOLD}%
                  </span>
                </div>
              </SpatialCard>
            </div>
          </div>

          {/* 3. Target Audience Indicator (Mid Left - Desktop only) */}
          <div className="seek-hero-orbit-card seek-scroll-back absolute top-[118px] left-1 z-10 hidden w-[184px] lg:block">
            <div className="seek-depth-back">
              <SpatialCard
                enableFloat
                floatIndex={2}
                onClick={() => onSelectCampaignAndGo(activeCampaign.id, 'sebelum')}
                ariaLabel="Lihat Target Audiens"
                className="rounded-lg border border-[#D6E7F5] bg-[#FFFFFF]/92 p-2.5 shadow-xs transition-shadow hover:border-[#A7C7E7] hover:shadow-md"
              >
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#365C7D]">
                  <Users className="h-3 w-3 text-[#142D4E]" />
                  <span>Audiens</span>
                </div>
                <p className="mt-1 truncate text-[11px] text-[#142D4E]">
                  {activeCampaign.sebelum.targetAudiens || 'Belum diisi'}
                </p>
              </SpatialCard>
            </div>
          </div>

          {/* 4. Campaign Timeline (Mid Right - Desktop only) */}
          <div className="seek-hero-orbit-card seek-scroll-mid absolute top-[112px] right-1 z-10 hidden w-[188px] lg:block">
            <div className="seek-depth-mid">
              <SpatialCard
                enableFloat
                floatIndex={3}
                onClick={() => onSelectCampaignAndGo(activeCampaign.id, 'sebelum')}
                ariaLabel="Lihat Periode Kampanye"
                className="rounded-lg border border-[#D6E7F5] bg-[#FFFFFF]/92 p-2.5 shadow-xs transition-shadow hover:border-[#A7C7E7] hover:shadow-md"
              >
                <div className="flex items-center justify-between text-[11px] font-bold text-[#365C7D]">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3 w-3 text-[#142D4E]" />
                    Periode
                  </span>
                  {durationDays !== null && (
                    <span className="tabular-nums text-[#142D4E]">{durationDays} hari</span>
                  )}
                </div>
                <div className="mt-1 truncate text-[11px] font-semibold text-[#142D4E] tabular-nums">
                  {activeCampaign.sebelum.periodeMulai
                    ? `${formatDateId(activeCampaign.sebelum.periodeMulai)} – ${formatDateId(activeCampaign.sebelum.periodeSelesai)}`
                    : 'Belum dijadwalkan'}
                </div>
              </SpatialCard>
            </div>
          </div>

          {/* 5. Budget Summary (Bottom Left) */}
          <div className="seek-hero-orbit-card seek-scroll-mid absolute bottom-2 left-0 z-20 w-[188px]">
            <div className="seek-depth-mid">
              <SpatialCard
                enableFloat
                floatIndex={4}
                onClick={() => onSelectCampaignAndGo(activeCampaign.id, 'sebelum')}
                ariaLabel="Lihat Ringkasan Anggaran"
                className="rounded-lg border border-[#D6E7F5] bg-[#FFFFFF]/95 p-3 shadow-sm transition-shadow hover:border-[#A7C7E7] hover:shadow-md"
              >
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#365C7D]">
                  <Wallet className="h-3 w-3 text-[#142D4E]" />
                  <span>Anggaran</span>
                </div>
                <div className="mt-1 text-xs font-bold text-[#142D4E] tabular-nums">
                  {activeCampaign.sebelum.anggaran
                    ? formatCurrencyIDR(activeCampaign.sebelum.anggaran)
                    : '—'}
                </div>
              </SpatialCard>
            </div>
          </div>

          {/* 6. Mini Performance Chart Card (Bottom Center - Desktop only) */}
          <div className="seek-hero-orbit-card seek-scroll-back absolute right-[188px] bottom-1 z-10 hidden w-[166px] xl:block">
            <div className="seek-depth-back">
              <SpatialCard
                enableFloat
                floatIndex={5}
                onClick={() =>
                  onSelectCampaignAndGo(
                    activeCampaign.id,
                    activeEvaluation.siapDievaluasi ? 'evaluasi' : 'sebelum'
                  )
                }
                ariaLabel="Lihat Grafik KPI"
                className="rounded-lg border border-[#D6E7F5] bg-[#FFFFFF]/92 p-2.5 shadow-xs transition-shadow hover:border-[#A7C7E7] hover:shadow-md"
              >
                <div className="text-[11px] font-bold text-[#365C7D]">
                  Grafik KPI
                </div>
                <div className="mt-2 flex h-7 items-end gap-1.5">
                  {(activeEvaluation.siapDievaluasi
                    ? activeEvaluation.perbandinganKpi.slice(0, 4)
                    : activeCampaign.kpis.slice(0, 4)
                  ).map((item, idx) => {
                    const pct =
                      'persentase' in item && typeof item.persentase === 'number'
                        ? Math.min(100, (item.persentase / 120) * 100)
                        : item.target
                          ? 68
                          : 25;
                    return (
                      <div
                        key={item.id || idx}
                        className="flex-1 overflow-hidden rounded-t-xs bg-[#EEF5FB]"
                        style={{ height: '100%' }}
                      >
                        <div
                          className="w-full rounded-t-xs bg-[#A7C7E7]"
                          style={{
                            height: `${Math.max(18, Math.round(pct))}%`,
                            marginTop: `${Math.max(0, 100 - Math.round(pct))}%`,
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              </SpatialCard>
            </div>
          </div>

          {/* 7. Evaluation Report Preview (Bottom Right) */}
          <div className="seek-hero-orbit-card seek-scroll-front absolute right-0 bottom-2 z-20 w-[192px]">
            <div className="seek-depth-front">
              <SpatialCard
                enableFloat
                floatIndex={6}
                onClick={() =>
                  onSelectCampaignAndGo(
                    activeCampaign.id,
                    activeEvaluation.siapDievaluasi ? 'laporan' : 'validasi'
                  )
                }
                ariaLabel="Buka Pratinjau Laporan Evaluasi"
                className="rounded-lg border border-[#D6E7F5] bg-[#FFFFFF]/95 p-3 shadow-sm transition-shadow hover:border-[#A7C7E7] hover:shadow-md"
              >
                <div className="flex items-center justify-between text-[11px] font-bold text-[#365C7D]">
                  <span className="inline-flex items-center gap-1">
                    <FileText className="h-3 w-3 text-[#142D4E]" />
                    Laporan
                  </span>
                  <CheckCircle2
                    className={`h-3.5 w-3.5 ${
                      activeEvaluation.status === 'Efektif'
                        ? 'text-[#1B6B4F]'
                        : activeEvaluation.status === 'Belum Efektif'
                          ? 'text-[#A8383B]'
                          : 'text-[#A7C7E7]'
                    }`}
                  />
                </div>
                <div className="mt-1 text-xs font-bold text-[#142D4E]">
                  {activeEvaluation.status}
                </div>
              </SpatialCard>
            </div>
          </div>
        </div>

        {/* Mobile Compact Preview Strip (<= 2 key real-data cards, zero overflow) */}
        <div className="grid grid-cols-2 gap-3 sm:hidden">
          <button
            type="button"
            onClick={() => onSelectCampaignAndGo(activeCampaign.id, 'sebelum')}
            className="rounded-lg border border-[#D6E7F5] bg-[#FFFFFF]/95 p-3 text-left"
          >
            <div className="text-[11px] font-semibold text-[#365C7D]">Perencanaan</div>
            <div className="mt-1 truncate text-xs font-bold text-[#142D4E]">
              {activeCampaign.kode}
            </div>
          </button>
          <button
            type="button"
            onClick={() =>
              onSelectCampaignAndGo(
                activeCampaign.id,
                activeEvaluation.siapDievaluasi ? 'evaluasi' : 'validasi'
              )
            }
            className="rounded-lg border border-[#A7C7E7] bg-[#EEF5FB]/90 p-3 text-left"
          >
            <div className="text-[11px] font-semibold text-[#365C7D]">Capaian KPI</div>
            <div className="mt-1 text-xs font-bold text-[#142D4E] tabular-nums">
              {headlineKpiValue}% · {activeEvaluation.status}
            </div>
          </button>
        </div>
      </div>

      {/* Inline Sequential Workflow Trail */}
      <div className="seek-hero-trail relative z-10 mt-6 border-t border-[#D6E7F5] pt-4">
        {workflowTrail}
      </div>
    </section>
  );
};
