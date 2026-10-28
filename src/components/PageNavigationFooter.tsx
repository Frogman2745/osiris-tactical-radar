import React from 'react';
import { NavigationTab } from '../types';
import { 
  ChevronLeft, 
  ChevronRight, 
  ArrowRight,
  Database, 
  Activity, 
  Code, 
  FileText, 
  Briefcase,
  Layers
} from 'lucide-react';

interface PageNavigationFooterProps {
  activeTab: NavigationTab;
  onTabChange: (tab: NavigationTab) => void;
}

interface PageDef {
  id: NavigationTab;
  step: number;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
}

export const PAGES: PageDef[] = [
  {
    id: 'pipelines',
    step: 1,
    label: 'ETL Orchestrator & Ingestion',
    shortLabel: 'ETL Pipelines',
    icon: Database,
    description: 'Multi-stage telemetry ingestion, validation, and CP-SAT pipeline.',
  },
  {
    id: 'predictive-bi',
    step: 2,
    label: 'Predictive BI & SLAs',
    shortLabel: 'Predictive BI',
    icon: Activity,
    description: 'Mixed-fleet turnaround forecasting, geospatial radar, and Z-score anomaly scans.',
  },
  {
    id: 'analytics-studio',
    step: 3,
    label: 'SQL & Python Studio',
    shortLabel: 'SQL & Python',
    icon: Code,
    description: 'Interactive analytics IDE, query optimizer, and pandas transformations.',
  },
  {
    id: 'reporting',
    step: 4,
    label: 'Collaborative Briefings',
    shortLabel: 'Briefings',
    icon: FileText,
    description: 'Multi-user real-time operational briefing editor and PDF export.',
  },
  {
    id: 'career-hub',
    step: 5,
    label: 'Career & Portfolio Hub',
    shortLabel: 'Portfolio & Job Hub',
    icon: Briefcase,
    description: 'Lead engineer engineering dossier, case studies, and recruiter deck.',
  },
];

export const PageNavigationFooter: React.FC<PageNavigationFooterProps> = ({
  activeTab,
  onTabChange,
}) => {
  const currentIndex = PAGES.findIndex((p) => p.id === activeTab);
  const currentSafeIndex = currentIndex === -1 ? 0 : currentIndex;
  const currentPage = PAGES[currentSafeIndex];
  const prevPage = currentSafeIndex > 0 ? PAGES[currentSafeIndex - 1] : null;
  const nextPage = currentSafeIndex < PAGES.length - 1 ? PAGES[currentSafeIndex + 1] : null;

  return (
    <nav 
      aria-label="Application Page Navigation"
      className="mt-12 mb-6 bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl backdrop-blur-md"
    >
      {/* Top Banner: Step Progress Overview */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-cyan-950/80 border border-cyan-500/40 flex items-center justify-center text-cyan-300 font-mono font-bold text-sm shrink-0">
            {currentPage.step}
          </div>
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
              Section {currentPage.step} of {PAGES.length}
            </div>
            <div className="text-sm sm:text-base font-bold text-white">
              {currentPage.label}
            </div>
          </div>
        </div>

        {/* Step Indicator Bubbles (Clickable on all devices) */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
          {PAGES.map((page) => {
            const Icon = page.icon;
            const isActive = page.id === activeTab;
            const isCompleted = page.step < currentPage.step;

            return (
              <button
                key={page.id}
                onClick={() => onTabChange(page.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${
                  isActive
                    ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-md shadow-cyan-950 font-bold scale-105'
                    : isCompleted
                    ? 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white'
                    : 'bg-slate-950/50 text-slate-500 border-slate-850 hover:text-slate-300'
                }`}
                title={`Go to Page ${page.step}: ${page.label}`}
              >
                <span className="font-mono text-[10px]">{page.step}.</span>
                <span className="hidden sm:inline">{page.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Controls: Previous / Next Buttons */}
      <div className="flex items-center justify-between gap-4 pt-4">
        {/* Previous Page Button */}
        {prevPage ? (
          <button
            onClick={() => onTabChange(prevPage.id)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 text-xs sm:text-sm font-medium transition-all cursor-pointer group shadow-sm"
          >
            <ChevronLeft className="w-4 h-4 text-slate-400 group-hover:-translate-x-0.5 transition-transform" />
            <div className="text-left">
              <span className="hidden sm:block text-[10px] text-slate-500 uppercase tracking-wider font-mono">Previous Section</span>
              <span>{prevPage.shortLabel}</span>
            </div>
          </button>
        ) : (
          <div className="text-xs font-mono text-slate-600 px-3 py-2">
            Beginning of Simulation
          </div>
        )}

        {/* Next Page / Finish Button */}
        {nextPage ? (
          <button
            onClick={() => onTabChange(nextPage.id)}
            className="flex items-center gap-3 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-400 hover:from-cyan-400 hover:to-sky-300 text-slate-950 text-xs sm:text-sm font-bold transition-all cursor-pointer shadow-lg shadow-cyan-500/20 active:scale-95 group ml-auto"
          >
            <div className="text-right">
              <span className="hidden sm:block text-[10px] text-slate-900/80 uppercase tracking-wider font-mono font-semibold">Next Section</span>
              <span>Proceed to {nextPage.shortLabel}</span>
            </div>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform shrink-0" />
          </button>
        ) : (
          <button
            onClick={() => onTabChange('pipelines')}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-950/80 hover:bg-cyan-900/80 text-cyan-300 border border-cyan-500/50 text-xs sm:text-sm font-bold transition-all cursor-pointer group ml-auto shadow-md"
          >
            <span>Return to Start (Pipelines)</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </button>
        )}
      </div>
    </nav>
  );
};
