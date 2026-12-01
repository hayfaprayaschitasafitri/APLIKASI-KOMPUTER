import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calculator,
  CheckCircle2,
  CheckSquare,
  ClipboardCheck,
  TrendingDown,
  TrendingUp,
  Wrench,
} from 'lucide-react';
import { Campaign, KpiIndicator, PageId } from '../types/campaign';
import {
  EFFECTIVENESS_THRESHOLD,
  IMPROVEMENT_OPTIONS,
  calculateDurationDays,
  evaluateCampaign,
  formatCurrencyIDR,
  formatDateId,
  formatNumberId,
  getSuggestedImprovementIds,
} from '../data/mockCampaigns';
import {
  SEEK_MOTION,
  ensureGsapRegistered,
  usePrefersReducedMotion,
} from '../motion/motionConfig';
import { EditorialSectionDivider } from './AcademicOrnaments';
import { KineticText } from './motion/KineticText';
import { CountUpNumber } from './motion/SpatialPrimitives';

interface EvaluationViewProps {
  campaign: Campaign;
  onUpdateCampaign: (updated: Campaign) => void;
  onNavigate: (page: PageId) => void;
  onGenerateReport: () => void;
}

export const EvaluationView: React.FC<EvaluationViewProps> = ({
  campaign,
  onUpdateCampaign,
  onNavigate,
  onGenerateReport,
}) => {
  const [hoveredKpiId, setHoveredKpiId] = useState<string | null>(null);
  const [improvementError, setImprovementError] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const rootRef = useRef<HTMLDivElement | null>(null);

  const evaluation = evaluateCampaign(campaign);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reducedMotion || !evaluation.siapDievaluasi) return;

    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      gsap.from('.seek-eval-banner', {
        scale: 0.975,
        y: 16,
        opacity: 0,
        duration: 0.65,
        ease: SEEK_MOTION.easeSettle,
        clearProps: 'transform,opacity',
      });

      const svgBars = root.querySelectorAll<SVGRectElement>('.seek-eval-svg-bar');
      if (svgBars.length) {
        gsap.fromTo(
          svgBars,
          { scaleY: 0, transformOrigin: 'center bottom' },
          {
            scaleY: 1,
            duration: 0.72,
            stagger: 0.05,
            ease: SEEK_MOTION.easeSettle,
            scrollTrigger: {
              trigger: svgBars[0],
              start: 'top 90%',
              end: 'bottom 10%',
              toggleActions: 'play reverse play reverse',
            },
          }
        );
      }

      const hBars = root.querySelectorAll<HTMLElement>('.seek-eval-bar');
      if (hBars.length) {
        gsap.fromTo(
          hBars,
          { scaleX: 0, transformOrigin: 'left center' },
          {
            scaleX: 1,
            duration: 0.75,
            stagger: 0.055,
            ease: SEEK_MOTION.easeSettle,
            scrollTrigger: {
              trigger: hBars[0],
              start: 'top 90%',
              end: 'bottom 10%',
              toggleActions: 'play reverse play reverse',
            },
          }
        );
      }

      const recCards = root.querySelectorAll<HTMLElement>('.seek-rec-card');
      if (recCards.length) {
        gsap.fromTo(
          recCards,
          { y: 18, opacity: 0.2 },
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            stagger: 0.075,
            ease: SEEK_MOTION.easeSettle,
            scrollTrigger: {
              trigger: recCards[0],
              start: 'top 92%',
              end: 'bottom 8%',
              toggleActions: 'play reverse play reverse',
            },
          }
        );
      }
    }, root);

    return () => ctx.revert();
  }, [reducedMotion, evaluation.siapDievaluasi, campaign.id]);

  if (!evaluation.siapDievaluasi) {
    return (
      <div className="space-y-6">
        <div className="border-b border-[#D6E7F5] pb-5">
          <p className="text-xs leading-relaxed font-semibold tracking-[0.022em] text-[#365C7D]">
            Tahap 4 dari 5 · Analisis &amp; Keputusan
          </p>
          <h2 className="mt-1.5 text-xl leading-[1.32] font-bold tracking-[0.005em] text-[#142D4E]">
            Evaluasi Efektivitas Kampanye
          </h2>
        </div>

        <section className="rounded-lg border border-[#A7C7E7] bg-[#EEF5FB] p-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <ClipboardCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#365C7D]" />
              <div>
                <h3 className="text-base leading-[1.4] font-bold tracking-[0.008em] text-[#142D4E]">
                  Data Evaluasi Belum Lengkap
                </h3>
                <p className="mt-1.5 text-sm leading-[1.68] tracking-[0.006em] text-[#142D4E]/90">
                  {evaluation.ringkasanKeputusan} Lengkapi data sebelum dan setelah kampanye untuk melihat perbandingan otomatis, grafik KPI, dan keputusan efektivitas.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('sesudah')}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#142D4E] bg-[#142D4E] px-4 py-2.5 text-sm leading-none font-bold tracking-[0.015em] text-[#FFFFFF] transition-colors hover:bg-[#1F4268] whitespace-nowrap shrink-0"
            >
              <span>Lengkapi Data Setelah Kampanye</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      </div>
    );
  }

  const isEffective = evaluation.status === 'Efektif';
  const weakKpis = evaluation.perbandinganKpi.filter(
    (k) => k.persentase < EFFECTIVENESS_THRESHOLD
  );

  const durasiRencana = calculateDurationDays(
    campaign.sebelum.periodeMulai,
    campaign.sebelum.periodeSelesai
  );
  const durasiAktual = calculateDurationDays(
    campaign.sesudah.periodeMulai,
    campaign.sesudah.periodeSelesai
  );
  const selisihDurasi =
    durasiRencana !== null && durasiAktual !== null
      ? durasiAktual - durasiRencana
      : null;

  const toggleImprovementOption = (optionId: string) => {
    const exists = campaign.perbaikanDipilih.includes(optionId);
    const nextList = exists
      ? campaign.perbaikanDipilih.filter((id) => id !== optionId)
      : [...campaign.perbaikanDipilih, optionId];
    onUpdateCampaign({
      ...campaign,
      perbaikanDipilih: nextList,
      terakhirDiperbarui: new Date().toISOString().slice(0, 10),
    });
    setImprovementError(false);
  };

  const handleApplyAutoRecommendations = () => {
    const suggestedIds = getSuggestedImprovementIds(evaluation);
    const weakListText = weakKpis
      .map(
        (k) =>
          `${k.nama} (capaian ${k.persentase}%, kurang ${(
            EFFECTIVENESS_THRESHOLD - k.persentase
          ).toFixed(1)}% dari standar minimal)`
      )
      .join('; ');

    const generatedNote = weakKpis.length
      ? `Prioritas perbaikan difokuskan pada indikator di bawah standar efektivitas (${weakListText}). Lakukan evaluasi kanal, penyesuaian pesan, dan pemantauan berkala pada siklus kampanye berikutnya.`
      : campaign.catatanPerbaikan;

    onUpdateCampaign({
      ...campaign,
      perbaikanDipilih: suggestedIds,
      catatanPerbaikan: campaign.catatanPerbaikan.trim()
        ? campaign.catatanPerbaikan
        : generatedNote,
      terakhirDiperbarui: new Date().toISOString().slice(0, 10),
    });
    setImprovementError(false);
  };

  const handleProceedToReport = () => {
    if (
      !isEffective &&
      campaign.perbaikanDipilih.length === 0 &&
      campaign.catatanPerbaikan.trim().length === 0
    ) {
      setImprovementError(true);
      return;
    }
    setImprovementError(false);
    onGenerateReport();
  };

  const renderIndicatorBadge = (indikator: KpiIndicator) => {
    switch (indikator) {
      case 'Melampaui Target':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1B6B4F]">
            <TrendingUp className="h-3.5 w-3.5" />
            <span>Melampaui Target</span>
          </span>
        );
      case 'Tercapai':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#142D4E]">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#365C7D]" />
            <span>Tercapai</span>
          </span>
        );
      case 'Perlu Peningkatan':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#365C7D]">
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>Perlu Peningkatan</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#A8383B]">
            <TrendingDown className="h-3.5 w-3.5" />
            <span>Di Bawah Target</span>
          </span>
        );
    }
  };

  const maxChartPercent = Math.max(
    120,
    ...evaluation.perbandinganKpi.map((k) => Math.ceil(k.persentase / 10) * 10)
  );

  const budgetMax = Math.max(
    campaign.sebelum.anggaran ?? 1,
    campaign.sesudah.anggaran ?? 1
  );

  return (
    <div ref={rootRef} className="space-y-8">
      {/* Unboxed Page Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#D6E7F5] pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs leading-relaxed font-semibold tracking-[0.022em] text-[#365C7D]">
            Tahap 4/5 · {campaign.kode}
          </p>
          <KineticText
            as="h2"
            mode="mount"
            text={campaign.nama}
            className="mt-1 text-xl leading-[1.32] font-bold tracking-[0.005em] text-[#142D4E]"
          />
        </div>

        <button
          type="button"
          onClick={handleProceedToReport}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#142D4E] bg-[#142D4E] px-4 py-2.5 text-sm leading-none font-bold tracking-[0.015em] text-[#FFFFFF] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#1F4268] whitespace-nowrap shrink-0"
        >
          <span>Susun Laporan</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* Automatic Rule-Based Decision Banner */}
      <section
        className={`seek-eval-banner rounded-lg border p-5 ${
          isEffective
            ? 'border-[#A7C7E7] bg-[#EEF5FB]'
            : 'border-[#E5C5C6] bg-[#FDF4F4]'
        }`}
      >
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex items-start gap-3.5">
            {isEffective ? (
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#1B6B4F]" />
            ) : (
              <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-[#A8383B]" />
            )}
            <div>
              <div className="flex items-center gap-1.5 text-xs leading-snug font-bold tracking-[0.018em] text-[#365C7D]">
                <Calculator className="h-3.5 w-3.5 text-[#142D4E]" />
                <span>Keputusan Otomatis (≥ {EFFECTIVENESS_THRESHOLD}%)</span>
              </div>
              <h3 className="mt-1 text-lg leading-[1.35] font-bold tracking-[0.006em] text-[#142D4E]">
                <span className={isEffective ? 'text-[#1B6B4F]' : 'text-[#A8383B]'}>
                  {evaluation.status}
                </span>
              </h3>
              <p className="mt-1 max-w-2xl text-sm leading-[1.6] text-[#142D4E]/90">
                {evaluation.ringkasanKeputusan}
              </p>

              {/* Transparent Formula Breakdown */}
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#D6E7F5] pt-2.5 text-xs text-[#365C7D] tabular-nums">
                <span>
                  ({evaluation.perbandinganKpi.map((k) => `${k.persentase}%`).join(' + ')}) / {evaluation.totalKpi} ={' '}
                  <strong className="text-[#142D4E]">{evaluation.rataRataPencapaian}%</strong>
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-5 border-t border-[#D6E7F5] pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6 shrink-0">
            <div>
              <div className="text-xs font-medium text-[#365C7D]">Rata-Rata KPI</div>
              <div
                className={`mt-1 text-2xl font-bold tabular-nums ${
                  isEffective ? 'text-[#1B6B4F]' : 'text-[#A8383B]'
                }`}
              >
                <CountUpNumber value={evaluation.rataRataPencapaian} decimals={1} suffix="%" />
              </div>
            </div>
            <div>
              <div className="text-xs font-medium text-[#365C7D]">KPI Tercapai</div>
              <div className="mt-1 text-2xl font-bold text-[#142D4E] tabular-nums">
                <CountUpNumber value={evaluation.jumlahKpiTercapai} />/{evaluation.totalKpi}
              </div>
            </div>
            <div>
              <div className="text-xs font-medium text-[#365C7D]">Serapan</div>
              <div className="mt-1 text-2xl font-bold text-[#142D4E] tabular-nums">
                <CountUpNumber value={evaluation.efisiensiAnggaran} decimals={1} suffix="%" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Automated Before vs After Comparison Matrix */}
      <section className="space-y-3">
        <KineticText
          as="h3"
          mode="scroll"
          text="Sebelum vs Sesudah"
          className="text-base leading-[1.38] font-bold tracking-[0.008em] text-[#142D4E]"
        />

        <div className="overflow-x-auto rounded-lg border border-[#D6E7F5] bg-[#FFFFFF]">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#D6E7F5] bg-[#EEF5FB] text-xs leading-snug font-bold tracking-[0.02em] text-[#142D4E]">
                <th className="w-40 px-5 py-3">Parameter</th>
                <th className="px-4 py-3">Rencana</th>
                <th className="px-4 py-3">Realisasi</th>
                <th className="w-44 px-5 py-3">Hasil</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF5FB]">
              <tr>
                <td className="px-5 py-3.5 font-bold tracking-[0.006em] text-[#142D4E]">
                  Tujuan Kampanye
                </td>
                <td className="px-4 py-3.5 text-xs leading-[1.68] tracking-[0.008em] text-[#365C7D]">
                  {campaign.sebelum.tujuan}
                </td>
                <td className="px-4 py-3.5 text-xs leading-[1.68] tracking-[0.008em] text-[#142D4E]">
                  {campaign.sesudah.tujuan}
                </td>
                <td className="px-5 py-3.5 text-xs font-bold tracking-[0.01em]">
                  <span className={isEffective ? 'text-[#1B6B4F]' : 'text-[#A8383B]'}>
                    {isEffective ? 'Selaras & Tercapai' : 'Tercapai Sebagian'}
                  </span>
                </td>
              </tr>
              <tr>
                <td className="px-5 py-3.5 font-bold tracking-[0.006em] text-[#142D4E]">
                  Target Audiens
                </td>
                <td className="px-4 py-3.5 text-xs leading-[1.68] tracking-[0.008em] text-[#365C7D]">
                  {campaign.sebelum.targetAudiens}
                </td>
                <td className="px-4 py-3.5 text-xs leading-[1.68] tracking-[0.008em] text-[#142D4E]">
                  {campaign.sesudah.targetAudiens}
                </td>
                <td className="px-5 py-3.5 text-xs font-bold tracking-[0.01em] text-[#142D4E]">
                  Terjangkau &amp; Terukur
                </td>
              </tr>
              <tr>
                <td className="px-5 py-3.5 font-bold text-[#142D4E]">
                  Periode Kampanye
                </td>
                <td className="px-4 py-3.5 text-xs text-[#365C7D] tabular-nums">
                  <div>
                    {formatDateId(campaign.sebelum.periodeMulai)} –{' '}
                    {formatDateId(campaign.sebelum.periodeSelesai)}
                  </div>
                  {durasiRencana !== null && (
                    <div className="mt-0.5 text-[#365C7D]">
                      Durasi rencana: {durasiRencana} hari
                    </div>
                  )}
                </td>
                <td className="px-4 py-3.5 text-xs text-[#142D4E] tabular-nums">
                  <div>
                    {formatDateId(campaign.sesudah.periodeMulai)} –{' '}
                    {formatDateId(campaign.sesudah.periodeSelesai)}
                  </div>
                  {durasiAktual !== null && (
                    <div className="mt-0.5 text-[#365C7D]">
                      Durasi aktual: {durasiAktual} hari
                    </div>
                  )}
                </td>
                <td className="px-5 py-3.5 text-xs font-bold tabular-nums">
                  {selisihDurasi === null ? (
                    '—'
                  ) : selisihDurasi === 0 &&
                    campaign.sebelum.periodeMulai === campaign.sesudah.periodeMulai ? (
                    <span className="text-[#1B6B4F]">Tepat Jadwal (0 hari)</span>
                  ) : (
                    <span className="text-[#365C7D]">
                      Selisih durasi {selisihDurasi > 0 ? `+${selisihDurasi}` : selisihDurasi} hari
                    </span>
                  )}
                </td>
              </tr>
              <tr>
                <td className="px-5 py-3.5 font-bold text-[#142D4E]">
                  Anggaran Kampanye
                </td>
                <td className="px-4 py-3.5 text-xs font-semibold text-[#365C7D] tabular-nums">
                  {formatCurrencyIDR(campaign.sebelum.anggaran)}
                </td>
                <td className="px-4 py-3.5 text-xs font-bold text-[#142D4E] tabular-nums">
                  {formatCurrencyIDR(campaign.sesudah.anggaran)}
                </td>
                <td className="px-5 py-3.5 text-xs font-bold tabular-nums">
                  <span
                    className={
                      evaluation.selisihAnggaran <= 0
                        ? 'text-[#1B6B4F]'
                        : 'text-[#A8383B]'
                    }
                  >
                    {evaluation.selisihAnggaran <= 0 ? 'Efisien (' : 'Lebih ('}
                    {evaluation.selisihAnggaran > 0 ? '+' : ''}
                    {formatCurrencyIDR(evaluation.selisihAnggaran)})
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Visual Comparison Charts */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Grouped Comparison Chart (Normalized Index 100% = Target) */}
        <div className="rounded-lg border border-[#D6E7F5] bg-[#FFFFFF] p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D6E7F5] pb-3.5">
            <div>
              <h3 className="text-base leading-[1.38] font-bold tracking-[0.008em] text-[#142D4E]">
                Target vs Capaian KPI
              </h3>
              <p className="mt-0.5 text-xs text-[#365C7D]">
                Target 100% · Batas efektif {EFFECTIVENESS_THRESHOLD}%
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#142D4E]">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs border border-[#A7C7E7] bg-[#EEF5FB]" />
                Target
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs border border-[#142D4E] bg-[#1F4268]" />
                ≥ 100%
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs border border-[#365C7D] bg-[#A7C7E7]" />
                85–99%
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs border border-[#A8383B] bg-[#D99B9D]" />
                &lt; 85%
              </span>
            </div>
          </div>

          <div className="mt-4">
            <svg
              viewBox="0 0 560 265"
              className="w-full overflow-visible"
              role="img"
              aria-label="Grafik batang perbandingan target dan capaian aktual KPI"
            >
              {/* Grid lines */}
              {[0, 25, 50, 75, 100, 125].map((tick) => {
                if (tick > maxChartPercent) return null;
                const y = 210 - (tick / maxChartPercent) * 175;
                return (
                  <g key={tick}>
                    <line
                      x1={48}
                      y1={y}
                      x2={530}
                      y2={y}
                      stroke={tick === 100 ? '#A7C7E7' : '#EEF5FB'}
                      strokeDasharray={tick === 100 ? '4 3' : undefined}
                      strokeWidth={tick === 100 ? 1.25 : 1}
                    />
                    <text
                      x={40}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-[#365C7D] text-[10px]"
                    >
                      {tick}%
                    </text>
                  </g>
                );
              })}

              {/* Threshold 85% line */}
              {(() => {
                const yThresh =
                  210 - (EFFECTIVENESS_THRESHOLD / maxChartPercent) * 175;
                return (
                  <g>
                    <line
                      x1={48}
                      y1={yThresh}
                      x2={530}
                      y2={yThresh}
                      stroke="#142D4E"
                      strokeDasharray="3 3"
                      strokeWidth={1.35}
                    />
                    <text
                      x={532}
                      y={yThresh + 3}
                      className="fill-[#142D4E] text-[9px] font-bold"
                    >
                      85%
                    </text>
                  </g>
                );
              })()}

              {/* Bars */}
              {evaluation.perbandinganKpi.map((item, idx) => {
                const count = evaluation.perbandinganKpi.length;
                const groupWidth = 460 / count;
                const barWidth = Math.min(30, groupWidth * 0.3);
                const centerX = 58 + idx * groupWidth + groupWidth / 2;
                const targetHeight = (100 / maxChartPercent) * 175;
                const actualHeight =
                  (Math.min(item.persentase, maxChartPercent) / maxChartPercent) *
                  175;
                const isHovered = hoveredKpiId === item.id;
                const actualFill =
                  item.persentase >= 100
                    ? '#1F4268'
                    : item.persentase >= EFFECTIVENESS_THRESHOLD
                      ? '#A7C7E7'
                      : '#D99B9D';
                const actualStroke =
                  item.persentase >= 100
                    ? '#142D4E'
                    : item.persentase >= EFFECTIVENESS_THRESHOLD
                      ? '#365C7D'
                      : '#A8383B';

                return (
                  <g
                    key={item.id}
                    onMouseEnter={() => setHoveredKpiId(item.id)}
                    onMouseLeave={() => setHoveredKpiId(null)}
                    className="cursor-pointer"
                  >
                    {isHovered && (
                      <rect
                        x={centerX - barWidth - 10}
                        y={22}
                        width={barWidth * 2 + 20}
                        height={196}
                        rx={6}
                        fill="#EEF5FB"
                        opacity={0.85}
                      />
                    )}
                    {/* Target bar */}
                    <rect
                      x={centerX - barWidth - 3}
                      y={210 - targetHeight}
                      width={barWidth}
                      height={targetHeight}
                      rx={2}
                      fill="#EEF5FB"
                      stroke="#A7C7E7"
                      strokeWidth={1}
                      className="seek-eval-svg-bar"
                    />
                    <text
                      x={centerX - barWidth / 2 - 3}
                      y={210 - targetHeight - 6}
                      textAnchor="middle"
                      className="fill-[#365C7D] text-[9px] font-semibold"
                    >
                      100%
                    </text>

                    {/* Actual bar */}
                    <rect
                      x={centerX + 3}
                      y={210 - actualHeight}
                      width={barWidth}
                      height={actualHeight}
                      rx={2}
                      fill={actualFill}
                      stroke={actualStroke}
                      strokeWidth={1}
                      className="seek-eval-svg-bar"
                    />
                    <text
                      x={centerX + 3 + barWidth / 2}
                      y={210 - actualHeight - 6}
                      textAnchor="middle"
                      className="fill-[#142D4E] text-[10px] font-bold"
                    >
                      {item.persentase}%
                    </text>

                    {/* X-axis label */}
                    <text
                      x={centerX}
                      y={230}
                      textAnchor="middle"
                      className="fill-[#142D4E] text-[11px] font-bold"
                    >
                      KPI {idx + 1}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Interactive Detail Box & Legend Mapping */}
            <div className="mt-2 border-t border-[#EEF5FB] pt-3 text-xs">
              {hoveredKpiId ? (
                (() => {
                  const found = evaluation.perbandinganKpi.find(
                    (i) => i.id === hoveredKpiId
                  );
                  return found ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-[#EEF5FB] px-3 py-2">
                      <span className="font-bold text-[#142D4E]">
                        {found.nama}
                      </span>
                      <span className="font-semibold text-[#142D4E] tabular-nums">
                        Target: {formatNumberId(found.target)} {found.satuan} ·
                        Capaian: {formatNumberId(found.capaian)} {found.satuan} (
                        {found.persentase}%)
                      </span>
                    </div>
                  ) : null;
                })()
              ) : (
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {evaluation.perbandinganKpi.map((k, idx) => (
                    <div
                      key={k.id}
                      className="flex items-center justify-between gap-2 text-[#365C7D]"
                    >
                      <span className="truncate">
                        <strong className="text-[#142D4E]">KPI {idx + 1}:</strong>{' '}
                        {k.nama}
                      </span>
                      <span className="text-[11px] font-semibold text-[#142D4E] tabular-nums shrink-0">
                        {formatNumberId(k.capaian)}/{formatNumberId(k.target)} {k.satuan}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Attainment Progress & Budget Realization Chart */}
        <div className="flex flex-col justify-between gap-6 rounded-lg border border-[#D6E7F5] bg-[#FFFFFF] p-6 lg:col-span-5">
          <div>
            <div className="border-b border-[#D6E7F5] pb-3">
              <h3 className="text-base leading-[1.38] font-bold tracking-[0.008em] text-[#142D4E]">
                Skor KPI &amp; Anggaran
              </h3>
              <p className="mt-0.5 text-xs text-[#365C7D]">
                Ambang {EFFECTIVENESS_THRESHOLD}% &amp; target 100%
              </p>
            </div>

            <div className="mt-5 space-y-4">
              {evaluation.perbandinganKpi.map((item, idx) => {
                const widthPct = Math.min(100, (item.persentase / 125) * 100);
                const thresholdPos = (EFFECTIVENESS_THRESHOLD / 125) * 100;
                const targetPos = (100 / 125) * 100;
                const barColor =
                  item.persentase >= 100
                    ? 'bg-[#1F4268]'
                    : item.persentase >= EFFECTIVENESS_THRESHOLD
                      ? 'bg-[#A7C7E7]'
                      : 'bg-[#C97B7D]';

                return (
                  <div key={item.id} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="truncate font-semibold text-[#142D4E]">
                        {idx + 1}. {item.nama}
                      </span>
                      <span className="font-bold text-[#142D4E] tabular-nums shrink-0">
                        {item.persentase}%
                      </span>
                    </div>
                    <div className="relative h-3 w-full overflow-hidden rounded-sm bg-[#EEF5FB]">
                      <div
                        className={`seek-eval-bar h-full transition-all duration-300 ${barColor}`}
                        style={{ width: `${widthPct}%` }}
                      />
                      <div
                        className="absolute inset-y-0 w-0.5 bg-[#142D4E]"
                        style={{ left: `${thresholdPos}%` }}
                        title={`Ambang Batas ${EFFECTIVENESS_THRESHOLD}%`}
                      />
                      <div
                        className="absolute inset-y-0 w-0.5 bg-[#365C7D]"
                        style={{ left: `${targetPos}%` }}
                        title="Target 100%"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Visual Budget Comparison */}
          <div className="border-t border-[#D6E7F5] pt-4">
            <div className="flex items-center justify-between text-xs font-bold text-[#142D4E]">
              <span>Perbandingan Anggaran</span>
              <span className="text-[#365C7D] tabular-nums">
                Serapan: {evaluation.efisiensiAnggaran}%
              </span>
            </div>

            <div className="mt-3 space-y-2.5 text-xs">
              <div>
                <div className="flex justify-between text-[#365C7D]">
                  <span>Anggaran Rencana</span>
                  <span className="font-semibold text-[#142D4E] tabular-nums">
                    {formatCurrencyIDR(campaign.sebelum.anggaran)}
                  </span>
                </div>
                <div className="mt-1 h-2.5 w-full overflow-hidden rounded-sm bg-[#EEF5FB]">
                  <div
                    className="seek-eval-bar h-full bg-[#D6E7F5]"
                    style={{
                      width: `${Math.round(
                        ((campaign.sebelum.anggaran ?? 0) / budgetMax) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[#365C7D]">
                  <span>Anggaran Realisasi</span>
                  <span className="font-bold text-[#142D4E] tabular-nums">
                    {formatCurrencyIDR(campaign.sesudah.anggaran)}
                  </span>
                </div>
                <div className="mt-1 h-2.5 w-full overflow-hidden rounded-sm bg-[#EEF5FB]">
                  <div
                    className={`seek-eval-bar h-full ${
                      evaluation.selisihAnggaran <= 0
                        ? 'bg-[#A7C7E7]'
                        : 'bg-[#C97B7D]'
                    }`}
                    style={{
                      width: `${Math.round(
                        ((campaign.sesudah.anggaran ?? 0) / budgetMax) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <EditorialSectionDivider />

      {/* Detailed KPI Comparison Table */}
      <section className="space-y-3">
        <KineticText
          as="h3"
          mode="scroll"
          text="Rincian KPI"
          className="text-base leading-[1.38] font-bold tracking-[0.008em] text-[#142D4E]"
        />

        <div className="overflow-x-auto rounded-lg border border-[#D6E7F5] bg-[#FFFFFF]">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#D6E7F5] bg-[#EEF5FB] text-xs leading-snug font-bold tracking-[0.02em] text-[#142D4E]">
                <th className="px-5 py-3">Indikator</th>
                <th className="px-4 py-3 text-right">Target</th>
                <th className="px-4 py-3 text-right">Capaian</th>
                <th className="px-4 py-3 text-right">Selisih</th>
                <th className="px-4 py-3 text-right">Skor</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF5FB]">
              {evaluation.perbandinganKpi.map((row, idx) => (
                <tr key={row.id} className="hover:bg-[#F3F5F7]">
                  <td className="px-5 py-3.5">
                    <div className="font-semibold text-[#142D4E]">
                      {idx + 1}. {row.nama}
                    </div>
                    <div className="text-xs text-[#365C7D]">Satuan: {row.satuan}</div>
                  </td>
                  <td className="px-4 py-3.5 text-right text-xs text-[#365C7D] tabular-nums whitespace-nowrap">
                    {formatNumberId(row.target)} {row.satuan}
                  </td>
                  <td className="px-4 py-3.5 text-right text-xs font-bold text-[#142D4E] tabular-nums whitespace-nowrap">
                    {formatNumberId(row.capaian)} {row.satuan}
                  </td>
                  <td
                    className={`px-4 py-3.5 text-right text-xs font-semibold tabular-nums whitespace-nowrap ${
                      row.selisih >= 0 ? 'text-[#1B6B4F]' : 'text-[#A8383B]'
                    }`}
                  >
                    {row.selisih >= 0 ? '+' : ''}
                    {formatNumberId(row.selisih)} {row.satuan}
                  </td>
                  <td className="px-4 py-3.5 text-right text-xs font-bold text-[#142D4E] tabular-nums whitespace-nowrap">
                    {row.persentase}%
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    {renderIndicatorBadge(row.indikator)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Rekomendasi Perbaikan Kampanye (Mandatory when Belum Efektif) */}
      {!isEffective && (
        <section className="rounded-lg border border-[#A7C7E7] bg-[#FFFFFF] p-6">
          <div className="flex flex-col justify-between gap-4 border-b border-[#D6E7F5] pb-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5">
              <Wrench className="h-4 w-4 shrink-0 text-[#365C7D]" />
              <h3 className="text-base leading-[1.38] font-bold tracking-[0.008em] text-[#142D4E]">
                Rekomendasi Perbaikan
              </h3>
            </div>

            <button
              type="button"
              onClick={handleApplyAutoRecommendations}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#A7C7E7] bg-[#EEF5FB] px-3.5 py-2 text-xs leading-none font-bold tracking-[0.015em] text-[#142D4E] transition-colors hover:bg-[#D6E7F5] whitespace-nowrap shrink-0"
            >
              <CheckSquare className="h-3.5 w-3.5 text-[#142D4E]" />
              <span>Isi Otomatis</span>
            </button>
          </div>

          {/* Weak KPI Breakdown */}
          {weakKpis.length > 0 && (
            <div className="mt-4 rounded-lg border border-[#E5C5C6] bg-[#FDF4F4] p-4">
              <div className="text-xs leading-snug font-bold tracking-[0.015em] text-[#A8383B]">
                Indikator KPI yang Memerlukan Perbaikan ({weakKpis.length} Indikator di bawah {EFFECTIVENESS_THRESHOLD}%):
              </div>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed tracking-[0.01em] text-[#142D4E]">
                {weakKpis.map((k) => (
                  <li key={k.id} className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[#142D4E]">{k.nama}</span>
                    <span className="font-bold text-[#A8383B] tabular-nums">
                      Capaian {k.persentase}% (Selisih {formatNumberId(k.selisih)} {k.satuan})
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {improvementError && (
            <div className="mt-4 rounded-lg border border-[#E5C5C6] bg-[#FDF4F4] px-4 py-3 text-xs leading-relaxed tracking-[0.01em] font-semibold text-[#A8383B]">
              Pilih minimal satu opsi rekomendasi perbaikan atau isi catatan rencana perbaikan sebelum menyusun Laporan Evaluasi.
            </div>
          )}

          <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
            {IMPROVEMENT_OPTIONS.map((option) => {
              const checked = campaign.perbaikanDipilih.includes(option.id);
              return (
                <label
                  key={option.id}
                  className={`seek-rec-card flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-xs ${
                    checked
                      ? 'border-[#142D4E] bg-[#EEF5FB]'
                      : 'border-[#D6E7F5] bg-[#FFFFFF] hover:bg-[#F3F5F7]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleImprovementOption(option.id)}
                    className="mt-1 h-4 w-4 rounded border-[#A7C7E7] accent-[#142D4E]"
                  />
                  <div>
                    <div className="text-sm leading-snug font-bold tracking-[0.008em] text-[#142D4E]">
                      {option.judul}
                    </div>
                    <p className="mt-1.5 text-xs leading-[1.65] tracking-[0.01em] text-[#365C7D]">
                      {option.deskripsi}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>

          <div className="mt-5">
            <label
              htmlFor="catatan-perbaikan"
              className="block text-sm font-semibold text-[#142D4E]"
            >
              Catatan Rencana Perbaikan Spesifik
            </label>
            <textarea
              id="catatan-perbaikan"
              rows={3}
              value={campaign.catatanPerbaikan}
              onChange={(e) => {
                onUpdateCampaign({
                  ...campaign,
                  catatanPerbaikan: e.target.value,
                  terakhirDiperbarui: new Date().toISOString().slice(0, 10),
                });
                setImprovementError(false);
              }}
              placeholder="Tuliskan langkah perbaikan lanjutan, jadwal tindak lanjut, atau penyesuaian strategi kampanye berikutnya..."
              className="mt-1.5 w-full rounded-lg border border-[#D6E7F5] bg-[#FFFFFF] px-3.5 py-2 text-sm text-[#142D4E] placeholder:text-[#365C7D]/60 focus:border-[#A7C7E7] focus:outline-none"
            />
          </div>
        </section>
      )}

      {/* Bottom Action Footer */}
      <div className="flex flex-col-reverse items-stretch justify-between gap-3 border-t border-[#D6E7F5] pt-5 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={() => onNavigate('sesudah')}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#D6E7F5] bg-[#FFFFFF] px-4 py-2.5 text-sm font-semibold text-[#142D4E] transition-colors hover:bg-[#EEF5FB]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Data Setelah</span>
        </button>

        <button
          type="button"
          onClick={handleProceedToReport}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#142D4E] bg-[#142D4E] px-5 py-2.5 text-sm font-bold text-[#FFFFFF] transition-colors hover:bg-[#1F4268] whitespace-nowrap"
        >
          <span>Susun Laporan</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
