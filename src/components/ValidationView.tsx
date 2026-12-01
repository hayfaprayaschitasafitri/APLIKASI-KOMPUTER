import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { Campaign, PageId } from '../types/campaign';
import {
  formatCurrencyIDR,
  formatDateId,
  formatNumberId,
  validatePreCampaign,
} from '../data/mockCampaigns';
import { usePrefersReducedMotion } from '../motion/motionConfig';
import { EditorialSectionDivider } from './AcademicOrnaments';
import { KineticText } from './motion/KineticText';

interface ValidationViewProps {
  campaign: Campaign;
  onNavigate: (page: PageId) => void;
}

export const ValidationView: React.FC<ValidationViewProps> = ({
  campaign,
  onNavigate,
}) => {
  const reducedMotion = usePrefersReducedMotion();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const validation = validatePreCampaign(campaign);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reducedMotion) return;
    const ctx = gsap.context(() => {
      gsap.from('.seek-val-banner', {
        scale: 0.985,
        y: 12,
        opacity: 0,
        duration: 0.4,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
      gsap.from('.seek-val-row', {
        y: 10,
        opacity: 0,
        duration: 0.35,
        stagger: 0.045,
        delay: 0.1,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    }, root);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div ref={rootRef} className="space-y-6">
      {/* Unboxed Header */}
      <div className="border-b border-[#D6E7F5] pb-5">
        <p className="text-xs leading-relaxed font-semibold tracking-[0.022em] text-[#365C7D]">
          Tahap 2/5
        </p>
        <KineticText
          as="h2"
          mode="mount"
          text="Validasi Data"
          className="mt-1 text-xl leading-[1.32] font-bold tracking-[0.005em] text-[#142D4E]"
        />
      </div>

      {/* Validation Status Banner */}
      {validation.isValid ? (
        <section className="seek-val-banner rounded-lg border border-[#A7C7E7] bg-[#EEF5FB] p-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#1B6B4F]" />
              <div>
                <h3 className="text-base leading-[1.4] font-bold tracking-[0.008em] text-[#142D4E]">
                  Data Valid ({validation.completedCount}/{validation.totalCount})
                </h3>
                <p className="mt-0.5 text-sm font-medium text-[#365C7D]">
                  {campaign.nama}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('sesudah')}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#142D4E] bg-[#142D4E] px-4 py-2.5 text-sm leading-none font-bold tracking-[0.015em] text-[#FFFFFF] transition-colors hover:bg-[#1F4268] whitespace-nowrap shrink-0"
            >
              <span>Lanjut Setelah</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      ) : (
        <section className="seek-val-banner rounded-lg border border-[#E5C5C6] bg-[#FDF4F4] p-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#A8383B]" />
              <div>
                <h3 className="text-base leading-[1.4] font-bold tracking-[0.008em] text-[#142D4E]">
                  Belum Lengkap ({validation.completedCount}/{validation.totalCount})
                </h3>
                <p className="mt-0.5 text-sm text-[#365C7D]">
                  Lengkapi komponen wajib.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('sebelum')}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#A8383B] bg-[#FFFFFF] px-4 py-2.5 text-sm leading-none font-bold tracking-[0.015em] text-[#A8383B] transition-colors hover:bg-[#FDF4F4] whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Lengkapi</span>
            </button>
          </div>
        </section>
      )}

      {/* Checklist Detail */}
      <section className="rounded-lg border border-[#D6E7F5] bg-[#FFFFFF]">
        <div className="border-b border-[#D6E7F5] px-6 py-3.5">
          <h3 className="text-base leading-[1.4] font-bold tracking-[0.008em] text-[#142D4E]">
            Pemeriksaan
          </h3>
        </div>

        <ul className="divide-y divide-[#EEF5FB]">
          {validation.fields.map((field) => (
            <li
              key={field.key}
              className="seek-val-row flex flex-col justify-between gap-2 px-6 py-3.5 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3">
                {field.valid ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1B6B4F]" />
                ) : (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#A8383B]" />
                )}
                <div>
                  <div className="text-sm leading-snug font-bold tracking-[0.006em] text-[#142D4E]">
                    {field.label}
                  </div>
                  <div
                    className={`mt-1 text-xs leading-relaxed tracking-[0.01em] ${
                      field.valid ? 'text-[#365C7D]' : 'font-semibold text-[#A8383B]'
                    }`}
                  >
                    {field.message}
                  </div>
                </div>
              </div>

              <div className="shrink-0 pl-7 sm:pl-0">
                {field.valid ? (
                  <span className="text-xs font-bold text-[#1B6B4F]">
                    Valid
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigate('sebelum')}
                    className="text-xs font-bold text-[#142D4E] underline underline-offset-4 hover:text-[#365C7D]"
                  >
                    Perbaiki
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <EditorialSectionDivider />

      {/* Preview of Pre-Campaign Data (Unboxed editorial summary) */}
      <section className="pt-1">
        <div className="flex items-center justify-between">
          <h3 className="text-base leading-[1.4] font-bold tracking-[0.008em] text-[#142D4E]">
            Ringkasan
          </h3>
          <button
            type="button"
            onClick={() => onNavigate('sebelum')}
            className="text-xs font-bold tracking-[0.012em] text-[#142D4E] underline underline-offset-4 hover:text-[#365C7D]"
          >
            Ubah
          </button>
        </div>

        <dl className="mt-4 grid grid-cols-1 gap-x-8 gap-y-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold tracking-[0.015em] text-[#365C7D]">Nama</dt>
            <dd className="mt-1 leading-snug font-bold tracking-[0.006em] text-[#142D4E]">
              {campaign.nama || '—'}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold tracking-[0.015em] text-[#365C7D]">Periode &amp; Anggaran</dt>
            <dd className="mt-1 text-xs leading-relaxed font-semibold tracking-[0.008em] text-[#142D4E] tabular-nums">
              {campaign.sebelum.periodeMulai
                ? `${formatDateId(campaign.sebelum.periodeMulai)} – ${formatDateId(campaign.sebelum.periodeSelesai)}`
                : '—'}{' '}
              · {campaign.sebelum.anggaran ? formatCurrencyIDR(campaign.sebelum.anggaran) : '—'}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold tracking-[0.015em] text-[#365C7D]">Tujuan</dt>
            <dd className="mt-1 leading-[1.68] tracking-[0.006em] text-[#142D4E]">
              {campaign.sebelum.tujuan || '—'}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold tracking-[0.015em] text-[#365C7D]">Audiens</dt>
            <dd className="mt-1 leading-[1.68] tracking-[0.006em] text-[#142D4E]">
              {campaign.sebelum.targetAudiens || '—'}
            </dd>
          </div>
        </dl>

        <div className="mt-5">
          <div className="text-xs font-bold text-[#365C7D]">
            Target KPI ({campaign.kpis.length})
          </div>
          <ul className="mt-2 divide-y divide-[#EEF5FB] rounded-lg border border-[#D6E7F5] bg-[#FFFFFF]">
            {campaign.kpis.map((k) => (
              <li
                key={k.id}
                className="flex items-center justify-between px-4 py-2.5 text-xs"
              >
                <span className="font-semibold text-[#142D4E]">
                  {k.nama || 'KPI Tanpa Nama'}
                </span>
                <span className="font-bold text-[#142D4E] tabular-nums">
                  {k.target !== null
                    ? `${formatNumberId(k.target)} ${k.satuan}`
                    : 'Belum diisi'}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
};
