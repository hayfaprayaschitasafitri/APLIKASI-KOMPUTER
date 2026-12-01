import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  FileSpreadsheet,
  FileText,
  Layers,
  TrendingUp,
  Wrench,
} from 'lucide-react';
import { Campaign, EvaluationResult, PageId } from '../../types/campaign';
import {
  EFFECTIVENESS_THRESHOLD,
  IMPROVEMENT_OPTIONS,
  formatCurrencyIDR,
  formatDateId,
  formatNumberId,
  getSuggestedImprovementIds,
  getWorkflowAccess,
} from '../../data/mockCampaigns';
import {
  SEEK_MOTION,
  ensureGsapRegistered,
  useIsFinePointer,
  usePrefersReducedMotion,
} from '../../motion/motionConfig';
import { useLenisScroll } from '../../motion/LenisProvider';
import { KineticText } from './KineticText';

interface EvaluationJourneyScrollProps {
  campaign: Campaign;
  evaluation: EvaluationResult;
  onSelectCampaignAndGo: (id: string, page: PageId) => void;
}

const SCENE_DEFS: {
  id: string;
  num: string;
  title: string;
  subtitle: string;
  targetPage: PageId;
  ctaLabel: string;
}[] = [
  {
    id: 'intro',
    num: '01',
    title: 'Pengantar',
    subtitle: 'Ringkasan kampanye aktif.',
    targetPage: 'sebelum',
    ctaLabel: 'Buka',
  },
  {
    id: 'planning',
    num: '02',
    title: 'Perencanaan',
    subtitle: 'Tujuan, audiens, jadwal, KPI.',
    targetPage: 'sebelum',
    ctaLabel: 'Isi',
  },
  {
    id: 'results',
    num: '03',
    title: 'Realisasi',
    subtitle: 'Capaian KPI dan anggaran.',
    targetPage: 'sesudah',
    ctaLabel: 'Isi',
  },
  {
    id: 'comparison',
    num: '04',
    title: 'Perbandingan',
    subtitle: 'Target vs capaian aktual.',
    targetPage: 'evaluasi',
    ctaLabel: 'Lihat',
  },
  {
    id: 'evaluation',
    num: '05',
    title: 'Efektivitas',
    subtitle: 'Keputusan ambang ≥ 85%.',
    targetPage: 'evaluasi',
    ctaLabel: 'Lihat',
  },
  {
    id: 'recommendations',
    num: '06',
    title: 'Perbaikan',
    subtitle: 'Tindak lanjut indikator.',
    targetPage: 'evaluasi',
    ctaLabel: 'Atur',
  },
  {
    id: 'report',
    num: '07',
    title: 'Laporan',
    subtitle: 'Cetak atau unduh CSV/HTML.',
    targetPage: 'laporan',
    ctaLabel: 'Buka',
  },
];

const SCENE_COUNT = SCENE_DEFS.length; // 7 scenes (indices 0..6)

export const EvaluationJourneyScroll: React.FC<EvaluationJourneyScrollProps> = ({
  campaign,
  evaluation,
  onSelectCampaignAndGo,
}) => {
  const reducedMotion = usePrefersReducedMotion();
  const isFinePointer = useIsFinePointer();
  const { scrollToElement } = useLenisScroll();
  const sectionRef = useRef<HTMLElement | null>(null);
  const stagePinRef = useRef<HTMLDivElement | null>(null);
  const stageCardsRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const stepItemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeScene, setActiveScene] = useState(0);

  const access = useMemo(() => getWorkflowAccess(campaign), [campaign]);

  const activeImprovements = useMemo(() => {
    if (campaign.perbaikanDipilih.length > 0) {
      return IMPROVEMENT_OPTIONS.filter((o) =>
        campaign.perbaikanDipilih.includes(o.id)
      );
    }
    const suggested = getSuggestedImprovementIds(evaluation);
    if (suggested.length > 0) {
      return IMPROVEMENT_OPTIONS.filter((o) => suggested.includes(o.id));
    }
    return IMPROVEMENT_OPTIONS.slice(0, 3);
  }, [campaign.perbaikanDipilih, evaluation]);

  useEffect(() => {
    const container = sectionRef.current;
    if (!container || reducedMotion) return;

    ensureGsapRegistered();

    const applySceneTransforms = (progress: number) => {
      const maxIndex = SCENE_COUNT - 1;
      const scaled = Math.max(0, Math.min(maxIndex, progress * maxIndex));
      const nearest = Math.round(scaled);
      setActiveScene(nearest);

      if (progressBarRef.current) {
        gsap.set(progressBarRef.current, {
          scaleX: Math.max(0.04, Math.min(1, progress)),
          transformOrigin: 'left center',
        });
      }

      cardRefs.current.forEach((card, idx) => {
        if (!card) return;
        const dist = idx - scaled;
        const absDist = Math.abs(dist);
        const isCurrent = absDist < 0.62;

        // Overlapping spatial Z-depth choreography across all 7 scenes
        const x = dist * 44;
        const y = dist * 20;
        const z = -absDist * 118;
        const scale = Math.max(0.76, 1 - absDist * 0.115);
        const rotateY = Math.max(-15, Math.min(15, dist * 7.5));
        const rotateX = Math.max(-7, Math.min(7, -dist * 3.2));
        const opacity = Math.max(
          0,
          Math.min(1, 1 - Math.max(0, absDist - 0.32) * 0.88)
        );

        gsap.set(card, {
          x,
          y,
          z,
          scale,
          rotateY,
          rotateX,
          opacity,
          zIndex: isCurrent ? 30 : Math.max(1, Math.round(20 - absDist * 5)),
          pointerEvents: absDist < 0.52 ? 'auto' : 'none',
        });

        // Subtle internal element scrub for Scene 04 (connected panels alignment)
        if (idx === 3) {
          const leftPanel = card.querySelector<HTMLElement>('.seek-compare-left');
          const rightPanel = card.querySelector<HTMLElement>('.seek-compare-right');
          const bridgeBadge = card.querySelector<HTMLElement>('.seek-compare-bridge');
          const settleFactor = Math.max(0, 1 - Math.min(1, absDist * 1.4));
          if (leftPanel && rightPanel) {
            const spread = (1 - settleFactor) * 18;
            gsap.set(leftPanel, { x: -spread });
            gsap.set(rightPanel, { x: spread });
          }
          if (bridgeBadge) {
            gsap.set(bridgeBadge, {
              scale: 0.75 + settleFactor * 0.25,
              opacity: 0.35 + settleFactor * 0.65,
            });
          }
        }
      });
    };

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // Desktop: Pinned right 3D spatial composition scrubbed continuously across 7 scenes
      mm.add('(min-width: 1024px)', () => {
        applySceneTransforms(0);

        ScrollTrigger.create({
          trigger: container,
          start: 'top top+=88',
          end: 'bottom bottom-=64',
          pin: stagePinRef.current,
          pinSpacing: false,
          scrub: 0.65,
          onUpdate: (self) => {
            applySceneTransforms(self.progress);
          },
        });
      });

      // Tablet & Mobile: Bidirectional scroll reveal (reverses cleanly when scrolling upward, zero pinning)
      mm.add('(max-width: 1023px)', () => {
        stepItemRefs.current.forEach((el) => {
          if (!el) return;
          gsap.fromTo(
            el,
            { y: 20, opacity: 0.25 },
            {
              y: 0,
              opacity: 1,
              duration: 0.55,
              ease: SEEK_MOTION.easeRestrained,
              scrollTrigger: {
                trigger: el,
                start: 'top 88%',
                end: 'bottom 12%',
                toggleActions: 'play reverse play reverse',
              },
            }
          );
        });
      });
    }, container);

    return () => ctx.revert();
  }, [reducedMotion]);

  // Cursor-following 3D tilt & spatial drift on the right 3D stage
  useEffect(() => {
    const stage = stagePinRef.current;
    const cardsLayer = stageCardsRef.current;
    if (!stage || !cardsLayer || reducedMotion || !isFinePointer) return;

    gsap.set(cardsLayer, { transformPerspective: 1100 });
    const rotXTo = gsap.quickTo(cardsLayer, 'rotationX', { duration: 0.36, ease: 'power2.out' });
    const rotYTo = gsap.quickTo(cardsLayer, 'rotationY', { duration: 0.36, ease: 'power2.out' });
    const xTo = gsap.quickTo(cardsLayer, 'x', { duration: 0.36, ease: 'power2.out' });
    const yTo = gsap.quickTo(cardsLayer, 'y', { duration: 0.36, ease: 'power2.out' });

    const onMove = (e: MouseEvent) => {
      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      rotYTo(nx * 7.5);
      rotXTo(-ny * 6.5);
      xTo(nx * 14);
      yTo(ny * 10);
    };

    const onLeave = () => {
      rotXTo(0);
      rotYTo(0);
      xTo(0);
      yTo(0);
    };

    stage.addEventListener('mousemove', onMove);
    stage.addEventListener('mouseleave', onLeave);
    return () => {
      stage.removeEventListener('mousemove', onMove);
      stage.removeEventListener('mouseleave', onLeave);
      gsap.set(cardsLayer, { clearProps: 'transform' });
    };
  }, [reducedMotion, isFinePointer]);

  const jumpToStep = (idx: number) => {
    setActiveScene(idx);
    const targetStep = stepItemRefs.current[idx];
    if (targetStep) {
      scrollToElement(targetStep, -120);
    }
  };

  const isEffective = evaluation.status === 'Efektif';

  const cardVisibilityClass = (idx: number) =>
    reducedMotion
      ? activeScene === idx
        ? 'block'
        : 'hidden'
      : activeScene === idx
        ? 'block lg:absolute'
        : 'hidden lg:block lg:absolute';

  return (
    <section
      ref={sectionRef}
      aria-label="Alur Spasial Evaluasi 7 Tahap SEEK"
      className="rounded-xl border border-[#D6E7F5] border-t-2 border-t-[#142D4E] bg-[#FFFFFF] p-6 lg:p-8"
    >
      <div className="flex flex-col justify-between gap-3 border-b border-[#D6E7F5] pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-[0.02em] text-[#365C7D] tabular-nums">
            03. Alur Evaluasi Terstruktur · {campaign.kode}
          </p>
          <KineticText
            as="h3"
            mode="scroll"
            text={campaign.nama || campaign.kode}
            className="mt-1 text-lg font-bold text-[#142D4E]"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {SCENE_DEFS.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => jumpToStep(idx)}
              className={`rounded-md px-2.5 py-1 text-xs font-bold tabular-nums transition-colors ${
                activeScene === idx
                  ? 'bg-[#142D4E] text-[#FFFFFF]'
                  : 'border border-[#D6E7F5] bg-[#EEF5FB]/60 text-[#365C7D] hover:text-[#142D4E]'
              }`}
              title={`Lompat ke Adegan ${s.num}: ${s.title}`}
            >
              {s.num}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Scroll Narrative Track (7 Scenes) */}
        <div className="space-y-4 lg:col-span-5 lg:space-y-24 lg:py-8">
          {SCENE_DEFS.map((scene, idx) => {
            const isCurrent = activeScene === idx;
            return (
              <div
                key={scene.id}
                ref={(el) => {
                  stepItemRefs.current[idx] = el;
                }}
                onMouseEnter={() => {
                  if (window.innerWidth < 1024 || reducedMotion) setActiveScene(idx);
                }}
                className={`rounded-lg border p-4 transition-all duration-300 ${
                  isCurrent
                    ? 'border-[#A7C7E7] bg-[#EEF5FB]/75 shadow-xs'
                    : 'border-[#D6E7F5] bg-[#FFFFFF] opacity-85 hover:opacity-100'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-bold text-[#365C7D]">
                  <span className="tabular-nums">{scene.num}</span>
                  {idx <= 1 && access.preValid && (
                    <span className="text-[#1B6B4F]">Valid</span>
                  )}
                  {idx === 2 && access.postValid && (
                    <span className="text-[#1B6B4F]">Terisi</span>
                  )}
                  {idx === 3 && evaluation.siapDievaluasi && (
                    <span className="text-[#142D4E]">Terukur</span>
                  )}
                  {idx >= 4 && evaluation.siapDievaluasi && (
                    <span className={isEffective ? 'text-[#1B6B4F]' : 'text-[#A8383B]'}>
                      {evaluation.status}
                    </span>
                  )}
                </div>
                <h4 className="mt-1.5 text-base font-bold text-[#142D4E]">
                  {scene.title}
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-[#365C7D]">
                  {scene.subtitle}
                </p>
                <button
                  type="button"
                  onClick={() => onSelectCampaignAndGo(campaign.id, scene.targetPage)}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#142D4E] underline decoration-[#A7C7E7] underline-offset-4 transition-colors hover:text-[#1F4268]"
                >
                  <span>{scene.ctaLabel}</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Right Pinned 3D Spatial Stage (Desktop) / Active Preview (Mobile/Reduced Motion) */}
        <div className="lg:col-span-7">
          <div
            ref={stagePinRef}
            className="seek-perspective relative min-h-[370px] overflow-hidden rounded-xl border border-[#D6E7F5] bg-[#EEF5FB]/45 p-5 sm:p-7 lg:min-h-[440px]"
          >
            {/* Top Continuous Scroll Progress Rail */}
            <div className="relative z-20 mb-4 flex items-center justify-between gap-3">
              <span className="text-[11px] font-bold tracking-[0.02em] text-[#365C7D] tabular-nums">
                {SCENE_DEFS[activeScene]?.num}/0{SCENE_COUNT} · {SCENE_DEFS[activeScene]?.title}
              </span>
              <div className="h-1.5 w-28 overflow-hidden rounded-full bg-[#D6E7F5]">
                <div
                  ref={progressBarRef}
                  className="h-full w-full bg-[#142D4E]"
                  style={{
                    transform: `scaleX(${Math.max(0.08, (activeScene + 1) / SCENE_COUNT)})`,
                    transformOrigin: 'left center',
                  }}
                />
              </div>
            </div>

            {/* Subtle Architectural Depth Grid */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-45"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 1px 1px, #A7C7E7 1px, transparent 0)',
                backgroundSize: '22px 22px',
              }}
            />

            <div
              ref={stageCardsRef}
              className="seek-preserve-3d relative z-10 flex h-full min-h-[320px] items-center justify-center lg:min-h-[360px]"
            >
              {/* Scene 01: SEEK Introduction */}
              <div
                ref={(el) => {
                  cardRefs.current[0] = el;
                }}
                className={`w-full max-w-lg rounded-xl border border-[#A7C7E7] bg-[#FFFFFF] p-6 shadow-md ${cardVisibilityClass(0)}`}
              >
                <div className="flex items-center justify-between border-b border-[#EEF5FB] pb-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#365C7D]">
                    <Layers className="h-4 w-4 text-[#142D4E]" />
                    01 · Ringkasan
                  </span>
                  <span className="text-xs font-bold text-[#142D4E] tabular-nums">
                    {campaign.kode}
                  </span>
                </div>
                <h4 className="mt-4 text-lg font-bold text-[#142D4E]">
                  {campaign.nama || 'Kampanye Baru'}
                </h4>
                <div className="mt-4 grid grid-cols-3 gap-3 border-t border-[#EEF5FB] pt-3 text-xs">
                  <div>
                    <div className="text-[#365C7D]">KPI</div>
                    <div className="mt-0.5 font-bold text-[#142D4E] tabular-nums">
                      {campaign.kpis.length}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#365C7D]">Anggaran</div>
                    <div className="mt-0.5 font-bold text-[#142D4E] tabular-nums">
                      {campaign.sebelum.anggaran
                        ? formatCurrencyIDR(campaign.sebelum.anggaran)
                        : '—'}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#365C7D]">Status</div>
                    <div className="mt-0.5 font-bold text-[#142D4E]">
                      {evaluation.status}
                    </div>
                  </div>
                </div>
              </div>

              {/* Scene 02: Campaign Planning */}
              <div
                ref={(el) => {
                  cardRefs.current[1] = el;
                }}
                className={`w-full max-w-lg rounded-xl border border-[#A7C7E7] bg-[#FFFFFF] p-6 shadow-md ${cardVisibilityClass(1)}`}
              >
                <div className="flex items-center justify-between border-b border-[#EEF5FB] pb-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#365C7D]">
                    <FileSpreadsheet className="h-4 w-4 text-[#142D4E]" />
                    02 · Perencanaan
                  </span>
                  <span className="text-xs font-bold text-[#1B6B4F]">
                    {access.preValid ? 'Valid' : 'Draft'}
                  </span>
                </div>
                <dl className="mt-4 space-y-2.5 text-xs">
                  <div>
                    <dt className="font-semibold text-[#365C7D]">Audiens</dt>
                    <dd className="mt-0.5 line-clamp-2 text-[#142D4E]">
                      {campaign.sebelum.targetAudiens || '—'}
                    </dd>
                  </div>
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <dt className="font-semibold text-[#365C7D]">Periode</dt>
                      <dd className="mt-0.5 font-bold text-[#142D4E] tabular-nums">
                        {campaign.sebelum.periodeMulai
                          ? `${formatDateId(campaign.sebelum.periodeMulai)} – ${formatDateId(campaign.sebelum.periodeSelesai)}`
                          : '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-[#365C7D]">Anggaran</dt>
                      <dd className="mt-0.5 font-bold text-[#142D4E] tabular-nums">
                        {formatCurrencyIDR(campaign.sebelum.anggaran)}
                      </dd>
                    </div>
                  </div>
                </dl>
              </div>

              {/* Scene 03: Campaign Results (Actual Post-Campaign Outcomes) */}
              <div
                ref={(el) => {
                  cardRefs.current[2] = el;
                }}
                className={`w-full max-w-lg rounded-xl border border-[#A7C7E7] bg-[#FFFFFF] p-6 shadow-md ${cardVisibilityClass(2)}`}
              >
                <div className="flex items-center justify-between border-b border-[#EEF5FB] pb-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#365C7D]">
                    <TrendingUp className="h-4 w-4 text-[#142D4E]" />
                    03 · Realisasi
                  </span>
                  <span className="text-xs font-semibold text-[#142D4E] tabular-nums">
                    Serapan {evaluation.siapDievaluasi ? `${evaluation.efisiensiAnggaran}%` : '—'}
                  </span>
                </div>
                <div className="mt-4 space-y-2">
                  {campaign.kpis.slice(0, 3).map((k) => (
                    <div
                      key={k.id}
                      className="flex items-center justify-between text-xs"
                    >
                      <span className="truncate font-semibold text-[#142D4E]">
                        {k.nama}
                      </span>
                      <span className="font-bold text-[#142D4E] tabular-nums shrink-0">
                        {k.capaian !== null ? `${formatNumberId(k.capaian)} ${k.satuan}` : '—'}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-[#EEF5FB] pt-2.5 text-xs">
                  <span className="text-[#365C7D]">Anggaran</span>
                  <span className="font-bold text-[#142D4E] tabular-nums">
                    {campaign.sesudah.anggaran
                      ? formatCurrencyIDR(campaign.sesudah.anggaran)
                      : '—'}
                  </span>
                </div>
              </div>

              {/* Scene 04: Planned vs Actual Comparison (Two Connected Panels Aligning) */}
              <div
                ref={(el) => {
                  cardRefs.current[3] = el;
                }}
                className={`w-full max-w-lg rounded-xl border border-[#A7C7E7] bg-[#FFFFFF] p-6 shadow-md ${cardVisibilityClass(3)}`}
              >
                <div className="flex items-center justify-between border-b border-[#EEF5FB] pb-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#365C7D]">
                    <ClipboardCheck className="h-4 w-4 text-[#142D4E]" />
                    04 · Perbandingan
                  </span>
                  <span className="text-xs font-semibold text-[#365C7D] tabular-nums">
                    {campaign.kpis.length} KPI
                  </span>
                </div>
                <div className="relative mt-4 grid grid-cols-2 gap-3 text-xs">
                  <div className="seek-compare-left rounded-lg border border-[#D6E7F5] bg-[#EEF5FB]/65 p-3">
                    <div className="font-bold text-[#365C7D]">Rencana</div>
                    <div className="mt-1 font-bold text-[#142D4E] tabular-nums">
                      {formatCurrencyIDR(campaign.sebelum.anggaran)}
                    </div>
                  </div>

                  <div className="seek-compare-bridge pointer-events-none absolute top-1/2 left-1/2 z-10 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#A7C7E7] bg-[#FFFFFF] shadow-xs">
                    <ArrowLeftRight className="h-3.5 w-3.5 text-[#142D4E]" />
                  </div>

                  <div className="seek-compare-right rounded-lg border border-[#A7C7E7] bg-[#FFFFFF] p-3">
                    <div className="font-bold text-[#142D4E]">Realisasi</div>
                    <div className="mt-1 font-bold text-[#142D4E] tabular-nums">
                      {campaign.sesudah.anggaran
                        ? formatCurrencyIDR(campaign.sesudah.anggaran)
                        : '—'}
                    </div>
                  </div>
                </div>
                <div className="mt-3 space-y-2 border-t border-[#EEF5FB] pt-3">
                  {evaluation.perbandinganKpi.slice(0, 3).map((k) => (
                    <div
                      key={k.id}
                      className="flex items-center justify-between text-xs"
                    >
                      <span className="truncate font-semibold text-[#142D4E]">
                        {k.nama}
                      </span>
                      <span className="font-bold text-[#365C7D] tabular-nums shrink-0">
                        {formatNumberId(k.capaian)} / {formatNumberId(k.target)} ({k.persentase}%)
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Scene 05: Effectiveness Evaluation */}
              <div
                ref={(el) => {
                  cardRefs.current[4] = el;
                }}
                className={`w-full max-w-lg rounded-xl border border-[#A7C7E7] bg-[#FFFFFF] p-6 shadow-md ${cardVisibilityClass(4)}`}
              >
                <div className="flex items-center justify-between border-b border-[#EEF5FB] pb-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#365C7D]">
                    <BarChart3 className="h-4 w-4 text-[#142D4E]" />
                    05 · Efektivitas
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-bold ${
                      isEffective
                        ? 'text-[#1B6B4F]'
                        : evaluation.status === 'Belum Efektif'
                          ? 'text-[#A8383B]'
                          : 'text-[#365C7D]'
                    }`}
                  >
                    {isEffective ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <AlertTriangle className="h-3.5 w-3.5" />
                    )}
                    {evaluation.status}
                  </span>
                </div>
                <div className="mt-4 flex items-baseline justify-between">
                  <div>
                    <div className="text-xs text-[#365C7D]">Rata-Rata KPI</div>
                    <div
                      className={`mt-1 text-3xl font-bold tabular-nums ${
                        isEffective
                          ? 'text-[#1B6B4F]'
                          : evaluation.status === 'Belum Efektif'
                            ? 'text-[#A8383B]'
                            : 'text-[#142D4E]'
                      }`}
                    >
                      {evaluation.siapDievaluasi
                        ? `${evaluation.rataRataPencapaian}%`
                        : '—'}
                    </div>
                  </div>
                  <div className="text-right text-xs text-[#365C7D] tabular-nums">
                    <div>≥ {EFFECTIVENESS_THRESHOLD}%</div>
                    <div className="mt-1 font-bold text-[#142D4E]">
                      {evaluation.jumlahKpiTercapai}/{evaluation.totalKpi} KPI
                    </div>
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  {evaluation.perbandinganKpi.slice(0, 3).map((k) => (
                    <div key={k.id} className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="truncate font-semibold text-[#142D4E]">{k.nama}</span>
                        <span className="font-bold text-[#142D4E] tabular-nums">{k.persentase}%</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-sm bg-[#EEF5FB]">
                        <div
                          className={`h-full ${
                            k.persentase >= EFFECTIVENESS_THRESHOLD
                              ? 'bg-[#1F4268]'
                              : 'bg-[#C97B7D]'
                          }`}
                          style={{ width: `${Math.min(100, (k.persentase / 120) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Scene 06: Recommendations */}
              <div
                ref={(el) => {
                  cardRefs.current[5] = el;
                }}
                className={`w-full max-w-lg rounded-xl border border-[#A7C7E7] bg-[#FFFFFF] p-6 shadow-md ${cardVisibilityClass(5)}`}
              >
                <div className="flex items-center justify-between border-b border-[#EEF5FB] pb-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#365C7D]">
                    <Wrench className="h-4 w-4 text-[#142D4E]" />
                    06 · Perbaikan
                  </span>
                  <span className="text-xs font-semibold text-[#365C7D] tabular-nums">
                    {activeImprovements.length} opsi
                  </span>
                </div>
                <div className="mt-4 space-y-2">
                  {activeImprovements.slice(0, 3).map((opt) => (
                    <div
                      key={opt.id}
                      className="rounded-lg border border-[#D6E7F5] bg-[#EEF5FB]/55 px-3.5 py-2.5 text-xs font-bold text-[#142D4E]"
                    >
                      {opt.judul}
                    </div>
                  ))}
                </div>
              </div>

              {/* Scene 07: Final Report Consolidation */}
              <div
                ref={(el) => {
                  cardRefs.current[6] = el;
                }}
                className={`w-full max-w-lg rounded-xl border border-[#142D4E]/35 bg-[#FFFFFF] p-6 shadow-md ${cardVisibilityClass(6)}`}
              >
                <div className="flex items-center justify-between border-b-2 border-[#D6E7F5] pb-3">
                  <div>
                    <div className="text-[11px] font-bold text-[#365C7D]">
                      07 · LAPORAN
                    </div>
                    <div className="mt-0.5 text-sm font-bold text-[#142D4E]">
                      {campaign.nama || 'Laporan Kampanye'}
                    </div>
                  </div>
                  <FileText className="h-5 w-5 text-[#142D4E]" />
                </div>
                <p className="mt-3 text-xs leading-relaxed text-[#365C7D]">
                  {evaluation.status} · {evaluation.rataRataPencapaian}% ({evaluation.jumlahKpiTercapai}/{evaluation.totalKpi} KPI)
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#EEF5FB] pt-3">
                  <span className="text-xs font-semibold text-[#365C7D]">
                    PDF · CSV · HTML
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectCampaignAndGo(campaign.id, 'laporan')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#142D4E] px-3.5 py-2 text-xs font-bold text-[#FFFFFF] transition-colors hover:bg-[#1F4268]"
                  >
                    <span>Buka</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
