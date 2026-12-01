import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { Campaign, PageId } from '../types/campaign';
import {
  EFFECTIVENESS_THRESHOLD,
  IMPROVEMENT_OPTIONS,
  calculateDurationDays,
  evaluateCampaign,
  formatCurrencyIDR,
  formatDateId,
  formatNumberId,
  validatePreCampaign,
} from '../data/mockCampaigns';
import {
  SEEK_MOTION,
  ensureGsapRegistered,
  usePrefersReducedMotion,
} from '../motion/motionConfig';
import { KineticText } from './motion/KineticText';

interface ReportViewProps {
  campaign: Campaign;
  onNavigate: (page: PageId) => void;
  onFinishReport: () => void;
}

export const ReportView: React.FC<ReportViewProps> = ({
  campaign,
  onNavigate,
  onFinishReport,
}) => {
  const reducedMotion = usePrefersReducedMotion();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const evaluation = evaluateCampaign(campaign);
  const preValidation = validatePreCampaign(campaign);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reducedMotion || !evaluation.siapDievaluasi) return;

    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      gsap.from('.seek-report-sheet', {
        y: 22,
        scale: 0.986,
        rotateX: 2.2,
        opacity: 0,
        transformPerspective: 1200,
        duration: 0.65,
        ease: SEEK_MOTION.easeSettle,
        clearProps: 'transform,opacity',
      });

      const bars = root.querySelectorAll<HTMLElement>('.seek-report-bar');
      if (bars.length) {
        gsap.fromTo(
          bars,
          { scaleX: 0, transformOrigin: 'left center' },
          {
            scaleX: 1,
            duration: 0.72,
            stagger: 0.055,
            ease: SEEK_MOTION.easeSettle,
            scrollTrigger: {
              trigger: bars[0],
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
            Tahap 5 dari 5 · Dokumentasi Akhir
          </p>
          <h2 className="mt-1.5 text-xl leading-[1.32] font-bold tracking-[0.005em] text-[#142D4E]">
            Laporan Evaluasi Kampanye
          </h2>
        </div>

        <section className="rounded-lg border border-[#A7C7E7] bg-[#EEF5FB] p-5">
          <h3 className="text-base leading-[1.4] font-bold tracking-[0.008em] text-[#142D4E]">
            Laporan Belum Dapat Disusun
          </h3>
          <p className="mt-1.5 text-sm leading-[1.68] tracking-[0.006em] text-[#142D4E]/90">
            Data sebelum dan sesudah kampanye harus dilengkapi terlebih dahulu agar hasil evaluasi dapat dicetak atau diunduh.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('sebelum')}
            className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#142D4E] bg-[#142D4E] px-4 py-2 text-xs leading-none font-bold tracking-[0.015em] text-[#FFFFFF] hover:bg-[#1F4268]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali ke Data Sebelum Kampanye</span>
          </button>
        </section>
      </div>
    );
  }

  const selectedImprovements = IMPROVEMENT_OPTIONS.filter((opt) =>
    campaign.perbaikanDipilih.includes(opt.id)
  );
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

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadCsv = () => {
    const headers = [
      'Kode Kampanye',
      'Nama Kampanye',
      'Status Efektivitas',
      'Rata-Rata KPI (%)',
      'Indikator KPI',
      'Satuan',
      'Target Sebelum',
      'Capaian Setelah',
      'Selisih',
      'Pencapaian (%)',
      'Indikator Hasil',
    ];

    const rows = evaluation.perbandinganKpi.map((item) => [
      campaign.kode,
      campaign.nama,
      evaluation.status,
      evaluation.rataRataPencapaian,
      item.nama,
      item.satuan,
      item.target,
      item.capaian,
      item.selisih,
      item.persentase,
      item.indikator,
    ]);

    const escapeCsv = (val: string | number) =>
      `"${String(val).replaceAll('"', '""')}"`;

    const csvContent = [
      headers.map(escapeCsv).join(','),
      ...rows.map((r) => r.map(escapeCsv).join(',')),
    ].join('\n');

    const blob = new Blob([`\uFEFF${csvContent}`], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Laporan-SEEK-${campaign.kode}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const todayIso = new Date().toISOString().slice(0, 10);
  const formattedToday = formatDateId(todayIso);
  const letterYear = todayIso.slice(0, 4);
  const officialLetterNumber = `${campaign.kode}/EVAL-SEEK/BEM-HUMAS-UNJ/${letterYear}`;

  const escapeHtml = (value: string) =>
    value
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');

  const handleDownloadHtmlReport = () => {
    const improvementHtml =
      evaluation.status === 'Belum Efektif' ||
      selectedImprovements.length > 0 ||
      campaign.catatanPerbaikan.trim().length > 0
        ? `
      <h2>IV. Rekomendasi dan Rencana Tindak Lanjut</h2>
      ${
        weakKpis.length > 0
          ? `<p><strong>Indikator di Bawah Standar (&lt; ${EFFECTIVENESS_THRESHOLD}%):</strong> ${weakKpis
              .map((w) => `${escapeHtml(w.nama)} (${w.persentase}%)`)
              .join(', ')}</p>`
          : ''
      }
      <ul>
        ${
          selectedImprovements.length > 0
            ? selectedImprovements
                .map(
                  (i) =>
                    `<li><strong>${escapeHtml(i.judul)}</strong>: ${escapeHtml(i.deskripsi)}</li>`
                )
                .join('')
            : '<li>Belum ada opsi perbaikan spesifik yang dipilih.</li>'
        }
      </ul>
      ${
        campaign.catatanPerbaikan
          ? `<p><strong>Catatan Praktisi Humas:</strong> ${escapeHtml(campaign.catatanPerbaikan)}</p>`
          : ''
      }
    `
        : '';

    const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>Surat Laporan Evaluasi Resmi UNJ - ${escapeHtml(campaign.kode)}</title>
  <style>
    body { font-family: "Times New Roman", Times, serif; color: #142D4E; background: #FFFFFF; margin: 40px 48px; line-height: 1.65; letter-spacing: 0.004em; font-size: 13.5px; }
    .kop { text-align: center; border-bottom: 3px double #142D4E; padding-bottom: 12px; margin-bottom: 20px; }
    .kop-kementerian { font-size: 11px; font-weight: bold; letter-spacing: 0.05em; color: #365C7D; }
    .kop-unj { font-size: 16px; font-weight: bold; letter-spacing: 0.04em; color: #142D4E; margin-top: 2px; }
    .kop-fakultas { font-size: 13px; font-weight: bold; color: #142D4E; margin-top: 2px; }
    .kop-prodi { font-size: 12px; font-weight: bold; color: #1F4268; margin-top: 2px; }
    .kop-alamat { font-size: 11px; color: #365C7D; margin-top: 4px; }
    .letter-meta { display: flex; justify-content: space-between; align-items: flex-start; gap: 24px; margin-bottom: 20px; }
    .letter-meta table { width: auto; border: none; margin: 0; }
    .letter-meta td { border: none; padding: 2px 6px 2px 0; vertical-align: top; }
    .recipient { text-align: left; min-width: 240px; }
    h2 { font-size: 13.5px; color: #142D4E; border-bottom: 1px solid #D6E7F5; padding-bottom: 4px; margin-top: 22px; margin-bottom: 10px; }
    .status { padding: 14px 16px; border-radius: 4px; background: ${
      evaluation.status === 'Efektif' ? '#EEF5FB' : '#FDF4F4'
    }; border: 1px solid ${
      evaluation.status === 'Efektif' ? '#A7C7E7' : '#E5C5C6'
    }; }
    table.data { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 12.5px; }
    table.data th, table.data td { border: 1px solid #D6E7F5; padding: 8px 10px; text-align: left; }
    table.data th { background: #EEF5FB; color: #142D4E; }
    .num { text-align: right; font-variant-numeric: tabular-nums; }
    .ttd-grid { display: flex; justify-content: space-between; margin-top: 36px; gap: 40px; }
    .ttd-box { width: 44%; }
    .ttd-space { height: 64px; }
    .ttd-name { font-weight: bold; text-decoration: underline; }
    .footer-note { margin-top: 28px; border-top: 1px solid #D6E7F5; padding-top: 8px; font-size: 11px; color: #365C7D; }
  </style>
</head>
<body>
  <div class="kop">
    <div class="kop-kementerian">UNIVERSITAS NEGERI JAKARTA</div>
    <div class="kop-unj">FAKULTAS ILMU SOSIAL DAN HUKUM</div>
    <div class="kop-fakultas">PROGRAM STUDI HUBUNGAN MASYARAKAT DAN KOMUNIKASI DIGITAL</div>
    <div class="kop-prodi">BADAN EKSEKUTIF MAHASISWA (BEM) PROGRAM STUDI</div>
    <div class="kop-alamat">Kampus A Universitas Negeri Jakarta, Jl. Rawamangun Muka, Jakarta Timur 13220 · Sistem Evaluasi Efektivitas Kampanye (SEEK)</div>
  </div>

  <div class="letter-meta">
    <table>
      <tr><td><strong>Nomor</strong></td><td>:</td><td>${escapeHtml(officialLetterNumber)}</td></tr>
      <tr><td><strong>Lampiran</strong></td><td>:</td><td>1 (satu) berkas tabel evaluasi KPI</td></tr>
      <tr><td><strong>Perihal</strong></td><td>:</td><td><strong>Laporan Resmi Hasil Evaluasi Efektivitas Kampanye</strong></td></tr>
    </table>
    <div class="recipient">
      <div>Jakarta, ${escapeHtml(formattedToday)}</div>
      <div style="margin-top: 8px;">Kepada Yth.</div>
      <div><strong>Ketua / Koordinator Program Studi &amp; Tim Pelaksana</strong></div>
      <div>Prodi Hubungan Masyarakat dan Komunikasi Digital</div>
      <div>Universitas Negeri Jakarta</div>
      <div>di Tempat</div>
    </div>
  </div>

  <p>Dengan hormat,</p>
  <p>Berdasarkan hasil pemantauan perencanaan, validasi pra-kampanye, dan realisasi pasca-kampanye yang tercatat melalui Sistem Evaluasi Efektivitas Kampanye Kehumasan (SEEK) untuk program <strong>${escapeHtml(campaign.nama)}</strong> (Kode: <strong>${escapeHtml(campaign.kode)}</strong>), yang dilaksanakan melalui kanal <strong>${escapeHtml(campaign.kanalUtama || 'Multi-kanal')}</strong>, dengan ini kami sampaikan laporan resmi hasil evaluasi efektivitas kampanye sebagai berikut:</p>

  <h2>I. Penetapan Hasil Evaluasi Efektivitas</h2>
  <div class="status">
    <strong>Keputusan Resmi Evaluasi: ${escapeHtml(evaluation.status)}</strong><br/>
    Rata-rata Pencapaian KPI: <strong>${evaluation.rataRataPencapaian}%</strong> (Ambang Standar Efektivitas: &ge; ${EFFECTIVENESS_THRESHOLD}%) &middot; Serapan Anggaran: <strong>${evaluation.efisiensiAnggaran}%</strong> &middot; Validasi Data: <strong>${preValidation.completedCount}/${preValidation.totalCount} Komponen Terpenuhi</strong><br/>
    ${escapeHtml(evaluation.ringkasanKeputusan)}
  </div>

  <h2>II. Perbandingan Data Rencana dan Realisasi Kampanye</h2>
  <table class="data">
    <thead>
      <tr><th>Komponen</th><th>Sebelum Kampanye (Rencana)</th><th>Setelah Kampanye (Realisasi)</th></tr>
    </thead>
    <tbody>
      <tr><td>Tujuan Kampanye</td><td>${escapeHtml(campaign.sebelum.tujuan)}</td><td>${escapeHtml(campaign.sesudah.tujuan)}</td></tr>
      <tr><td>Target Audiens</td><td>${escapeHtml(campaign.sebelum.targetAudiens)}</td><td>${escapeHtml(campaign.sesudah.targetAudiens)}</td></tr>
      <tr><td>Periode Pelaksanaan</td><td>${escapeHtml(formatDateId(campaign.sebelum.periodeMulai))} – ${escapeHtml(formatDateId(campaign.sebelum.periodeSelesai))} (${durasiRencana ?? '-'} hari)</td><td>${escapeHtml(formatDateId(campaign.sesudah.periodeMulai))} – ${escapeHtml(formatDateId(campaign.sesudah.periodeSelesai))} (${durasiAktual ?? '-'} hari)</td></tr>
      <tr><td>Anggaran Kampanye</td><td>${escapeHtml(formatCurrencyIDR(campaign.sebelum.anggaran))}</td><td>${escapeHtml(formatCurrencyIDR(campaign.sesudah.anggaran))} (Selisih: ${evaluation.selisihAnggaran > 0 ? '+' : ''}${escapeHtml(formatCurrencyIDR(evaluation.selisihAnggaran))})</td></tr>
    </tbody>
  </table>

  <h2>III. Rekapitulasi Pencapaian Indikator Kinerja Utama (KPI)</h2>
  <table class="data">
    <thead>
      <tr>
        <th>Indikator KPI</th><th>Target</th><th>Capaian</th><th>Selisih</th><th>Skor</th><th>Status</th>
      </tr>
    </thead>
    <tbody>
      ${evaluation.perbandinganKpi
        .map(
          (k) => `<tr>
          <td>${escapeHtml(k.nama)} (${escapeHtml(k.satuan)})</td>
          <td class="num">${escapeHtml(formatNumberId(k.target))}</td>
          <td class="num">${escapeHtml(formatNumberId(k.capaian))}</td>
          <td class="num">${k.selisih >= 0 ? '+' : ''}${escapeHtml(formatNumberId(k.selisih))}</td>
          <td class="num">${k.persentase}%</td>
          <td>${escapeHtml(k.indikator)}</td>
        </tr>`
        )
        .join('')}
    </tbody>
  </table>

  ${improvementHtml}

  <p style="margin-top: 22px;">Demikian laporan resmi evaluasi efektivitas kampanye kehumasan ini disampaikan sebagai bentuk pertanggungjawaban akademik dan organisasi di lingkungan Program Studi Hubungan Masyarakat dan Komunikasi Digital, Universitas Negeri Jakarta. Atas perhatian dan kerja sama Bapak/Ibu, kami ucapkan terima kasih.</p>

  <div class="ttd-grid">
    <div class="ttd-box">
      <div>Mengetahui,</div>
      <div>Ketua BEM Program Studi Humas &amp; Komunikasi Digital</div>
      <div>Universitas Negeri Jakarta</div>
      <div class="ttd-space"></div>
      <div class="ttd-name">Pimpinan Organisasi Kemahasiswaan</div>
      <div>BEM Prodi Humas &amp; Komdig UNJ</div>
    </div>
    <div class="ttd-box">
      <div>Jakarta, ${escapeHtml(formattedToday)}</div>
      <div>Penanggung Jawab Evaluasi Kampanye,</div>
      <div>&nbsp;</div>
      <div class="ttd-space"></div>
      <div class="ttd-name">${escapeHtml(campaign.penanggungJawab || 'Divisi Hubungan Masyarakat')}</div>
      <div>Kode Evaluasi: ${escapeHtml(campaign.kode)}</div>
    </div>
  </div>

  <div class="footer-note">
    Dokumen resmi diterbitkan melalui SEEK — Sistem Evaluasi Efektivitas Kampanye Kehumasan · BEM Program Studi Hubungan Masyarakat dan Komunikasi Digital, Universitas Negeri Jakarta.
  </div>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Surat-Laporan-Evaluasi-UNJ-${campaign.kode}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const isEffective = evaluation.status === 'Efektif';

  return (
    <div ref={rootRef} className="seek-perspective space-y-6">
      {/* Unboxed Action Toolbar (Hidden when printing) */}
      <div className="no-print flex flex-col justify-between gap-4 border-b border-[#D6E7F5] pb-5 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs leading-relaxed font-semibold tracking-[0.022em] text-[#365C7D]">
            Tahap 5/5 · {campaign.kode}
          </p>
          <KineticText
            as="h2"
            mode="mount"
            text="Laporan Resmi Evaluasi"
            className="mt-1 text-xl leading-[1.32] font-bold tracking-[0.005em] text-[#142D4E]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('evaluasi')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D6E7F5] bg-[#FFFFFF] px-3.5 py-2 text-xs leading-none font-semibold tracking-[0.012em] text-[#142D4E] transition-colors hover:bg-[#EEF5FB] whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Evaluasi</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D6E7F5] bg-[#FFFFFF] px-3.5 py-2 text-xs leading-none font-bold tracking-[0.015em] text-[#142D4E] transition-colors hover:bg-[#EEF5FB] whitespace-nowrap"
          >
            <Printer className="h-3.5 w-3.5 text-[#142D4E]" />
            <span>Cetak</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D6E7F5] bg-[#FFFFFF] px-3.5 py-2 text-xs leading-none font-bold tracking-[0.015em] text-[#142D4E] transition-colors hover:bg-[#EEF5FB] whitespace-nowrap"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-[#142D4E]" />
            <span>CSV</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadHtmlReport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#A7C7E7] bg-[#EEF5FB] px-3.5 py-2 text-xs leading-none font-bold tracking-[0.015em] text-[#142D4E] transition-colors hover:bg-[#D6E7F5] whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>HTML</span>
          </button>

          <button
            type="button"
            onClick={onFinishReport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#142D4E] bg-[#142D4E] px-4 py-2 text-xs leading-none font-bold tracking-[0.015em] text-[#FFFFFF] transition-colors hover:bg-[#1F4268] whitespace-nowrap"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Selesai</span>
          </button>
        </div>
      </div>

      {/* Printable Official UNJ Letter Report Document */}
      <article className="seek-report-sheet print-container rounded-lg border border-[#D6E7F5] bg-[#FFFFFF] p-6 sm:p-10 lg:px-12 lg:py-11">
        {/* Kop Surat Resmi UNJ */}
        <header className="border-b-4 border-double border-[#142D4E] pb-5">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
            <img
              src="/assets/aistudio/SEEK_logo_square_500KB_84645b0c.jpg"
              alt="Logo SEEK UNJ"
              className="h-16 w-24 shrink-0 rounded border border-[#D6E7F5] bg-[#FFFFFF] object-cover object-center"
            />
            <div className="flex-1 text-center">
              <div className="text-[11px] font-bold tracking-[0.08em] text-[#365C7D]">
                UNIVERSITAS NEGERI JAKARTA
              </div>
              <div className="mt-0.5 text-sm font-bold tracking-[0.03em] text-[#142D4E] sm:text-base">
                FAKULTAS ILMU SOSIAL DAN HUKUM
              </div>
              <div className="mt-0.5 text-xs font-bold tracking-[0.02em] text-[#1F4268] sm:text-sm">
                PROGRAM STUDI HUBUNGAN MASYARAKAT DAN KOMUNIKASI DIGITAL
              </div>
              <div className="mt-0.5 text-xs font-bold tracking-[0.018em] text-[#142D4E]">
                BADAN EKSEKUTIF MAHASISWA (BEM) PROGRAM STUDI
              </div>
              <p className="mt-1 text-[11px] leading-snug text-[#365C7D]">
                Kampus A Universitas Negeri Jakarta, Jl. Rawamangun Muka, Jakarta Timur 13220 · Portal Evaluasi Kampanye (SEEK)
              </p>
            </div>
          </div>
        </header>

        {/* Blok Nomor Surat, Perihal, dan Tujuan Surat */}
        <div className="mt-6 flex flex-col justify-between gap-6 text-xs leading-[1.65] text-[#142D4E] sm:flex-row sm:items-start">
          <table className="border-collapse text-left">
            <tbody>
              <tr>
                <td className="pr-3 py-0.5 font-semibold text-[#365C7D] align-top">Nomor</td>
                <td className="pr-2 py-0.5 align-top">:</td>
                <td className="py-0.5 font-bold text-[#142D4E] tabular-nums">{officialLetterNumber}</td>
              </tr>
              <tr>
                <td className="pr-3 py-0.5 font-semibold text-[#365C7D] align-top">Lampiran</td>
                <td className="pr-2 py-0.5 align-top">:</td>
                <td className="py-0.5">1 (satu) berkas tabel rekapitulasi evaluasi KPI</td>
              </tr>
              <tr>
                <td className="pr-3 py-0.5 font-semibold text-[#365C7D] align-top">Perihal</td>
                <td className="pr-2 py-0.5 align-top">:</td>
                <td className="py-0.5 font-bold text-[#142D4E]">
                  Laporan Resmi Hasil Evaluasi Efektivitas Kampanye Kehumasan
                </td>
              </tr>
            </tbody>
          </table>

          <div className="shrink-0 sm:min-w-[250px] sm:text-left">
            <div className="font-semibold text-[#142D4E] tabular-nums">
              Jakarta, {formattedToday}
            </div>
            <div className="mt-2.5 text-[#365C7D]">Kepada Yth.</div>
            <div className="font-bold text-[#142D4E]">
              Koordinator Program Studi &amp; Tim Pelaksana Kampanye
            </div>
            <div>Prodi Hubungan Masyarakat dan Komunikasi Digital</div>
            <div>Universitas Negeri Jakarta</div>
            <div>di Tempat</div>
          </div>
        </div>

        {/* Pembuka Surat Resmi */}
        <div className="mt-7 space-y-3 text-sm leading-[1.75] text-[#142D4E]">
          <p>Dengan hormat,</p>
          <p className="text-justify">
            Sehubungan dengan telah dilaksanakannya rangkaian perencanaan, validasi pra-kampanye, serta pelaporan realisasi pasca-kampanye pada Sistem Evaluasi Efektivitas Kampanye Kehumasan (SEEK) untuk program{' '}
            <strong className="text-[#142D4E]">{campaign.nama}</strong> (Kode Kampanye:{' '}
            <strong className="tabular-nums">{campaign.kode}</strong>) melalui kanal{' '}
            <strong>{campaign.kanalUtama || 'Multi-kanal'}</strong>, bersama ini kami sampaikan hasil evaluasi resmi efektivitas kampanye sebagai berikut:
          </p>
        </div>

        {/* Bagian I: Penetapan Hasil Keputusan Resmi */}
        <section className="mt-7">
          <h3 className="border-b border-[#D6E7F5] pb-1.5 text-sm leading-[1.38] font-bold tracking-[0.015em] text-[#142D4E]">
            I. Penetapan Hasil Evaluasi Efektivitas
          </h3>

          <div
            className={`mt-3 rounded-lg border p-5 ${
              isEffective
                ? 'border-[#A7C7E7] bg-[#EEF5FB]'
                : 'border-[#E5C5C6] bg-[#FDF4F4]'
            }`}
          >
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                {isEffective ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#1B6B4F]" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#A8383B]" />
                )}
                <div>
                  <div className="text-xs leading-snug font-bold tracking-[0.018em] text-[#365C7D]">
                    Keputusan Evaluasi (Standar Minimal Efektivitas ≥ {EFFECTIVENESS_THRESHOLD}%)
                  </div>
                  <div className="mt-1 text-lg leading-[1.35] font-bold tracking-[0.006em] text-[#142D4E]">
                    Dinyatakan:{' '}
                    <span className={isEffective ? 'text-[#1B6B4F]' : 'text-[#A8383B]'}>
                      {evaluation.status}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm leading-[1.7] tracking-[0.006em] text-[#142D4E]/90">
                    {evaluation.ringkasanKeputusan}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs leading-normal tracking-[0.012em] text-[#365C7D]">
                    <span className="inline-flex items-center gap-1 font-bold text-[#1B6B4F]">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Validasi Pra-Kampanye: {preValidation.completedCount}/{preValidation.totalCount} Lengkap
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      KPI Tercapai: {evaluation.jumlahKpiTercapai}/{evaluation.totalKpi} Indikator
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex gap-6 border-t border-[#D6E7F5] pt-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6 shrink-0">
                <div>
                  <div className="text-xs text-[#365C7D]">Rata-Rata KPI</div>
                  <div
                    className={`text-2xl font-bold tabular-nums ${
                      isEffective ? 'text-[#1B6B4F]' : 'text-[#A8383B]'
                    }`}
                  >
                    {evaluation.rataRataPencapaian}%
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#365C7D]">Serapan Anggaran</div>
                  <div className="text-2xl font-bold text-[#142D4E] tabular-nums">
                    {evaluation.efisiensiAnggaran}%
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bagian II: Perbandingan Sebelum vs Sesudah */}
        <section className="mt-7">
          <h3 className="border-b border-[#D6E7F5] pb-1.5 text-sm leading-[1.38] font-bold tracking-[0.015em] text-[#142D4E]">
            II. Perbandingan Data Rencana dan Realisasi Kampanye
          </h3>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse border border-[#D6E7F5] text-left text-sm">
              <thead>
                <tr className="bg-[#EEF5FB] text-xs leading-snug font-bold tracking-[0.02em] text-[#142D4E]">
                  <th className="w-44 border border-[#D6E7F5] px-4 py-3">Komponen</th>
                  <th className="border border-[#D6E7F5] px-4 py-3">
                    Sebelum Kampanye (Rencana)
                  </th>
                  <th className="border border-[#D6E7F5] px-4 py-3">
                    Setelah Kampanye (Realisasi)
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-[#D6E7F5] bg-[#EEF5FB]/55 px-4 py-3 font-bold tracking-[0.006em] text-[#142D4E]">
                    Tujuan Kampanye
                  </td>
                  <td className="border border-[#D6E7F5] px-4 py-3 leading-[1.68] tracking-[0.006em] text-[#365C7D]">
                    {campaign.sebelum.tujuan}
                  </td>
                  <td className="border border-[#D6E7F5] px-4 py-3 leading-[1.68] tracking-[0.006em] text-[#142D4E]">
                    {campaign.sesudah.tujuan}
                  </td>
                </tr>
                <tr>
                  <td className="border border-[#D6E7F5] bg-[#EEF5FB]/55 px-4 py-3 font-bold tracking-[0.006em] text-[#142D4E]">
                    Target Audiens
                  </td>
                  <td className="border border-[#D6E7F5] px-4 py-3 leading-[1.68] tracking-[0.006em] text-[#365C7D]">
                    {campaign.sebelum.targetAudiens}
                  </td>
                  <td className="border border-[#D6E7F5] px-4 py-3 leading-[1.68] tracking-[0.006em] text-[#142D4E]">
                    {campaign.sesudah.targetAudiens}
                  </td>
                </tr>
                <tr>
                  <td className="border border-[#D6E7F5] bg-[#EEF5FB]/55 px-4 py-3 font-bold text-[#142D4E]">
                    Periode Pelaksanaan
                  </td>
                  <td className="border border-[#D6E7F5] px-4 py-3 text-xs text-[#365C7D] tabular-nums">
                    {formatDateId(campaign.sebelum.periodeMulai)} –{' '}
                    {formatDateId(campaign.sebelum.periodeSelesai)}
                    {durasiRencana !== null ? ` (${durasiRencana} hari)` : ''}
                  </td>
                  <td className="border border-[#D6E7F5] px-4 py-3 text-xs text-[#142D4E] tabular-nums">
                    {formatDateId(campaign.sesudah.periodeMulai)} –{' '}
                    {formatDateId(campaign.sesudah.periodeSelesai)}
                    {durasiAktual !== null ? ` (${durasiAktual} hari)` : ''}
                  </td>
                </tr>
                <tr>
                  <td className="border border-[#D6E7F5] bg-[#EEF5FB]/55 px-4 py-3 font-bold text-[#142D4E]">
                    Anggaran Kampanye
                  </td>
                  <td className="border border-[#D6E7F5] px-4 py-3 text-xs font-semibold text-[#365C7D] tabular-nums">
                    {formatCurrencyIDR(campaign.sebelum.anggaran)}
                  </td>
                  <td className="border border-[#D6E7F5] px-4 py-3 text-xs font-bold text-[#142D4E] tabular-nums">
                    {formatCurrencyIDR(campaign.sesudah.anggaran)} (Selisih:{' '}
                    {evaluation.selisihAnggaran > 0 ? '+' : ''}
                    {formatCurrencyIDR(evaluation.selisihAnggaran)})
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Bagian III: Rekapitulasi Capaian KPI */}
        <section className="mt-7">
          <h3 className="border-b border-[#D6E7F5] pb-1.5 text-sm leading-[1.38] font-bold tracking-[0.015em] text-[#142D4E]">
            III. Rekapitulasi Pencapaian Indikator Kinerja Utama (KPI)
          </h3>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse border border-[#D6E7F5] text-left text-sm">
              <thead>
                <tr className="bg-[#EEF5FB] text-xs leading-snug font-bold tracking-[0.02em] text-[#142D4E]">
                  <th className="border border-[#D6E7F5] px-4 py-3">Indikator KPI</th>
                  <th className="border border-[#D6E7F5] px-4 py-3 text-right">
                    Target
                  </th>
                  <th className="border border-[#D6E7F5] px-4 py-3 text-right">
                    Capaian
                  </th>
                  <th className="border border-[#D6E7F5] px-4 py-3 text-right">
                    Selisih
                  </th>
                  <th className="border border-[#D6E7F5] px-4 py-3 text-right">
                    Skor
                  </th>
                  <th className="border border-[#D6E7F5] px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {evaluation.perbandinganKpi.map((row, idx) => (
                  <tr key={row.id}>
                    <td className="border border-[#D6E7F5] px-4 py-3 font-semibold text-[#142D4E]">
                      {idx + 1}. {row.nama} ({row.satuan})
                    </td>
                    <td className="border border-[#D6E7F5] px-4 py-3 text-right text-xs text-[#365C7D] tabular-nums">
                      {formatNumberId(row.target)}
                    </td>
                    <td className="border border-[#D6E7F5] px-4 py-3 text-right text-xs font-bold text-[#142D4E] tabular-nums">
                      {formatNumberId(row.capaian)}
                    </td>
                    <td
                      className={`border border-[#D6E7F5] px-4 py-3 text-right text-xs font-semibold tabular-nums ${
                        row.selisih >= 0 ? 'text-[#1B6B4F]' : 'text-[#A8383B]'
                      }`}
                    >
                      {row.selisih >= 0 ? '+' : ''}
                      {formatNumberId(row.selisih)}
                    </td>
                    <td className="border border-[#D6E7F5] px-4 py-3 text-right text-xs font-bold text-[#142D4E] tabular-nums">
                      {row.persentase}%
                    </td>
                    <td className="border border-[#D6E7F5] px-4 py-3 text-xs font-bold text-[#142D4E]">
                      {row.indikator}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Printable Visual Summary Bars */}
          <div className="mt-4 rounded-lg border border-[#D6E7F5] bg-[#EEF5FB]/60 p-4">
            <div className="mb-3 text-xs font-bold text-[#142D4E]">
              Grafik Ringkas Pencapaian KPI (Batas Efektivitas {EFFECTIVENESS_THRESHOLD}%)
            </div>
            <div className="space-y-2.5">
              {evaluation.perbandinganKpi.map((row) => (
                <div key={row.id} className="grid grid-cols-12 items-center gap-3 text-xs">
                  <div className="col-span-5 truncate font-semibold text-[#142D4E]">
                    {row.nama}
                  </div>
                  <div className="col-span-5 relative h-2.5 overflow-hidden rounded-sm border border-[#D6E7F5] bg-[#FFFFFF]">
                    <div
                      className={`seek-report-bar h-full ${
                        row.persentase >= 100
                          ? 'bg-[#1F4268]'
                          : row.persentase >= EFFECTIVENESS_THRESHOLD
                            ? 'bg-[#A7C7E7]'
                            : 'bg-[#C97B7D]'
                      }`}
                      style={{ width: `${Math.min(100, (row.persentase / 125) * 100)}%` }}
                    />
                  </div>
                  <div className="col-span-2 text-right font-bold text-[#142D4E] tabular-nums">
                    {row.persentase}%
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Bagian IV: Rekomendasi dan Rencana Tindak Lanjut */}
        {(!isEffective ||
          selectedImprovements.length > 0 ||
          campaign.catatanPerbaikan.trim().length > 0) && (
          <section className="mt-7">
            <h3 className="border-b border-[#D6E7F5] pb-1.5 text-sm leading-[1.38] font-bold tracking-[0.015em] text-[#142D4E]">
              IV. Rekomendasi dan Rencana Tindak Lanjut
            </h3>

            {weakKpis.length > 0 && (
              <div className="mt-3 rounded-lg border border-[#E5C5C6] bg-[#FDF4F4] px-4 py-3 text-xs leading-relaxed tracking-[0.01em] text-[#142D4E]">
                <span className="font-bold text-[#A8383B]">
                  KPI di bawah standar (&lt; {EFFECTIVENESS_THRESHOLD}%):{' '}
                </span>
                {weakKpis.map((w) => `${w.nama} (${w.persentase}%)`).join(' · ')}
              </div>
            )}

            {selectedImprovements.length > 0 ? (
              <ul className="mt-3 space-y-2.5 text-sm text-[#142D4E]">
                {selectedImprovements.map((opt) => (
                  <li
                    key={opt.id}
                    className="rounded-lg border border-[#D6E7F5] bg-[#EEF5FB]/65 px-4 py-3"
                  >
                    <div className="leading-snug font-bold tracking-[0.008em] text-[#142D4E]">
                      {opt.judul}
                    </div>
                    <div className="mt-1 text-xs leading-[1.65] tracking-[0.01em] text-[#365C7D]">
                      {opt.deskripsi}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm leading-[1.68] tracking-[0.008em] text-[#365C7D]">
                Belum ada opsi perbaikan yang dipilih pada tahap evaluasi.
              </p>
            )}

            {campaign.catatanPerbaikan.trim().length > 0 && (
              <div className="mt-3 rounded-lg border border-[#D6E7F5] bg-[#F3F5F7] px-4 py-3 text-sm">
                <div className="text-xs font-bold tracking-[0.015em] text-[#365C7D]">
                  Catatan Praktisi Humas
                </div>
                <p className="mt-1.5 leading-[1.7] tracking-[0.008em] text-[#142D4E]">
                  {campaign.catatanPerbaikan}
                </p>
              </div>
            )}
          </section>
        )}

        {/* Penutup Surat Resmi */}
        <p className="mt-8 text-justify text-sm leading-[1.75] text-[#142D4E]">
          Demikian surat laporan evaluasi efektivitas kampanye kehumasan ini disusun secara resmi sebagai bentuk pertanggungjawaban akademik dan bahan pertimbangan peningkatan mutu program komunikasi di lingkungan Program Studi Hubungan Masyarakat dan Komunikasi Digital, Universitas Negeri Jakarta. Atas perhatian dan kerja sama Bapak/Ibu, kami sampaikan terima kasih.
        </p>

        {/* Blok Pengesahan / Tanda Tangan Resmi Dua Kolom */}
        <div className="mt-10 grid grid-cols-1 gap-8 text-xs leading-relaxed text-[#142D4E] sm:grid-cols-2">
          <div>
            <div>Mengetahui,</div>
            <div className="font-semibold">
              Ketua BEM Program Studi Humas &amp; Komunikasi Digital
            </div>
            <div className="text-[#365C7D]">Universitas Negeri Jakarta</div>
            <div className="h-16" aria-hidden="true" />
            <div className="inline-block border-b border-[#142D4E] pb-0.5 font-bold text-[#142D4E]">
              Pimpinan Organisasi Kemahasiswaan
            </div>
            <div className="mt-1 text-[11px] text-[#365C7D]">
              BEM Prodi Humas &amp; Komunikasi Digital UNJ
            </div>
          </div>

          <div className="sm:pl-12">
            <div className="tabular-nums">Jakarta, {formattedToday}</div>
            <div className="font-semibold">Penanggung Jawab Evaluasi Kampanye,</div>
            <div className="text-[#365C7D]">Divisi Pelaksana Kampanye</div>
            <div className="h-16" aria-hidden="true" />
            <div className="inline-block border-b border-[#142D4E] pb-0.5 font-bold text-[#142D4E]">
              {campaign.penanggungJawab || 'Divisi Hubungan Masyarakat'}
            </div>
            <div className="mt-1 text-[11px] text-[#365C7D] tabular-nums">
              Kode Berkas: {campaign.kode}
            </div>
          </div>
        </div>

        {/* Footer Validasi Sistem */}
        <footer className="mt-10 border-t border-[#D6E7F5] pt-4 text-[11px] leading-relaxed tracking-[0.012em] text-[#365C7D]">
          Dokumen resmi diterbitkan melalui SEEK (Sistem Evaluasi Efektivitas Kampanye Kehumasan) · BEM Program Studi Hubungan Masyarakat dan Komunikasi Digital, Fakultas Ilmu Sosial dan Hukum, Universitas Negeri Jakarta.
        </footer>
      </article>
    </div>
  );
};
