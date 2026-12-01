import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Campaign, PageId } from './types/campaign';
import {
  INITIAL_SIMULATED_CAMPAIGNS,
  createBlankCampaign,
  getWorkflowAccess,
} from './data/mockCampaigns';
import {
  SEEK_MOTION,
  ensureGsapRegistered,
  usePrefersReducedMotion,
} from './motion/motionConfig';
import { LenisProvider, useLenisScroll } from './motion/LenisProvider';
import { PointerFollower } from './components/motion/PointerFollower';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { WorkflowStepper } from './components/WorkflowStepper';
import { DashboardView } from './components/DashboardView';
import { PreCampaignForm } from './components/PreCampaignForm';
import { ValidationView } from './components/ValidationView';
import { PostCampaignForm } from './components/PostCampaignForm';
import { EvaluationView } from './components/EvaluationView';
import { ReportView } from './components/ReportView';

const STORAGE_KEY = 'seek_campaigns_v1';

interface ToastState {
  message: string;
  type: 'success' | 'warning';
}

function SeekAppShell() {
  const [campaigns, setCampaigns] = useState<Campaign[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Fallback to initial simulated campaigns
    }
    return INITIAL_SIMULATED_CAMPAIGNS;
  });

  const [activeCampaignId, setActiveCampaignId] = useState<string>(
    () => campaigns[0]?.id ?? INITIAL_SIMULATED_CAMPAIGNS[0].id
  );
  const [currentPage, setCurrentPage] = useState<PageId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const { scrollToTop } = useLenisScroll();
  const footerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(campaigns));
    } catch {
      // Ignore storage quota errors
    }
  }, [campaigns]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Subtle end-of-page footer choreography (Checkpoint E)
  useEffect(() => {
    const footerEl = footerRef.current;
    if (!footerEl || reducedMotion) return;

    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.seek-footer-inner',
        { y: 16, opacity: 0.25 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          ease: SEEK_MOTION.easeSettle,
          scrollTrigger: {
            trigger: footerEl,
            start: 'top 96%',
            end: 'bottom 10%',
            toggleActions: 'play reverse play reverse',
          },
        }
      );
    }, footerEl);

    return () => ctx.revert();
  }, [reducedMotion, currentPage]);

  const activeCampaign = useMemo(() => {
    return (
      campaigns.find((c) => c.id === activeCampaignId) ??
      campaigns[0] ??
      INITIAL_SIMULATED_CAMPAIGNS[0]
    );
  }, [campaigns, activeCampaignId]);

  const showToast = (message: string, type: 'success' | 'warning' = 'success') => {
    setToast({ message, type });
  };

  const navigateWithGate = (targetCampaign: Campaign, requestedPage: PageId) => {
    const access = getWorkflowAccess(targetCampaign);

    if (requestedPage === 'sesudah' && !access.sesudahUnlocked) {
      setCurrentPage('validasi');
      showToast(
        'Tahap Data Setelah Kampanye terkunci. Lengkapi dan validasi Data Sebelum Kampanye terlebih dahulu.',
        'warning'
      );
      scrollToTop();
      return;
    }

    if (
      (requestedPage === 'evaluasi' || requestedPage === 'laporan') &&
      !access.preValid
    ) {
      setCurrentPage('validasi');
      showToast(
        'Tahap ini terkunci. Selesaikan Validasi Data Sebelum Kampanye terlebih dahulu.',
        'warning'
      );
      scrollToTop();
      return;
    }

    if (
      (requestedPage === 'evaluasi' || requestedPage === 'laporan') &&
      !access.postValid
    ) {
      setCurrentPage('sesudah');
      showToast(
        'Lengkapi seluruh Data Setelah Kampanye dan capaian KPI sebelum masuk ke Evaluasi & Laporan.',
        'warning'
      );
      scrollToTop();
      return;
    }

    setCurrentPage(requestedPage);
    scrollToTop();
  };

  const handleUpdateCampaign = (updated: Campaign) => {
    setCampaigns((prev) =>
      prev.map((c) => (c.id === updated.id ? updated : c))
    );
  };

  const handleStartNewEvaluation = () => {
    const newCampaign = createBlankCampaign(campaigns.length + 1);
    setCampaigns((prev) => [newCampaign, ...prev]);
    setActiveCampaignId(newCampaign.id);
    setCurrentPage('sebelum');
    scrollToTop();
    showToast('Evaluasi kampanye baru dimulai. Silakan lengkapi Data Sebelum Kampanye.');
  };

  const handleSelectCampaignAndGo = (id: string, page: PageId) => {
    const target = campaigns.find((c) => c.id === id) ?? activeCampaign;
    setActiveCampaignId(target.id);
    navigateWithGate(target, page);
  };

  const handleSelectCampaignFromHeader = (id: string) => {
    const target = campaigns.find((c) => c.id === id);
    setActiveCampaignId(id);
    if (target) {
      const access = getWorkflowAccess(target);
      if (
        (currentPage === 'sesudah' && !access.sesudahUnlocked) ||
        ((currentPage === 'evaluasi' || currentPage === 'laporan') &&
          !access.evaluationReady)
      ) {
        setCurrentPage(access.preValid ? 'sesudah' : 'validasi');
        scrollToTop();
        showToast(
          'Dialihkan ke tahap yang sesuai karena data kampanye yang dipilih belum lengkap.',
          'warning'
        );
        return;
      }
    }
    showToast('Kampanye aktif diperbarui.');
  };

  const handleDeleteCampaign = (id: string) => {
    if (campaigns.length <= 1) return;
    const remaining = campaigns.filter((c) => c.id !== id);
    setCampaigns(remaining);
    if (activeCampaignId === id && remaining[0]) {
      setActiveCampaignId(remaining[0].id);
    }
    showToast('Kampanye dihapus dari daftar simulasi.');
  };

  const handleResetDemoData = () => {
    setCampaigns(INITIAL_SIMULATED_CAMPAIGNS);
    setActiveCampaignId(INITIAL_SIMULATED_CAMPAIGNS[0].id);
    setCurrentPage('dashboard');
    scrollToTop();
    showToast('Data simulasi kampanye dikembalikan ke kondisi awal.');
  };

  const handleNavigate = (page: PageId) => {
    navigateWithGate(activeCampaign, page);
  };

  const handleGenerateReport = () => {
    handleUpdateCampaign({
      ...activeCampaign,
      laporanDisusun: true,
      terakhirDiperbarui: new Date().toISOString().slice(0, 10),
    });
    setCurrentPage('laporan');
    scrollToTop();
    showToast('Laporan evaluasi telah disusun dan siap dicetak atau diunduh.');
  };

  const handleFinishReport = () => {
    handleUpdateCampaign({
      ...activeCampaign,
      laporanDisusun: true,
      terakhirDiperbarui: new Date().toISOString().slice(0, 10),
    });
    setCurrentPage('dashboard');
    scrollToTop();
    showToast('Siklus evaluasi kampanye selesai dan tersimpan di Dashboard.');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FFFFFF] text-[#142D4E]">
      <PointerFollower />

      {/* Institutional University Masthead Strip */}
      <div className="no-print hidden border-b border-[#1F4268] bg-[#142D4E] px-6 py-1.5 text-[11px] leading-none tracking-[0.02em] text-[#D6E7F5] sm:flex sm:items-center sm:justify-between lg:px-8">
        <span className="truncate font-semibold text-[#FFFFFF]">
          Universitas Negeri Jakarta · Fakultas Ilmu Sosial dan Hukum · Prodi Hubungan Masyarakat &amp; Komunikasi Digital
        </span>
        <span className="shrink-0 font-medium text-[#A7C7E7] whitespace-nowrap">
          Portal Evaluasi Kampanye · Standar KPI ≥ 85%
        </span>
      </div>

      <div className="flex min-w-0 flex-1">
        <Sidebar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        campaigns={campaigns}
        activeCampaign={activeCampaign}
        onSelectCampaign={handleSelectCampaignFromHeader}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onResetDemoData={handleResetDemoData}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          currentPage={currentPage}
          campaigns={campaigns}
          activeCampaignId={activeCampaign.id}
          onSelectCampaign={handleSelectCampaignFromHeader}
          onStartNewEvaluation={handleStartNewEvaluation}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="mx-auto w-full max-w-[1240px] flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          {currentPage !== 'dashboard' && (
            <WorkflowStepper
              campaign={activeCampaign}
              currentPage={currentPage}
              onNavigate={handleNavigate}
            />
          )}

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${currentPage}-${activeCampaign.id}`}
              initial={
                reducedMotion
                  ? { opacity: 1 }
                  : { opacity: 0, y: 10, scale: 0.994 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                reducedMotion
                  ? { opacity: 1 }
                  : { opacity: 0, y: -6, scale: 0.996 }
              }
              transition={{
                duration: reducedMotion ? 0 : 0.24,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              {currentPage === 'dashboard' && (
                <DashboardView
                  campaigns={campaigns}
                  activeCampaignId={activeCampaign.id}
                  onSelectCampaignAndGo={handleSelectCampaignAndGo}
                  onStartNewEvaluation={handleStartNewEvaluation}
                  onDeleteCampaign={handleDeleteCampaign}
                />
              )}

              {currentPage === 'sebelum' && (
                <PreCampaignForm
                  campaign={activeCampaign}
                  onUpdateCampaign={handleUpdateCampaign}
                  onSaveAndValidate={() => {
                    setCurrentPage('validasi');
                    scrollToTop();
                    showToast('Data sebelum kampanye disimpan. Menjalankan pemeriksaan validasi.');
                  }}
                />
              )}

              {currentPage === 'validasi' && (
                <ValidationView
                  campaign={activeCampaign}
                  onNavigate={handleNavigate}
                />
              )}

              {currentPage === 'sesudah' && (
                <PostCampaignForm
                  campaign={activeCampaign}
                  onUpdateCampaign={handleUpdateCampaign}
                  onNavigate={handleNavigate}
                  onCompletePostCampaign={() => {
                    setCurrentPage('evaluasi');
                    scrollToTop();
                    showToast('Data setelah kampanye disimpan. Menghitung evaluasi efektivitas KPI.');
                  }}
                />
              )}

              {currentPage === 'evaluasi' && (
                <EvaluationView
                  campaign={activeCampaign}
                  onUpdateCampaign={handleUpdateCampaign}
                  onNavigate={handleNavigate}
                  onGenerateReport={handleGenerateReport}
                />
              )}

              {currentPage === 'laporan' && (
                <ReportView
                  campaign={activeCampaign}
                  onNavigate={handleNavigate}
                  onFinishReport={handleFinishReport}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        <footer
          ref={footerRef}
          className="no-print mt-4 border-t border-[#D6E7F5] bg-[#EEF5FB]/45"
        >
          <div className="seek-footer-inner mx-auto flex w-full max-w-[1240px] flex-col justify-between gap-4 px-4 py-6 text-xs leading-relaxed tracking-[0.012em] text-[#365C7D] sm:px-6 md:flex-row md:items-center lg:px-10">
            <div className="flex items-start gap-3">
              <img
                src="/assets/aistudio/SEEK_logo_square_500KB_84645b0c.jpg"
                alt="SEEK"
                className="h-9 w-14 shrink-0 rounded border border-[#D6E7F5] bg-[#FFFFFF] object-cover object-center"
              />
              <div>
                <div className="font-bold text-[#142D4E]">
                  SEEK — Sistem Evaluasi Efektivitas Kampanye Kehumasan
                </div>
                <div className="mt-0.5 text-[11px] text-[#365C7D]">
                  Program Studi Hubungan Masyarakat dan Komunikasi Digital · Fakultas Ilmu Sosial dan Hukum · Universitas Negeri Jakarta
                </div>
              </div>
            </div>

            <div className="flex flex-col items-start gap-2 md:items-end">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-semibold text-[#142D4E]">
                <button
                  type="button"
                  onClick={() => handleNavigate('dashboard')}
                  className="hover:text-[#365C7D] hover:underline underline-offset-4"
                >
                  Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigate('sebelum')}
                  className="hover:text-[#365C7D] hover:underline underline-offset-4"
                >
                  Perencanaan
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigate('evaluasi')}
                  className="hover:text-[#365C7D] hover:underline underline-offset-4"
                >
                  Evaluasi
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigate('laporan')}
                  className="hover:text-[#365C7D] hover:underline underline-offset-4"
                >
                  Laporan
                </button>
              </div>
              <div className="text-[11px] font-semibold text-[#142D4E]/80">
                BEM Program Studi Humas &amp; Komunikasi Digital · UNJ
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.message}
            role="status"
            aria-live="polite"
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: reducedMotion ? 0 : 0.22, ease: [0.16, 1, 0.3, 1] }}
            className={`no-print fixed right-5 bottom-5 z-50 flex max-w-sm items-center gap-2.5 rounded-lg border px-4 py-3 text-xs leading-relaxed tracking-[0.01em] font-bold text-[#142D4E] shadow-md ${
              toast.type === 'warning'
                ? 'border-[#D6E7F5] bg-[#F3F5F7]'
                : 'border-[#A7C7E7] bg-[#EEF5FB]'
            }`}
          >
            {toast.type === 'warning' ? (
              <AlertTriangle className="h-4 w-4 shrink-0 text-[#A8383B]" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1B6B4F]" />
            )}
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <LenisProvider>
      <SeekAppShell />
    </LenisProvider>
  );
}
