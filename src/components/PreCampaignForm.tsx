import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowRight, CheckCircle2, FileSpreadsheet, Plus, Trash2 } from 'lucide-react';
import { Campaign, KpiItem } from '../types/campaign';
import { formatCurrencyIDR, validatePreCampaign } from '../data/mockCampaigns';
import { usePrefersReducedMotion } from '../motion/motionConfig';
import { EditorialSectionDivider } from './AcademicOrnaments';
import { KineticText } from './motion/KineticText';

interface PreCampaignFormProps {
  campaign: Campaign;
  onUpdateCampaign: (updated: Campaign) => void;
  onSaveAndValidate: () => void;
}

export const PreCampaignForm: React.FC<PreCampaignFormProps> = ({
  campaign,
  onUpdateCampaign,
  onSaveAndValidate,
}) => {
  const reducedMotion = usePrefersReducedMotion();
  const formRef = useRef<HTMLFormElement | null>(null);
  const validation = validatePreCampaign(campaign);
  const completionPct = Math.round(
    (validation.completedCount / Math.max(1, validation.totalCount)) * 100
  );

  useEffect(() => {
    const root = formRef.current;
    if (!root || reducedMotion) return;
    const ctx = gsap.context(() => {
      gsap.from('.seek-form-section', {
        y: 16,
        opacity: 0,
        duration: 0.45,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    }, root);
    return () => ctx.revert();
  }, [reducedMotion]);
  const updateField = (
    field: 'nama' | 'penanggungJawab' | 'kanalUtama',
    value: string
  ) => {
    onUpdateCampaign({
      ...campaign,
      [field]: value,
      terakhirDiperbarui: new Date().toISOString().slice(0, 10),
    });
  };

  const updateSebelum = (
    field: keyof Campaign['sebelum'],
    value: string | number | null
  ) => {
    onUpdateCampaign({
      ...campaign,
      sebelum: {
        ...campaign.sebelum,
        [field]: value,
      },
      terakhirDiperbarui: new Date().toISOString().slice(0, 10),
    });
  };

  const updateKpi = (
    id: string,
    field: keyof KpiItem,
    value: string | number | null
  ) => {
    onUpdateCampaign({
      ...campaign,
      kpis: campaign.kpis.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
      terakhirDiperbarui: new Date().toISOString().slice(0, 10),
    });
  };

  const handleAddKpi = () => {
    const newKpi: KpiItem = {
      id: `kpi-${Date.now()}`,
      nama: '',
      satuan: '%',
      target: null,
      capaian: null,
    };
    onUpdateCampaign({
      ...campaign,
      kpis: [...campaign.kpis, newKpi],
      terakhirDiperbarui: new Date().toISOString().slice(0, 10),
    });
  };

  const handleRemoveKpi = (id: string) => {
    if (campaign.kpis.length <= 1) return;
    onUpdateCampaign({
      ...campaign,
      kpis: campaign.kpis.filter((item) => item.id !== id),
      terakhirDiperbarui: new Date().toISOString().slice(0, 10),
    });
  };

  const handleFillExample = () => {
    onUpdateCampaign({
      ...campaign,
      nama: campaign.nama || 'Kampanye Edukasi Transportasi Ramah Lingkungan',
      penanggungJawab: campaign.penanggungJawab || 'Biro Humas & Layanan Publik',
      kanalUtama:
        campaign.kanalUtama || 'Media Sosial, Siaran Pers & Papan Informasi Stasiun',
      sebelum: {
        tujuan:
          'Meningkatkan kesadaran dan penggunaan transportasi umum berbasis listrik sebesar 25% di koridor utama perkotaan selama kuartal berjalan.',
        targetAudiens:
          'Pekerja komuter dan mahasiswa usia 19–45 tahun yang beraktivitas di pusat kota.',
        periodeMulai: '2026-10-01',
        periodeSelesai: '2026-11-30',
        anggaran: 125000000,
      },
      kpis: [
        {
          id: `kpi-ex-1`,
          nama: 'Jangkauan Publikasi Digital (Reach)',
          satuan: 'Ribu Tayangan',
          target: 320,
          capaian: campaign.kpis[0]?.capaian ?? null,
        },
        {
          id: `kpi-ex-2`,
          nama: 'Sentimen Positif Pemberitaan Media',
          satuan: '%',
          target: 80,
          capaian: campaign.kpis[1]?.capaian ?? null,
        },
        {
          id: `kpi-ex-3`,
          nama: 'Partisipasi Uji Coba Rute Baru',
          satuan: 'Penumpang',
          target: 5000,
          capaian: null,
        },
      ],
      terakhirDiperbarui: new Date().toISOString().slice(0, 10),
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveAndValidate();
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
      {/* Unboxed Page Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#D6E7F5] pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs leading-relaxed font-semibold tracking-[0.022em] text-[#365C7D]">
            Tahap 1/5
          </p>
          <KineticText
            as="h2"
            mode="mount"
            text="Sebelum Kampanye"
            className="mt-1 text-xl leading-[1.32] font-bold tracking-[0.005em] text-[#142D4E]"
          />
        </div>

        <button
          type="button"
          onClick={handleFillExample}
          className="inline-flex items-center gap-2 rounded-lg border border-[#A7C7E7] bg-[#EEF5FB] px-3.5 py-2 text-xs leading-none font-bold tracking-[0.015em] text-[#142D4E] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#D6E7F5] whitespace-nowrap shrink-0"
        >
          <FileSpreadsheet className="h-3.5 w-3.5 text-[#142D4E]" />
          <span>Isi Simulasi</span>
        </button>
      </div>

      {/* Live Completion Progress Strip */}
      <div className="seek-form-section rounded-lg border border-[#D6E7F5] bg-[#EEF5FB]/55 px-5 py-3">
        <div className="flex items-center justify-between gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 font-bold text-[#142D4E]">
            {validation.isValid && (
              <CheckCircle2 className="h-3.5 w-3.5 text-[#1B6B4F]" />
            )}
            <span>
              {validation.completedCount}/{validation.totalCount} Terisi
            </span>
          </span>
          <span className="font-bold text-[#142D4E] tabular-nums">{completionPct}%</span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#FFFFFF]">
          <div
            className={`h-full transition-all duration-500 ease-out ${
              validation.isValid ? 'bg-[#1B6B4F]' : 'bg-[#142D4E]'
            }`}
            style={{ width: `${completionPct}%` }}
          />
        </div>
      </div>

      {/* Cohesive Document-Style Form Sheet */}
      <div className="divide-y divide-[#D6E7F5] rounded-lg border border-[#D6E7F5] bg-[#FFFFFF]">
        {/* Identitas Kampanye */}
        <section className="seek-form-section p-6">
          <h3 className="text-base leading-[1.4] font-bold tracking-[0.008em] text-[#142D4E]">
            A. Identitas
          </h3>

          <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label
                htmlFor="campaign-name"
                className="block text-sm font-semibold text-[#142D4E]"
              >
                Nama Kampanye <span className="text-[#A8383B]">*</span>
              </label>
              <input
                id="campaign-name"
                type="text"
                value={campaign.nama}
                onChange={(e) => updateField('nama', e.target.value)}
                placeholder="Contoh: Kampanye Literasi Digital UMKM 2026"
                className="mt-1.5 w-full rounded-lg border border-[#D6E7F5] bg-[#FFFFFF] px-3.5 py-2 text-sm text-[#142D4E] placeholder:text-[#365C7D]/60 focus:border-[#A7C7E7] focus:ring-2 focus:ring-[#D6E7F5] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="campaign-pic"
                className="block text-sm font-semibold text-[#142D4E]"
              >
                Unit / Penanggung Jawab
              </label>
              <input
                id="campaign-pic"
                type="text"
                value={campaign.penanggungJawab}
                onChange={(e) => updateField('penanggungJawab', e.target.value)}
                placeholder="Contoh: Divisi Komunikasi Publik"
                className="mt-1.5 w-full rounded-lg border border-[#D6E7F5] bg-[#FFFFFF] px-3.5 py-2 text-sm text-[#142D4E] placeholder:text-[#365C7D]/60 focus:border-[#A7C7E7] focus:ring-2 focus:ring-[#D6E7F5] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="campaign-channel"
                className="block text-sm font-semibold text-[#142D4E]"
              >
                Kanal Komunikasi Utama
              </label>
              <input
                id="campaign-channel"
                type="text"
                value={campaign.kanalUtama}
                onChange={(e) => updateField('kanalUtama', e.target.value)}
                placeholder="Contoh: Media Sosial, Siaran Pers & Forum Komunitas"
                className="mt-1.5 w-full rounded-lg border border-[#D6E7F5] bg-[#FFFFFF] px-3.5 py-2 text-sm text-[#142D4E] placeholder:text-[#365C7D]/60 focus:border-[#A7C7E7] focus:ring-2 focus:ring-[#D6E7F5] focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* Parameter Strategis Sebelum Kampanye */}
        <section className="seek-form-section p-6">
          <h3 className="text-base leading-[1.4] font-bold tracking-[0.008em] text-[#142D4E]">
            B. Perencanaan
          </h3>

          <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label
                htmlFor="pre-tujuan"
                className="block text-sm font-semibold text-[#142D4E]"
              >
                Tujuan <span className="text-[#A8383B]">*</span>
              </label>
              <textarea
                id="pre-tujuan"
                rows={3}
                value={campaign.sebelum.tujuan}
                onChange={(e) => updateSebelum('tujuan', e.target.value)}
                placeholder="Tujuan utama kampanye..."
                className="mt-1.5 w-full rounded-lg border border-[#D6E7F5] bg-[#FFFFFF] px-3.5 py-2 text-sm text-[#142D4E] placeholder:text-[#365C7D]/60 focus:border-[#A7C7E7] focus:ring-2 focus:ring-[#D6E7F5] focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="pre-audiens"
                className="block text-sm font-semibold text-[#142D4E]"
              >
                Target Audiens <span className="text-[#A8383B]">*</span>
              </label>
              <textarea
                id="pre-audiens"
                rows={2}
                value={campaign.sebelum.targetAudiens}
                onChange={(e) => updateSebelum('targetAudiens', e.target.value)}
                placeholder="Segmen sasaran..."
                className="mt-1.5 w-full rounded-lg border border-[#D6E7F5] bg-[#FFFFFF] px-3.5 py-2 text-sm text-[#142D4E] placeholder:text-[#365C7D]/60 focus:border-[#A7C7E7] focus:ring-2 focus:ring-[#D6E7F5] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="pre-start"
                className="block text-sm font-semibold text-[#142D4E]"
              >
                Tanggal Mulai <span className="text-[#A8383B]">*</span>
              </label>
              <input
                id="pre-start"
                type="date"
                value={campaign.sebelum.periodeMulai}
                onChange={(e) => updateSebelum('periodeMulai', e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#D6E7F5] bg-[#FFFFFF] px-3.5 py-2 text-sm text-[#142D4E] tabular-nums focus:border-[#A7C7E7] focus:ring-2 focus:ring-[#D6E7F5] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="pre-end"
                className="block text-sm font-semibold text-[#142D4E]"
              >
                Tanggal Selesai <span className="text-[#A8383B]">*</span>
              </label>
              <input
                id="pre-end"
                type="date"
                value={campaign.sebelum.periodeSelesai}
                onChange={(e) => updateSebelum('periodeSelesai', e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#D6E7F5] bg-[#FFFFFF] px-3.5 py-2 text-sm text-[#142D4E] tabular-nums focus:border-[#A7C7E7] focus:ring-2 focus:ring-[#D6E7F5] focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="pre-anggaran"
                className="block text-sm font-semibold text-[#142D4E]"
              >
                Anggaran (IDR) <span className="text-[#A8383B]">*</span>
              </label>
              <div className="mt-1.5 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <input
                  id="pre-anggaran"
                  type="number"
                  min={0}
                  step={500000}
                  value={campaign.sebelum.anggaran ?? ''}
                  onChange={(e) =>
                    updateSebelum(
                      'anggaran',
                      e.target.value === '' ? null : Number(e.target.value)
                    )
                  }
                  placeholder="150000000"
                  className="w-full rounded-lg border border-[#D6E7F5] bg-[#FFFFFF] px-3.5 py-2 text-sm text-[#142D4E] tabular-nums placeholder:text-[#365C7D]/60 focus:border-[#A7C7E7] focus:ring-2 focus:ring-[#D6E7F5] focus:outline-none sm:max-w-xs"
                />
                <span className="text-sm font-bold text-[#142D4E] tabular-nums">
                  {campaign.sebelum.anggaran
                    ? formatCurrencyIDR(campaign.sebelum.anggaran)
                    : '—'}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Penetapan KPI */}
        <section className="seek-form-section p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base leading-[1.4] font-bold tracking-[0.008em] text-[#142D4E]">
              C. KPI <span className="text-[#A8383B]">*</span>
            </h3>
            <button
              type="button"
              onClick={handleAddKpi}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#A7C7E7] bg-[#EEF5FB] px-3.5 py-2 text-xs leading-none font-bold tracking-[0.015em] text-[#142D4E] transition-colors hover:bg-[#D6E7F5] whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Tambah KPI</span>
            </button>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#D6E7F5] bg-[#EEF5FB] text-xs leading-snug font-bold tracking-[0.02em] text-[#142D4E]">
                  <th className="px-3 py-2.5">Indikator</th>
                  <th className="w-40 px-3 py-2.5">Satuan</th>
                  <th className="w-44 px-3 py-2.5">Target</th>
                  <th className="w-16 px-3 py-2.5 text-right">Hapus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF5FB]">
                {campaign.kpis.map((kpi, idx) => (
                  <tr key={kpi.id}>
                    <td className="py-2.5 pr-3">
                      <input
                        type="text"
                        value={kpi.nama}
                        onChange={(e) => updateKpi(kpi.id, 'nama', e.target.value)}
                        placeholder={`Indikator KPI #${idx + 1}`}
                        className="w-full rounded-lg border border-[#D6E7F5] bg-[#FFFFFF] px-3 py-2 text-sm text-[#142D4E] focus:border-[#A7C7E7] focus:outline-none"
                      />
                    </td>
                    <td className="px-3 py-2.5">
                      <input
                        type="text"
                        value={kpi.satuan}
                        onChange={(e) => updateKpi(kpi.id, 'satuan', e.target.value)}
                        placeholder="%, Artikel, Orang"
                        className="w-full rounded-lg border border-[#D6E7F5] bg-[#FFFFFF] px-3 py-2 text-sm text-[#142D4E] focus:border-[#A7C7E7] focus:outline-none"
                      />
                    </td>
                    <td className="px-3 py-2.5">
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={kpi.target ?? ''}
                        onChange={(e) =>
                          updateKpi(
                            kpi.id,
                            'target',
                            e.target.value === '' ? null : Number(e.target.value)
                          )
                        }
                        placeholder="0"
                        className="w-full rounded-lg border border-[#D6E7F5] bg-[#FFFFFF] px-3 py-2 text-sm text-[#142D4E] tabular-nums focus:border-[#A7C7E7] focus:outline-none"
                      />
                    </td>
                    <td className="py-2.5 pl-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleRemoveKpi(kpi.id)}
                        disabled={campaign.kpis.length <= 1}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#365C7D] transition-colors hover:bg-[#FDF4F4] hover:text-[#A8383B] disabled:cursor-not-allowed disabled:opacity-40"
                        aria-label="Hapus baris KPI"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <EditorialSectionDivider />

      {/* Bottom Action Footer */}
      <div className="flex flex-col-reverse items-stretch justify-between gap-3 pt-1 sm:flex-row sm:items-center">
        <p className="text-xs text-[#365C7D]">
          Kolom bertanda <span className="text-[#A8383B]">*</span> wajib diisi.
        </p>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#142D4E] bg-[#142D4E] px-5 py-2.5 text-sm leading-none font-bold tracking-[0.015em] text-[#FFFFFF] transition-colors hover:bg-[#1F4268] whitespace-nowrap"
        >
          <span>Simpan &amp; Validasi</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
};
