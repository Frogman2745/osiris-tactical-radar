import React, { useRef, useState, useEffect } from 'react';
import { NavigationTab, ConnectedUser } from '../types';
import { 
  Play, 
  Radio, 
  Users, 
  Sparkles, 
  CheckCircle2, 
  Code2, 
  Activity, 
  ShieldAlert, 
  ChevronLeft, 
  ChevronRight, 
  Command, 
  BookOpen,
  Database,
  Code,
  FileText,
  Briefcase
} from 'lucide-react';

interface HeaderProps {
  activeTab: NavigationTab;
  onTabChange: (tab: NavigationTab) => void;
  connectedUsers: ConnectedUser[];
  onTriggerPipeline: () => void;
  isPipelineRunning: boolean;
  isSocketConnected: boolean;
  onOpenRecruiterTour: () => void;
  onOpenEngineeringModal: () => void;
  onOpenLatencyMonitor: () => void;
  onOpenAuditModal: () => void;
  onOpenCommandPalette: () => void;
  onOpenDocumentationModal?: (tab?: 'manual' | 'casestudy' | 'architecture' | 'slides' | 'publish' | 'provenance') => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onTabChange,
  connectedUsers,
  onTriggerPipeline,
  isPipelineRunning,
  isSocketConnected,
  onOpenRecruiterTour,
  onOpenEngineeringModal,
  onOpenLatencyMonitor,
  onOpenAuditModal,
  onOpenCommandPalette,
  onOpenDocumentationModal,
}) => {
  const navScrollRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState<boolean>(false);
  const [canScrollRight, setCanScrollRight] = useState<boolean>(false);

  const checkScroll = () => {
    if (navScrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = navScrollRef.current;
      setCanScrollLeft(scrollLeft > 2);
      setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 2);
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, []);

  const scrollNav = (direction: 'left' | 'right') => {
    if (navScrollRef.current) {
      const scrollAmount = direction === 'left' ? -220 : 220;
      navScrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
      setTimeout(checkScroll, 300);
    }
  };

  const navCategories: { 
    id: NavigationTab; 
    step: number; 
    label: string; 
    shortLabel: string;
    icon: React.ComponentType<{ className?: string }>; 
  }[] = [
    { id: 'pipelines', step: 1, label: 'ETL Orchestrator', shortLabel: 'Pipelines', icon: Database },
    { id: 'predictive-bi', step: 2, label: 'Predictive BI & SLAs', shortLabel: 'Predictive BI', icon: Activity },
    { id: 'analytics-studio', step: 3, label: 'SQL & Python Studio', shortLabel: 'Studio', icon: Code },
    { id: 'reporting', step: 4, label: 'Collaborative Briefings', shortLabel: 'Briefings', icon: FileText },
    { id: 'career-hub', step: 5, label: 'Career & Portfolio Hub', shortLabel: 'Portfolio Hub', icon: Briefcase },
  ];

  return (
    <header className="sticky top-0 z-50 bg-slate-950/95 backdrop-blur-md border-b border-slate-800/80 shadow-lg">
      {/* Tier 1: Brand Wordmark + System Actions */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3 border-b border-slate-900/80">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <button 
            onClick={() => onTabChange('pipelines')}
            className="flex items-center gap-2.5 group text-left cursor-pointer"
            title="Return to Step 1: ETL Orchestrator"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-sky-600 flex items-center justify-center text-slate-950 font-black text-sm shadow-md shadow-cyan-950/50 group-hover:scale-105 transition-transform">
              O
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-base sm:text-lg font-black tracking-tight text-white group-hover:text-cyan-400 transition-colors">
                  OSIRIS
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-cyan-950 text-cyan-300 border border-cyan-800/80 font-bold uppercase">
                  Simulation
                </span>
              </div>
              <div className="text-[10px] text-slate-400 -mt-0.5 hidden sm:block">
                Wildfire Aviation &amp; Operational Data Intelligence
              </div>
            </div>
          </button>
        </div>

        {/* System Utility Cluster */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0 flex-wrap justify-end">
          {/* Real-Time Live Presence */}
          <div 
            className="hidden xl:flex items-center gap-2 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300"
            title={`${connectedUsers.length} active collaborator(s) online`}
          >
            <span className={`w-2 h-2 rounded-full ${isSocketConnected ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'}`} />
            <span className="font-mono tabular-nums text-slate-400 text-[11px]">
              {connectedUsers.length} live
            </span>
          </div>

          {/* Command Palette Trigger (Cmd+K) */}
          <button
            onClick={onOpenCommandPalette}
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono text-slate-300 bg-slate-900/90 hover:bg-slate-850 border border-slate-800 hover:border-cyan-500/50 rounded-lg transition-all whitespace-nowrap cursor-pointer shadow-sm group"
            title="Open Global Command Palette (Cmd+K or Ctrl+K)"
          >
            <Command className="w-3.5 h-3.5 text-cyan-400 group-hover:rotate-12 transition-transform" />
            <span className="hidden sm:inline">Commands</span>
            <kbd className="hidden md:inline-block px-1 rounded text-[10px] bg-slate-950 border border-slate-800 text-slate-400">
              ⌘K
            </kbd>
          </button>

          {/* Advanced System Audit */}
          <button
            onClick={onOpenAuditModal}
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-cyan-300 bg-cyan-950/70 hover:bg-cyan-900/70 border border-cyan-500/50 rounded-lg transition-all whitespace-nowrap cursor-pointer shadow-sm"
            title="Open Advanced System Audit: Application logs, exception traces & runtime health"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">System Audit</span>
            <span className="sm:hidden">Audit</span>
          </button>

          {/* Data Provenance & Demo Scenario Disclosure */}
          <button
            onClick={() => onOpenDocumentationModal?.('provenance')}
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-amber-300 bg-amber-950/70 hover:bg-amber-900/70 border border-amber-500/50 rounded-lg transition-all whitespace-nowrap cursor-pointer shadow-sm font-mono"
            title="Data Provenance & Regulatory Source Record Audit: Synthetic simulation scenario based on CAL FIRE 20m Initial Attack response objectives. Click to inspect full disclosure."
          >
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span className="hidden sm:inline">DEMO SCENARIO</span>
            <span className="sm:hidden">DEMO</span>
          </button>

          {/* Latency Monitor */}
          <button
            onClick={onOpenLatencyMonitor}
            className="hidden 2xl:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 text-xs text-slate-300 font-mono transition-all cursor-pointer shadow-sm"
            title="Simulated API latency monitor · generated scenario values"
          >
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-cyan-300 font-bold">18ms</span>
          </button>

          {/* Engineering ADRs & Live Vitest Tests */}
          <button
            onClick={onOpenEngineeringModal}
            className="hidden md:flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-emerald-300 bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-500/40 rounded-lg transition-all whitespace-nowrap cursor-pointer shadow-sm"
            title="View Vitest unit test suite (38 assertions) and Architecture Decision Records (ADRs)"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>ADRs &amp; Tests (38)</span>
          </button>

          {/* Executive Documentation & Slides */}
          <button
            onClick={() => onOpenDocumentationModal?.('manual')}
            className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-amber-300 bg-amber-950/60 hover:bg-amber-900/60 border border-amber-500/40 rounded-lg transition-all whitespace-nowrap cursor-pointer shadow-sm"
            title="Open Executive Documentation Hub: Operator manual, error case study, architecture diagrams & interactive slide deck"
          >
            <BookOpen className="w-3.5 h-3.5 text-amber-400" />
            <span>Manual &amp; Slides</span>
          </button>

          {/* Interactive Guided Tour */}
          <button
            onClick={onOpenRecruiterTour}
            className="flex items-center gap-1.5 px-3 py-1 text-xs font-bold text-slate-950 bg-gradient-to-r from-cyan-400 via-sky-300 to-indigo-300 hover:from-cyan-300 hover:to-indigo-200 rounded-lg transition-all shadow-md shadow-cyan-500/20 whitespace-nowrap cursor-pointer ring-1 ring-cyan-300/50"
            title="Launch interactive guided walkthrough of the full platform architecture"
          >
            <Sparkles className="w-3.5 h-3.5 text-slate-950 fill-current animate-pulse" />
            <span>Tour</span>
          </button>

          {/* Run ETL Action */}
          <button
            onClick={onTriggerPipeline}
            disabled={isPipelineRunning}
            className={`flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-lg transition-all whitespace-nowrap cursor-pointer shadow-sm ${
              isPipelineRunning
                ? 'bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed'
                : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-cyan-500/20 active:scale-95'
            }`}
          >
            <Play className={`w-3.5 h-3.5 fill-current ${isPipelineRunning ? 'animate-spin' : ''}`} />
            <span>{isPipelineRunning ? 'Running...' : 'Run ETL'}</span>
          </button>
        </div>
      </div>

      {/* Tier 2: Primary Full-Width Navigation Bar (Always Visible, Step 1 to 5) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2">
        <nav 
          aria-label="Main Sections"
          className="flex items-center justify-start sm:justify-between gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar py-0.5"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {navCategories.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeTab === cat.id;

            return (
              <button
                key={cat.id}
                onClick={() => onTabChange(cat.id)}
                className={`flex items-center gap-2 px-3 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                  isActive
                    ? 'bg-cyan-500/15 border-cyan-400 text-cyan-300 shadow-md shadow-cyan-950 font-bold ring-1 ring-cyan-500/30'
                    : 'bg-slate-900/60 border-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800/70 hover:border-slate-700'
                }`}
                title={`Navigate to Section ${cat.step}: ${cat.label}`}
              >
                <span className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-mono font-bold ${
                  isActive ? 'bg-cyan-400 text-slate-950' : 'bg-slate-800 text-slate-400'
                }`}>
                  {cat.step}
                </span>
                <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-300' : 'text-slate-500'}`} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
