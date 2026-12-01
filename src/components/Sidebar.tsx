import React from 'react';
import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  FileSpreadsheet,
  FileText,
  LayoutDashboard,
  Lock,
  RotateCcw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Campaign, PageId } from '../types/campaign';
import { evaluateCampaign, getWorkflowAccess } from '../data/mockCampaigns';

interface SidebarProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  campaigns: Campaign[];
  activeCampaign: Campaign;
  onSelectCampaign: (id: string) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onResetDemoData: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentPage,
  onNavigate,
  campaigns,
  activeCampaign,
  onSelectCampaign,
  mobileOpen,
  onCloseMobile,
  onResetDemoData,
}) => {
  const access = getWorkflowAccess(activeCampaign);
  const evaluation = evaluateCampaign(activeCampaign);

  const navItems: {
    id: PageId;
    label: string;
    stepLabel: string;
    icon: React.ComponentType<{ className?: string }>;
    state: 'done' | 'warning' | 'locked' | 'idle';
  }[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      stepLabel: 'Ringkasan',
      icon: LayoutDashboard,
      state: 'idle',
    },
    {
      id: 'sebelum',
      label: 'Sebelum Kampanye',
      stepLabel: 'Tahap 1',
      icon: FileSpreadsheet,
      state: access.preValid ? 'done' : 'warning',
    },
    {
      id: 'validasi',
      label: 'Validasi',
      stepLabel: 'Tahap 2',
      icon: ShieldCheck,
      state: access.preValid ? 'done' : 'warning',
    },
    {
      id: 'sesudah',
      label: 'Setelah Kampanye',
      stepLabel: 'Tahap 3',
      icon: ClipboardCheck,
      state: !access.sesudahUnlocked
        ? 'locked'
        : access.postValid
          ? 'done'
          : 'idle',
    },
    {
      id: 'evaluasi',
      label: 'Evaluasi',
      stepLabel: 'Tahap 4',
      icon: BarChart3,
      state: !access.evaluasiUnlocked
        ? 'locked'
        : evaluation.siapDievaluasi
          ? 'done'
          : 'idle',
    },
    {
      id: 'laporan',
      label: 'Laporan',
      stepLabel: 'Tahap 5',
      icon: FileText,
      state: !access.laporanUnlocked
        ? 'locked'
        : activeCampaign.laporanDisusun && evaluation.siapDievaluasi
          ? 'done'
          : 'idle',
    },
  ];

  const handleNavClick = (id: PageId) => {
    onNavigate(id);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#142D4E]/25 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`no-print fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col border-r border-[#D6E7F5] bg-[#EEF5FB] text-[#142D4E] transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0 shadow-lg' : '-translate-x-full'
        }`}
        aria-label="Navigasi Utama SEEK"
      >
        {/* Brand Header */}
        <div className="flex items-start justify-between border-b border-[#D6E7F5] bg-[#FFFFFF]/65 px-5 py-5">
          <div>
            <div className="inline-flex overflow-hidden rounded-lg border border-[#D6E7F5] bg-[#FFFFFF] px-2.5 py-1 shadow-2xs">
              <img
                src="/assets/aistudio/SEEK_logo_square_500KB_84645b0c.jpg"
                alt="SEEK"
                className="h-14 w-28 object-cover object-center"
              />
            </div>
            <p className="mt-2.5 text-xs leading-[1.45] font-bold text-[#142D4E]">
              Sistem Evaluasi Kampanye Kehumasan
            </p>
            <p className="mt-0.5 text-[11px] font-semibold tracking-[0.018em] text-[#365C7D]">
              BEM Humas &amp; Komdig · UNJ
            </p>
            <svg
              width="76"
              height="8"
              viewBox="0 0 76 8"
              fill="none"
              aria-hidden="true"
              className="mt-2.5"
            >
              <line x1="0" y1="4" x2="72" y2="4" stroke="#A7C7E7" strokeWidth="1" />
              <circle cx="2" cy="4" r="2" fill="#A7C7E7" />
              <circle cx="26" cy="4" r="1.5" fill="#142D4E" opacity="0.45" />
              <circle cx="72" cy="4" r="2" fill="#142D4E" opacity="0.55" />
            </svg>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-md p-1.5 text-[#142D4E] hover:bg-[#D6E7F5] lg:hidden"
            aria-label="Tutup menu navigasi"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mobile Campaign Switcher */}
        <div className="border-b border-[#D6E7F5] px-4 py-3 md:hidden">
          <label
            htmlFor="mobile-campaign-select"
            className="block text-xs font-semibold text-[#365C7D]"
          >
            Pilih Kampanye
          </label>
          <select
            id="mobile-campaign-select"
            value={activeCampaign.id}
            onChange={(e) => onSelectCampaign(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-[#D6E7F5] bg-[#FFFFFF] px-3 py-2 text-xs font-medium text-[#142D4E] focus:border-[#A7C7E7] focus:outline-none"
          >
            {campaigns.map((c) => (
              <option key={c.id} value={c.id}>
                {c.kode} — {c.nama || 'Kampanye Baru'}
              </option>
            ))}
          </select>
        </div>

        {/* Navigation Links */}
        <nav data-lenis-prevent className="flex-1 overflow-y-auto px-3 py-5">
          <div className="px-3 pb-2 text-xs font-semibold tracking-[0.03em] text-[#365C7D]">
            Alur Evaluasi
          </div>
          <ul className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              const isLocked = item.state === 'locked';
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`group flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm leading-snug tracking-[0.01em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#142D4E] ${
                      isActive
                        ? 'border border-[#A7C7E7] bg-[#D6E7F5] font-bold text-[#142D4E]'
                        : isLocked
                          ? 'border border-transparent font-medium text-[#142D4E]/45 hover:bg-[#FFFFFF]/55 hover:text-[#142D4E]/75'
                          : 'border border-transparent font-medium text-[#142D4E] hover:bg-[#FFFFFF]/80'
                    }`}
                    title={
                      isLocked
                        ? `${item.label} (Terkunci — lengkapi tahap sebelumnya)`
                        : item.label
                    }
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isActive
                            ? 'text-[#142D4E]'
                            : isLocked
                              ? 'text-[#142D4E]/40'
                              : 'text-[#365C7D] group-hover:text-[#142D4E]'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.id !== 'dashboard' && (
                      <span className="ml-2 shrink-0" title={item.stepLabel}>
                        {item.state === 'done' ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#1B6B4F]" />
                        ) : item.state === 'warning' ? (
                          <AlertCircle className="h-3.5 w-3.5 text-[#A8383B]" />
                        ) : item.state === 'locked' ? (
                          <Lock className="h-3.5 w-3.5 text-[#142D4E]/40" />
                        ) : (
                          <span className="block h-1.5 w-1.5 rounded-full bg-[#A7C7E7]" />
                        )}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Active Campaign Context & Demo Reset */}
        <div className="border-t border-[#D6E7F5] bg-[#FFFFFF]/85 p-4">
          <div className="flex items-center justify-between text-[11px] font-semibold tracking-[0.02em] text-[#365C7D]">
            <span>Kampanye Aktif</span>
            <span className="tabular-nums">Ambang ≥ 85%</span>
          </div>
          <div className="mt-1 truncate text-sm leading-snug font-bold tracking-[0.008em] text-[#142D4E]">
            {activeCampaign.nama || 'Kampanye Baru'}
          </div>
          <div className="mt-1 flex items-center gap-2 text-xs leading-normal tracking-[0.012em] text-[#365C7D]">
            <span className="tabular-nums">{activeCampaign.kode}</span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-[#142D4E]">{evaluation.status}</span>
          </div>

          <button
            type="button"
            onClick={onResetDemoData}
            className="mt-3.5 flex w-full items-center justify-center gap-2 rounded-lg border border-[#D6E7F5] bg-[#FFFFFF] px-3 py-2 text-xs font-semibold tracking-[0.015em] text-[#142D4E] transition-colors hover:border-[#A7C7E7] hover:bg-[#EEF5FB]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Simulasi</span>
          </button>
        </div>
      </aside>
    </>
  );
};
