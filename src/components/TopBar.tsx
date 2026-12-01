import React from 'react';
import { Menu, Plus } from 'lucide-react';
import { Campaign, PageId } from '../types/campaign';
import { HeaderConnectionPattern } from './AcademicOrnaments';
import { MagneticWrapper } from './motion/SpatialPrimitives';

interface TopBarProps {
  currentPage: PageId;
  campaigns: Campaign[];
  activeCampaignId: string;
  onSelectCampaign: (id: string) => void;
  onStartNewEvaluation: () => void;
  onOpenMobileMenu: () => void;
}

const PAGE_TITLES: Record<PageId, string> = {
  dashboard: 'Dashboard',
  sebelum: 'Sebelum Kampanye',
  validasi: 'Validasi',
  sesudah: 'Setelah Kampanye',
  evaluasi: 'Evaluasi',
  laporan: 'Laporan',
};

export const TopBar: React.FC<TopBarProps> = ({
  currentPage,
  campaigns,
  activeCampaignId,
  onSelectCampaign,
  onStartNewEvaluation,
  onOpenMobileMenu,
}) => {
  return (
    <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-4 overflow-hidden border-b border-[#D6E7F5] bg-[#FFFFFF]/98 px-4 shadow-2xs backdrop-blur-xs sm:px-6 lg:px-8">
      <HeaderConnectionPattern className="pointer-events-none absolute inset-0 h-full w-full" />
      <div className="relative z-10 flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D6E7F5] bg-[#FFFFFF] text-[#142D4E] hover:bg-[#EEF5FB] lg:hidden"
          aria-label="Buka menu navigasi"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="flex min-w-0 items-center gap-2.5 text-sm leading-snug">
          <img
            src="/assets/aistudio/SEEK_logo_square_500KB_84645b0c.jpg"
            alt="SEEK"
            className="h-9 w-14 shrink-0 rounded border border-[#D6E7F5] bg-[#FFFFFF] object-cover object-center"
          />
          <span className="text-[#A7C7E7]" aria-hidden="true">
            /
          </span>
          <h1 className="truncate text-base leading-snug font-bold tracking-[0.008em] text-[#142D4E]">
            {PAGE_TITLES[currentPage]}
          </h1>
          <span className="hidden xl:inline-block border-l border-[#D6E7F5] pl-3 text-[11px] leading-none font-semibold tracking-[0.02em] text-[#365C7D] whitespace-nowrap shrink-0">
            BEM Prodi Humas &amp; Komunikasi Digital · UNJ
          </span>
        </div>
      </div>

      <div className="relative z-10 flex items-center gap-3 shrink-0">
        <div className="hidden md:flex items-center gap-2">
          <label
            htmlFor="active-campaign-select"
            className="hidden xl:inline text-[11px] font-semibold text-[#365C7D] whitespace-nowrap"
          >
            Kampanye:
          </label>
          <select
            id="active-campaign-select"
            value={activeCampaignId}
            onChange={(e) => onSelectCampaign(e.target.value)}
            className="max-w-[260px] truncate rounded-lg border border-[#D6E7F5] bg-[#FFFFFF] px-3 py-1.5 text-xs leading-normal font-semibold tracking-[0.008em] text-[#142D4E] transition-colors hover:border-[#A7C7E7] focus:border-[#A7C7E7] focus:outline-none"
          >
            {campaigns.map((c) => (
              <option key={c.id} value={c.id}>
                {c.kode} — {c.nama || 'Kampanye Baru'}
              </option>
            ))}
          </select>
        </div>

        <MagneticWrapper strength={4}>
          <button
            type="button"
            onClick={onStartNewEvaluation}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#142D4E] bg-[#142D4E] px-4 py-2 text-xs leading-none font-bold tracking-[0.015em] text-[#FFFFFF] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1F4268] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#142D4E] whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Mulai Evaluasi</span>
          </button>
        </MagneticWrapper>
      </div>
    </header>
  );
};
