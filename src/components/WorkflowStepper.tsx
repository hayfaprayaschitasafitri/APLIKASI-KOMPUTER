import React from 'react';
import { CheckCircle2, ChevronRight, Lock } from 'lucide-react';
import { Campaign, PageId } from '../types/campaign';
import { getWorkflowAccess } from '../data/mockCampaigns';

interface WorkflowStepperProps {
  campaign: Campaign;
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
}

export const WorkflowStepper: React.FC<WorkflowStepperProps> = ({
  campaign,
  currentPage,
  onNavigate,
}) => {
  const access = getWorkflowAccess(campaign);

  const steps: {
    id: PageId;
    num: string;
    label: string;
    unlocked: boolean;
    completed: boolean;
  }[] = [
    {
      id: 'sebelum',
      num: '01',
      label: 'Sebelum',
      unlocked: access.sebelumUnlocked,
      completed: access.preValid,
    },
    {
      id: 'validasi',
      num: '02',
      label: 'Validasi',
      unlocked: access.validasiUnlocked,
      completed: access.preValid,
    },
    {
      id: 'sesudah',
      num: '03',
      label: 'Setelah',
      unlocked: access.sesudahUnlocked,
      completed: access.postValid,
    },
    {
      id: 'evaluasi',
      num: '04',
      label: 'Evaluasi',
      unlocked: access.evaluasiUnlocked,
      completed: access.evaluationReady,
    },
    {
      id: 'laporan',
      num: '05',
      label: 'Laporan',
      unlocked: access.laporanUnlocked,
      completed: campaign.laporanDisusun && access.evaluationReady,
    },
  ];

  return (
    <nav
      aria-label="Tahapan Flowchart SEEK"
      className="no-print mb-6 border-b border-[#D6E7F5] pb-4"
    >
      <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1 sm:pb-0">
        {steps.map((step, index) => {
          const isActive = currentPage === step.id;
          return (
            <React.Fragment key={step.id}>
              <button
                type="button"
                onClick={() => onNavigate(step.id)}
                className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs leading-snug tracking-[0.012em] transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'border-[#142D4E] bg-[#142D4E] font-bold text-[#FFFFFF]'
                    : step.completed && step.unlocked
                      ? 'border-[#A7C7E7] bg-[#EEF5FB] font-semibold text-[#142D4E] hover:bg-[#D6E7F5]'
                      : step.unlocked
                        ? 'border-[#D6E7F5] bg-[#FFFFFF] font-medium text-[#142D4E] hover:bg-[#EEF5FB]'
                        : 'border-transparent bg-transparent font-medium text-[#142D4E]/45 hover:bg-[#EEF5FB]/60'
                }`}
                title={
                  step.unlocked
                    ? `Buka ${step.label}`
                    : `${step.label} terkunci — selesaikan validasi tahap sebelumnya`
                }
              >
                <span
                  className={`text-[11px] font-bold tracking-[0.02em] tabular-nums ${
                    isActive
                      ? 'text-[#D6E7F5]'
                      : step.completed
                        ? 'text-[#1B6B4F]'
                        : step.unlocked
                          ? 'text-[#365C7D]'
                          : 'text-[#142D4E]/40'
                  }`}
                >
                  {step.num}
                </span>
                <span>{step.label}</span>
                {step.completed ? (
                  <CheckCircle2
                    className={`h-3.5 w-3.5 ${
                      isActive ? 'text-[#A7C7E7]' : 'text-[#1B6B4F]'
                    }`}
                  />
                ) : !step.unlocked ? (
                  <Lock className="h-3 w-3 text-[#142D4E]/40" />
                ) : null}
              </button>

              {index < steps.length - 1 && (
                <ChevronRight
                  className="h-3.5 w-3.5 shrink-0 text-[#A7C7E7]"
                  aria-hidden="true"
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </nav>
  );
};
