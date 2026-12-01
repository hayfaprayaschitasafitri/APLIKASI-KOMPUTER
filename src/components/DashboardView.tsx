import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  Search,
  Trash2,
} from 'lucide-react';
import { Campaign, EffectivenessStatus, PageId } from '../types/campaign';
import {
  EFFECTIVENESS_THRESHOLD,
  evaluateCampaign,
  formatCurrencyIDR,
  formatDateId,
} from '../data/mockCampaigns';
import {
  SEEK_MOTION,
  ensureGsapRegistered,
  usePrefersReducedMotion,
} from '../motion/motionConfig';
import { EditorialSectionDivider } from './AcademicOrnaments';
import { HeroFloatingUniverse } from './motion/HeroFloatingUniverse';
import { EvaluationJourneyScroll } from './motion/EvaluationJourneyScroll';
import { KineticText } from './motion/KineticText';
import { CountUpNumber, SpatialCard } from './motion/SpatialPrimitives';

interface DashboardViewProps {
  campaigns: Campaign[];
  activeCampaignId: string;
  onSelectCampaignAndGo: (id: string, page: PageId) => void;
  onStartNewEvaluation: () => void;
  onDeleteCampaign: (id: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  campaigns,
  activeCampaignId,
  onSelectCampaignAndGo,
  onStartNewEvaluation,
  onDeleteCampaign,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Semua' | EffectivenessStatus>('Semua');
  const reducedMotion = usePrefersReducedMotion();
  const dashboardRef = useRef<HTMLDivElement | null>(null);

  const evaluatedList = useMemo(() => {
    return campaigns.map((campaign) => ({
      campaign,
      evaluation: evaluateCampaign(campaign),
    }));
  }, [campaigns]);

  const activeItem = useMemo(() => {
    return (
      evaluatedList.find((i) => i.campaign.id === activeCampaignId) ??
      evaluatedList[0]
    );
  }, [evaluatedList, activeCampaignId]);

  const stats = useMemo(() => {
    const total = evaluatedList.length;
    const efektif = evaluatedList.filter((i) => i.evaluation.status === 'Efektif').length;
    const belumEfektif = evaluatedList.filter(
      (i) => i.evaluation.status === 'Belum Efektif'
    ).length;
    const belumLengkap = evaluatedList.filter(
      (i) => i.evaluation.status === 'Belum Lengkap'
    ).length;

    const ready = evaluatedList.filter((i) => i.evaluation.siapDievaluasi);
    const avgKpi =
      ready.length > 0
        ? Number(
            (
              ready.reduce((acc, i) => acc + i.evaluation.rataRataPencapaian, 0) /
              ready.length
            ).toFixed(1)
          )
        : 0;

    const totalKpiMeasured = evaluatedList.reduce(
      (acc, i) => acc + i.campaign.kpis.length,
      0
    );

    const totalKpiAchieved = ready.reduce(
      (acc, i) => acc + i.evaluation.jumlahKpiTercapai,
      0
    );

    return {
      total,
      efektif,
      belumEfektif,
      belumLengkap,
      avgKpi,
      totalKpiMeasured,
      totalKpiAchieved,
    };
  }, [evaluatedList]);

  const filteredList = useMemo(() => {
    return evaluatedList.filter(({ campaign, evaluation }) => {
      const matchesSearch =
        campaign.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
        campaign.kode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        campaign.penanggungJawab.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus =
        statusFilter === 'Semua' || evaluation.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [evaluatedList, searchQuery, statusFilter]);

  // Bidirectional scroll-driven spatial reveals & bar choreography
  useEffect(() => {
    const root = dashboardRef.current;
    if (!root || reducedMotion) return;

    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.seek-scroll-reveal').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 24, scale: 0.986, opacity: 0.2 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.65,
            ease: SEEK_MOTION.easeSettle,
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              end: 'bottom 10%',
              toggleActions: 'play reverse play reverse',
            },
          }
        );
      });

      const barContainers = root.querySelectorAll<HTMLElement>('.seek-bar-group');
      barContainers.forEach((group) => {
        const bars = group.querySelectorAll<HTMLElement>('.seek-anim-bar');
        if (!bars.length) return;
        gsap.fromTo(
          bars,
          { scaleX: 0, transformOrigin: 'left center' },
          {
            scaleX: 1,
            duration: 0.78,
            stagger: 0.055,
            ease: SEEK_MOTION.easeSettle,
            scrollTrigger: {
              trigger: group,
              start: 'top 88%',
              end: 'bottom 12%',
              toggleActions: 'play reverse play reverse',
            },
          }
        );
      });

      const tableRows = root.querySelectorAll<HTMLElement>('.seek-table-row');
      if (tableRows.length) {
        gsap.fromTo(
          tableRows,
          { y: 12, opacity: 0.3 },
          {
            y: 0,
            opacity: 1,
            duration: 0.45,
            stagger: 0.04,
            ease: SEEK_MOTION.easeRestrained,
            scrollTrigger: {
              trigger: tableRows[0],
              start: 'top 92%',
              end: 'bottom 8%',
              toggleActions: 'play reverse play reverse',
            },
          }
        );
      }
    }, root);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [reducedMotion, evaluatedList.length]);

  const renderStatusLabel = (status: EffectivenessStatus) => {
    if (status === 'Efektif') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B6B4F]">
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>Efektif</span>
        </span>
      );
    }
    if (status === 'Belum Efektif') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#A8383B]">
          <AlertTriangle className="h-3.5 w-3.5" />
          <span>Belum Efektif</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#365C7D]">
        <Clock className="h-3.5 w-3.5" />
        <span>Belum Lengkap</span>
      </span>
    );
  };

  const workflowTrail = (() => {
    const activeCamp = activeItem?.campaign;
    const readyEval = Boolean(activeItem?.evaluation.siapDievaluasi);
    const preDone =
      activeCamp !== undefined &&
      activeCamp.nama.trim().length >= 3 &&
      activeCamp.sebelum.tujuan.trim().length >= 10 &&
      activeCamp.sebelum.targetAudiens.trim().length >= 5 &&
      Boolean(activeCamp.sebelum.periodeMulai) &&
      Boolean(activeCamp.sebelum.periodeSelesai) &&
      (activeCamp.sebelum.anggaran ?? 0) > 0 &&
      activeCamp.kpis.length > 0 &&
      activeCamp.kpis.every((k) => (k.target ?? 0) > 0 && k.nama.trim().length > 0);

    const steps = [
      { step: '01', label: 'Sebelum', page: 'sebelum' as PageId, unlocked: true, done: preDone },
      { step: '02', label: 'Validasi', page: 'validasi' as PageId, unlocked: true, done: preDone },
      { step: '03', label: 'Setelah', page: 'sesudah' as PageId, unlocked: preDone, done: readyEval },
      { step: '04', label: 'Evaluasi', page: 'evaluasi' as PageId, unlocked: readyEval, done: readyEval },
      { step: '05', label: 'Perbaikan', page: 'evaluasi' as PageId, unlocked: readyEval, done: readyEval },
      {
        step: '06',
        label: 'Laporan',
        page: 'laporan' as PageId,
        unlocked: readyEval,
        done: Boolean(activeCamp?.laporanDisusun && readyEval),
      },
    ];

    return (
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs leading-relaxed tracking-[0.012em]">
        {steps.map((item) => (
          <button
            key={item.step}
            type="button"
            onClick={() => onSelectCampaignAndGo(activeCampaignId, item.page)}
            className={`inline-flex items-center gap-1.5 border-b border-transparent pb-0.5 transition-colors ${
              item.done
                ? 'font-semibold text-[#142D4E] hover:border-[#A7C7E7]'
                : item.unlocked
                  ? 'font-medium text-[#142D4E] hover:border-[#A7C7E7]'
                  : 'text-[#365C7D]/45'
            }`}
          >
            <span className="font-bold text-[#365C7D] tabular-nums">{item.step}.</span>
            <span>{item.label}</span>
            {item.done && <CheckCircle2 className="h-3.5 w-3.5 text-[#1B6B4F]" />}
          </button>
        ))}
      </div>
    );
  })();

  return (
    <div ref={dashboardRef} className="space-y-8">
      {/* Floating 3D Campaign Universe Hero */}
      {activeItem && (
        <HeroFloatingUniverse
          activeCampaign={activeItem.campaign}
          activeEvaluation={activeItem.evaluation}
          avgKpiAll={stats.avgKpi}
          totalCampaigns={stats.total}
          onStartNewEvaluation={onStartNewEvaluation}
          onSelectCampaignAndGo={onSelectCampaignAndGo}
          workflowTrail={workflowTrail}
        />
      )}

      {/* Unified 4-Column Summary Strip with KPI Count-Ups */}
      <section aria-label="Ringkasan Kinerja Kampanye" className="seek-scroll-reveal space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm font-bold tracking-[0.015em] text-[#142D4E]">
            01. Ringkasan Kinerja
          </h3>
          <span className="text-xs text-[#365C7D] tabular-nums">
            Ambang Efektivitas: ≥ {EFFECTIVENESS_THRESHOLD}%
          </span>
        </div>

        <div className="grid grid-cols-1 divide-y divide-[#D6E7F5] rounded-lg border border-[#D6E7F5] border-t-2 border-t-[#142D4E] bg-[#FFFFFF] sm:grid-cols-2 sm:divide-y-0 sm:divide-x xl:grid-cols-4">
          <SpatialCard enableTilt className="p-5 transition-colors hover:bg-[#EEF5FB]/30">
            <div className="text-xs leading-snug font-semibold tracking-[0.016em] text-[#365C7D]">
              Total Kampanye
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <CountUpNumber
                value={stats.total}
                className="text-2xl leading-none font-bold tracking-[0.01em] text-[#142D4E]"
              />
              <span className="text-xs text-[#365C7D] tabular-nums">
                {stats.belumLengkap} draft
              </span>
            </div>
          </SpatialCard>

          <SpatialCard enableTilt className="p-5 transition-colors hover:bg-[#EEF5FB]/30">
            <div className="text-xs leading-snug font-semibold tracking-[0.016em] text-[#365C7D]">
              Kampanye Efektif
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <CountUpNumber
                value={stats.efektif}
                className="text-2xl leading-none font-bold tracking-[0.01em] text-[#1B6B4F]"
              />
              <span className="text-xs text-[#365C7D] tabular-nums">
                ≥ {EFFECTIVENESS_THRESHOLD}%
              </span>
            </div>
          </SpatialCard>

          <SpatialCard enableTilt className="bg-[#F3F5F7]/75 p-5 transition-colors hover:bg-[#F3F5F7]">
            <div className="text-xs leading-snug font-semibold tracking-[0.016em] text-[#365C7D]">
              Belum Efektif
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <CountUpNumber
                value={stats.belumEfektif}
                className="text-2xl leading-none font-bold tracking-[0.01em] text-[#A8383B]"
              />
              <span className="text-xs text-[#365C7D] tabular-nums">
                &lt; {EFFECTIVENESS_THRESHOLD}%
              </span>
            </div>
          </SpatialCard>

          <SpatialCard enableTilt className="bg-[#EEF5FB]/65 p-5 transition-colors hover:bg-[#EEF5FB]">
            <div className="text-xs leading-snug font-semibold tracking-[0.016em] text-[#365C7D]">
              Rata-Rata KPI
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <CountUpNumber
                value={stats.avgKpi}
                decimals={1}
                suffix="%"
                className="text-2xl leading-none font-bold tracking-[0.01em] text-[#142D4E]"
              />
              <span className="text-xs text-[#365C7D] tabular-nums">
                {stats.totalKpiAchieved}/{stats.totalKpiMeasured} KPI
              </span>
            </div>
          </SpatialCard>
        </div>
      </section>

      <EditorialSectionDivider />

      {/* Chart + Effectiveness Distribution with Interactive Spatial Cards */}
      <section className="seek-scroll-reveal grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Perbandingan Pencapaian KPI Antar Kampanye */}
        <SpatialCard
          enableTilt
          className="seek-bar-group rounded-lg border border-[#D6E7F5] bg-[#FFFFFF] p-6 transition-shadow hover:shadow-md lg:col-span-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D6E7F5] pb-3.5">
            <KineticText
              as="h3"
              mode="scroll"
              text="02. Capaian KPI Kampanye"
              className="text-base leading-[1.38] font-bold tracking-[0.008em] text-[#142D4E]"
            />
            <div className="flex items-center gap-4 text-xs text-[#365C7D]">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#A7C7E7]" />
                ≥ {EFFECTIVENESS_THRESHOLD}%
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#365C7D]" />
                &lt; {EFFECTIVENESS_THRESHOLD}%
              </span>
            </div>
          </div>

          <div className="relative mt-4 flex justify-between text-[11px] font-semibold text-[#365C7D] tabular-nums">
            <span>0%</span>
            <span
              className="absolute -translate-x-1/2 font-bold text-[#142D4E]"
              style={{ left: `${Math.round((EFFECTIVENESS_THRESHOLD / 130) * 100)}%` }}
            >
              Ambang {EFFECTIVENESS_THRESHOLD}%
            </span>
            <span>130%</span>
          </div>

          <div className="mt-2.5 space-y-4">
            {evaluatedList.map(({ campaign, evaluation }) => {
              const barValue = evaluation.siapDievaluasi
                ? Math.min(evaluation.rataRataPencapaian, 130)
                : 0;
              const barWidthPercent = Math.round((barValue / 130) * 100);
              const thresholdLeft = Math.round((EFFECTIVENESS_THRESHOLD / 130) * 100);

              return (
                <div key={campaign.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-4 text-sm">
                    <button
                      type="button"
                      onClick={() =>
                        onSelectCampaignAndGo(
                          campaign.id,
                          evaluation.siapDievaluasi ? 'evaluasi' : 'sebelum'
                        )
                      }
                      className="truncate text-left font-semibold text-[#142D4E] hover:underline"
                    >
                      {campaign.nama || campaign.kode}
                    </button>
                    <span className="text-xs font-bold text-[#142D4E] tabular-nums shrink-0">
                      {evaluation.siapDievaluasi
                        ? `${evaluation.rataRataPencapaian}%`
                        : '—'}
                    </span>
                  </div>

                  <div className="relative h-3 w-full overflow-hidden rounded-sm bg-[#EEF5FB]">
                    {evaluation.siapDievaluasi && (
                      <div
                        className={`seek-anim-bar h-full transition-all duration-300 ${
                          evaluation.status === 'Efektif'
                            ? 'bg-[#A7C7E7]'
                            : 'bg-[#365C7D]/75'
                        }`}
                        style={{ width: `${barWidthPercent}%` }}
                      />
                    )}
                    <div
                      className="absolute inset-y-0 w-0.5 bg-[#142D4E]"
                      style={{ left: `${thresholdLeft}%` }}
                      title={`Batas ${EFFECTIVENESS_THRESHOLD}%`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </SpatialCard>

        {/* Status Efektivitas Ringkas */}
        <SpatialCard
          enableTilt
          className="seek-bar-group rounded-lg border border-[#D6E7F5] bg-[#FFFFFF] p-6 transition-shadow hover:shadow-md lg:col-span-4"
        >
          <div className="border-b border-[#D6E7F5] pb-3.5">
            <KineticText
              as="h3"
              mode="scroll"
              text="Distribusi Status"
              className="text-base leading-[1.38] font-bold tracking-[0.008em] text-[#142D4E]"
            />
          </div>

          <div className="mt-5 space-y-4">
            {[
              {
                label: 'Efektif',
                count: stats.efektif,
                color: 'bg-[#A7C7E7]',
                textColor: 'text-[#1B6B4F]',
              },
              {
                label: 'Belum Efektif',
                count: stats.belumEfektif,
                color: 'bg-[#C97B7D]',
                textColor: 'text-[#A8383B]',
              },
              {
                label: 'Belum Lengkap',
                count: stats.belumLengkap,
                color: 'bg-[#365C7D]/55',
                textColor: 'text-[#365C7D]',
              },
            ].map((row) => {
              const pct =
                stats.total > 0 ? Math.round((row.count / stats.total) * 100) : 0;
              return (
                <div
                  key={row.label}
                  className="border-b border-[#EEF5FB] pb-3.5 last:border-b-0 last:pb-0"
                >
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-[#142D4E]">{row.label}</span>
                    <span className={`font-bold tabular-nums ${row.textColor}`}>
                      {row.count} ({pct}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-sm bg-[#EEF5FB]">
                    <div
                      className={`seek-anim-bar h-full ${row.color}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </SpatialCard>
      </section>

      <EditorialSectionDivider />

      {/* 7-Scene Scroll-Driven 3D Storytelling on Active Campaign */}
      {activeItem && (
        <EvaluationJourneyScroll
          campaign={activeItem.campaign}
          evaluation={activeItem.evaluation}
          onSelectCampaignAndGo={onSelectCampaignAndGo}
        />
      )}

      <EditorialSectionDivider />

      {/* Campaign Table */}
      <section className="seek-scroll-reveal rounded-lg border border-[#D6E7F5] border-t-2 border-t-[#142D4E] bg-[#FFFFFF]">
        <div className="flex flex-col justify-between gap-4 border-b border-[#D6E7F5] px-6 py-4 sm:flex-row sm:items-center">
          <KineticText
            as="h3"
            mode="scroll"
            text="04. Daftar Kampanye"
            className="text-base leading-[1.38] font-bold tracking-[0.008em] text-[#142D4E]"
          />

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#365C7D]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari..."
                className="w-full rounded-lg border border-[#D6E7F5] bg-[#FFFFFF] py-1.5 pr-3 pl-8 text-xs text-[#142D4E] placeholder:text-[#365C7D]/60 transition-colors focus:border-[#A7C7E7] focus:outline-none sm:w-44"
              />
            </div>

            <div className="flex items-center gap-1 rounded-lg border border-[#D6E7F5] bg-[#EEF5FB] p-1">
              {(['Semua', 'Efektif', 'Belum Efektif', 'Belum Lengkap'] as const).map(
                (tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setStatusFilter(tab)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-all duration-150 whitespace-nowrap ${
                      statusFilter === tab
                        ? 'border border-[#A7C7E7] bg-[#FFFFFF] text-[#142D4E] shadow-2xs'
                        : 'text-[#365C7D] hover:text-[#142D4E]'
                    }`}
                  >
                    {tab}
                  </button>
                )
              )}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          {filteredList.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <p className="text-sm font-semibold text-[#142D4E]">
                Tidak ada kampanye ditemukan.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('Semua');
                }}
                className="mt-2.5 text-xs font-bold text-[#142D4E] underline underline-offset-4"
              >
                Reset filter
              </button>
            </div>
          ) : (
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#D6E7F5] bg-[#EEF5FB] text-xs leading-snug font-bold tracking-[0.02em] text-[#142D4E]">
                  <th className="px-6 py-3">Kampanye</th>
                  <th className="px-4 py-3">Periode</th>
                  <th className="px-4 py-3 text-right">Anggaran</th>
                  <th className="px-4 py-3 text-right">Capaian KPI</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF5FB]">
                {filteredList.map(({ campaign, evaluation }) => {
                  const isCurrent = campaign.id === activeCampaignId;
                  return (
                    <tr
                      key={campaign.id}
                      className={`seek-table-row transition-colors hover:bg-[#F3F5F7] ${
                        isCurrent ? 'bg-[#EEF5FB]/60' : ''
                      }`}
                    >
                      <td className="px-6 py-3">
                        <div className="max-w-[300px] truncate leading-snug font-bold tracking-[0.006em] text-[#142D4E]">
                          {campaign.nama || 'Kampanye Baru'}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#365C7D] tabular-nums whitespace-nowrap">
                        {campaign.sebelum.periodeMulai
                          ? `${formatDateId(campaign.sebelum.periodeMulai)} – ${formatDateId(campaign.sebelum.periodeSelesai)}`
                          : '—'}
                      </td>
                      <td className="px-4 py-3 text-right text-xs font-medium text-[#142D4E] tabular-nums whitespace-nowrap">
                        {campaign.sebelum.anggaran
                          ? formatCurrencyIDR(campaign.sebelum.anggaran)
                          : '—'}
                      </td>
                      <td className="px-4 py-3 text-right text-xs font-bold text-[#142D4E] tabular-nums whitespace-nowrap">
                        {evaluation.siapDievaluasi
                          ? `${evaluation.rataRataPencapaian}%`
                          : '—'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {renderStatusLabel(evaluation.status)}
                      </td>
                      <td className="px-6 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              onSelectCampaignAndGo(
                                campaign.id,
                                evaluation.siapDievaluasi ? 'evaluasi' : 'sebelum'
                              )
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-[#142D4E] bg-[#142D4E] px-2.5 py-1.5 text-xs font-bold text-[#FFFFFF] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#1F4268] active:translate-y-0"
                          >
                            <span>
                              {evaluation.siapDievaluasi ? 'Evaluasi' : 'Isi'}
                            </span>
                            <ArrowRight className="h-3 w-3" />
                          </button>

                          {evaluation.siapDievaluasi && (
                            <button
                              type="button"
                              onClick={() => onSelectCampaignAndGo(campaign.id, 'laporan')}
                              className="inline-flex items-center justify-center rounded-lg border border-[#A7C7E7] bg-[#EEF5FB] p-1.5 text-[#142D4E] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#D6E7F5] active:translate-y-0"
                              title="Laporan"
                              aria-label={`Laporan ${campaign.nama}`}
                            >
                              <FileText className="h-3.5 w-3.5" />
                            </button>
                          )}

                          {campaigns.length > 1 && (
                            <button
                              type="button"
                              onClick={() => onDeleteCampaign(campaign.id)}
                              className="inline-flex items-center justify-center rounded-lg p-1.5 text-[#365C7D] transition-colors hover:bg-[#FDF4F4] hover:text-[#A8383B]"
                              title="Hapus"
                              aria-label={`Hapus ${campaign.nama}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
};
