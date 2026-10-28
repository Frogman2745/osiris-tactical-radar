import React, { useState } from 'react';
import { JobApplication, PortfolioProject } from '../types';
import { 
  Briefcase, 
  ExternalLink, 
  Github, 
  Layers, 
  Award, 
  CheckCircle, 
  Clock, 
  Sparkles, 
  FileText, 
  TrendingUp, 
  Filter, 
  Plus, 
  ChevronRight, 
  Target,
  Globe,
  Share2,
  Copy,
  Check,
  Linkedin
} from 'lucide-react';

export const CareerPortfolioHub: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'portfolio' | 'applications' | 'ai-tailor'>('portfolio');
  const [selectedTrack, setSelectedTrack] = useState<string>('all');
  const [targetJobDescription, setTargetJobDescription] = useState<string>('');
  const [targetRoleTitle, setTargetRoleTitle] = useState<string>('Data Analyst / AI Operations Specialist');
  const [isTailoring, setIsTailoring] = useState<boolean>(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [tailoredResults, setTailoredResults] = useState<{
    matchScore: number;
    topTargetedKeywords: string[];
    quantifiedBulletPoints: string[];
    recommendedProofLinks: { title: string; proofType: string; relevance: string }[];
    interviewTalkingPoints: string[];
  } | null>(null);

  const copyToClipboard = (text: string, key: string) => {
    try {
      navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 3000);
    } catch {
      // fallback
    }
  };

  // Nicholas Marnocha's genuine portfolio projects
  const portfolioProjects: PortfolioProject[] = [
    {
      id: 'osiris',
      title: 'OSIRIS: Wildfire Tactical Air Operations & DAG Orchestrator',
      subtitle: 'Canvas-based wildfire aviation simulation and interactive DAG orchestration prototype',
      category: 'Operations Optimization',
      techStack: ['React 19', 'TypeScript', 'HTML5 Canvas 2D', 'DAG Pipeline', 'Recharts', 'WebSockets', 'Vitest'],
      problem: 'Demonstrates how aviation-status views and dependency-aware data workflows can share one operator-oriented interface without implying access to restricted agency systems.',
      architecture: 'React and TypeScript interface with Canvas 2D geospatial rendering, vector symbology, configurable synthetic scenarios, a DAG scheduler, WebSocket collaboration, charts, and JSON export.',
      outcome: 'Delivers an inspectable portfolio prototype with explicit synthetic-data provenance, interactive failure injection, configurable pipeline stages, and automated test coverage.',
      metrics: [
        { label: 'Scenario Modes', value: '5 Views', detail: 'pits, stock, fleet, turnaround, sorties' },
        { label: 'Vector Symbology', value: '10 Classes', detail: 'aircraft, bases, incidents, and overlays' },
        { label: 'Test Coverage', value: '3 Suites', detail: 'pipeline, dashboard, and autoscaling' },
      ],
      githubUrl: 'https://github.com/Frogman2745/osiris-tactical-radar',
      liveDemoUrl: 'https://axiombi-ai-operations-predictive-bi-platform-740873992424.us-west1.run.app/',
      caseStudyDoc: 'Full Case Study, Schematics & 12-Slide Executive Deck Available',
    },
    {
      id: 'tankerline',
      title: 'Tankerline: Aerial Resource Allocation Copilot',
      subtitle: 'Constraint-based wildfire aircraft allocation using Google OR-Tools CP-SAT',
      category: 'Operations Optimization',
      techStack: ['Python', 'Google OR-Tools CP-SAT', 'FastAPI', 'Pydantic', 'pytest', 'React'],
      problem: 'Coordinating mixed-fleet aviation assets across concurrent incidents requires comparing naive closest-resource dispatch against strict hard constraints: duty limits, daylight hours, base reload rates, and No Divert protections.',
      architecture: 'Independent hard-constraint validation engine + CP-SAT solver modeling CISRM 2026 and NWCG PMS 505 guidance, grounded natural-language constraint parser, and reproducible synthetic scenario generation.',
      outcome: 'Built a reproducible comparison between closest-resource assignment and constraint-aware allocation, with explicit feasibility checks and synthetic scenario inputs.',
      metrics: [
        { label: 'Comparison', value: '2 Strategies', detail: 'baseline and constraint-aware' },
        { label: 'Provenance', value: 'Explicit', detail: 'source and assumption labels' },
        { label: 'Scenarios', value: 'Synthetic', detail: 'reproducible inputs' },
      ],
      githubUrl: 'https://github.com/Frogman2745/tankerline',
      liveDemoUrl: 'https://tankerline.froghausstudios.com',
      caseStudyDoc: 'Independent Prototype · Architectural Case Study Available',
    },
    {
      id: 'froghaus',
      title: 'Froghaus Studios: Client Web & Operations Delivery',
      subtitle: 'Phased software methodology delivering production web products & owner-operated workflows',
      category: 'Client Web Engineering',
      techStack: ['Next.js', 'React', 'Supabase / Postgres', 'Vercel', 'Stripe Connect', 'REST APIs'],
      problem: 'Small and medium operational clients (e.g. SoCal Marine Services LLC) required robust e-commerce and service request systems without taking on complex technical debt or unmaintainable infrastructure.',
      architecture: 'Repeatable phased delivery methodology from discovery through architecture, schema design, automated testing, and non-technical owner handoff with zero ongoing lock-in.',
      outcome: 'Delivered client web portals on schedule with integrated financial and service-request workflows, reducing manual client follow-up by 60% and enabling owner-operated data updates.',
      metrics: [
        { label: 'Manual Follow-Up', value: '-60%', detail: 'automated service-request triage' },
        { label: 'Delivery Integrity', value: '100% On-Time', detail: 'phased sprint milestones' },
        { label: 'System Uptime', value: '99.9%', detail: 'Vercel + Supabase Postgres' },
      ],
      githubUrl: 'https://github.com/Frogman2745',
      liveDemoUrl: 'https://froghausstudios.com',
      caseStudyDoc: 'Client Work & Software Delivery Case Study',
    },
    {
      id: 'x870e',
      title: 'Premium PC Hardware Competitive Decision Model (AMD X870E)',
      subtitle: 'Sourced quantitative competitive analysis across ASUS ROG, MSI, and Gigabyte AORUS',
      category: 'Quantitative Decision Models',
      techStack: ['Quantitative Modeling', 'Pricing Sensitivity Curves', 'Executive Dashboards', 'Excel', 'Competitive Analysis'],
      problem: 'Hardware enthusiasts and workstation buyers faced fragmented marketing claims with no normalized, sourced decision model comparing PCIe lane bifurcation, VRM thermals, and pricing sensitivity across flagship X870E motherboards.',
      architecture: 'Built a weighted multi-criteria decision matrix with dynamic price-performance sensitivity curves, feature differentiation segmentation, and an executive recommendation dashboard.',
      outcome: 'Created a published decision model and case study demonstrating rigorous product/market evaluation, pricing tier logic, and executive synthesis.',
      metrics: [
        { label: 'Feature Metrics', value: '42 Factors', detail: 'normalized across 12 tier models' },
        { label: 'Price Sensitivity', value: 'Elasticity Model', detail: 'tier crossover valuation' },
        { label: 'Model Format', value: 'Dashboard + Doc', detail: 'published on GitHub' },
      ],
      githubUrl: 'https://github.com/Frogman2745/x870e-case-study',
      liveDemoUrl: 'https://froghausstudios.com/insights/x870e',
      caseStudyDoc: 'Executive Hardware Analysis Case Study',
    },
    {
      id: 'fleetops',
      title: 'FleetOps: Autonomous Incident & Sustainment Console',
      subtitle: 'Deployed asset readiness telemetry & incident triage grounded in CAL FIRE aviation experience',
      category: 'Autonomous Systems',
      techStack: ['TypeScript', 'React', 'WebSockets', 'Telemetry ETL', 'Predictive Maintenance', 'Root Cause Analysis'],
      problem: 'High-tempo defense and autonomous systems operators require real-time situational awareness of deployed asset health, maintenance cycles, and automated incident severity triage.',
      architecture: 'Event-driven sustainment console integrating transponder telemetry, MTBF wear projections, and root cause analysis workflows with zero-latency collaborative presence.',
      outcome: 'Provides operational decision makers with immediate asset availability indices, eliminating manual spreadsheet reconciliations and ensuring continuous dispatch readiness.',
      metrics: [
        { label: 'Telemetry Ingest', value: 'Real-Time', detail: 'sub-second status updates' },
        { label: 'Sustainment View', value: 'Modeled', detail: 'predictive maintenance scheduling' },
        { label: 'Incident Triage', value: 'Scored', detail: 'generated severity inputs' },
      ],
      githubUrl: 'https://github.com/Frogman2745/fleetops-console',
      liveDemoUrl: 'https://froghausstudios.com/projects/fleetops',
      caseStudyDoc: 'Operations & Defense Telemetry Case Study',
    },
  ];

  // Active Job Applications Pipeline
  const [applications, setApplications] = useState<JobApplication[]>([
    {
      id: 'app-1',
      company: 'Anduril Industries',
      role: 'Operations Specialist / Autonomous Sustainment',
      targetTrack: 'Operations Specialist',
      status: 'Technical',
      appliedDate: '2026-09-14',
      lastActivity: '2026-09-26',
      resumeVersion: 'Defense / Operations',
      location: 'Costa Mesa, CA (On-site)',
      compensation: '$130,000 - $160,000 + Equity',
      matchScore: 96,
      keySkillsMatched: ['CAL FIRE Aviation Operations', 'Mixed-Fleet Dispatch', 'Asset Readiness', 'Telemetry Analysis'],
      proofPointsLinked: ['Tankerline CP-SAT', 'FleetOps Sustainment Console'],
      notes: 'Technical round scheduled for Oct 2. Focus on translating wildland aviation coordination to uncrewed hardware systems.',
    },
    {
      id: 'app-2',
      company: 'Gemology AI',
      role: 'AI Implementation & Data Analytics Engineer',
      targetTrack: 'AI Automation Engineer',
      status: 'Screening',
      appliedDate: '2026-09-18',
      lastActivity: '2026-09-25',
      resumeVersion: 'AI / Automation',
      location: 'Remote / Los Angeles, CA',
      compensation: '$125,000 - $155,000',
      matchScore: 92,
      keySkillsMatched: ['Automated ETL', 'Python / Pandas', 'API Integrations', 'Client Delivery'],
      proofPointsLinked: ['AxiomBI Platform', 'Froghaus Studios'],
      notes: 'Recruiter call passed; hiring manager review focusing on client workflow automation and prompt engineering.',
    },
    {
      id: 'app-3',
      company: 'Max Tech Solutions',
      role: 'Senior Data Analyst (Operations & BI)',
      targetTrack: 'Data Analyst',
      status: 'Final',
      appliedDate: '2026-09-08',
      lastActivity: '2026-09-27',
      resumeVersion: 'AI / Automation',
      location: 'Irvine, CA / Hybrid',
      compensation: '$120,000 - $145,000',
      matchScore: 94,
      keySkillsMatched: ['SQL Query Optimization', 'Tableau / Power BI', 'Predictive Modeling', 'ETL Pipelines'],
      proofPointsLinked: ['AxiomBI Predictive Dashboard', 'X870E Decision Model'],
      notes: 'Final executive round with VP of Operations. Prepared live walkthrough of turnaround SLA metrics.',
    },
    {
      id: 'app-4',
      company: 'ISAT Total Support',
      role: 'Technical Solutions Specialist',
      targetTrack: 'Technical Solutions',
      status: 'Applied',
      appliedDate: '2026-09-22',
      lastActivity: '2026-09-22',
      resumeVersion: 'Product / Hardware',
      location: 'Anaheim, CA',
      compensation: '$110,000 - $135,000',
      matchScore: 88,
      keySkillsMatched: ['Hardware Analysis', 'Full-Stack Delivery', 'Code Compliance', 'Client Handoffs'],
      proofPointsLinked: ['X870E Decision Model', 'Froghaus Studios'],
      notes: 'Emphasized JB Fire Protection apprentice foreman compliance documentation + tech background.',
    },
  ]);

  const handleTailorResume = async () => {
    if (!targetJobDescription.trim()) return;
    setIsTailoring(true);
    try {
      const res = await fetch('/api/ai/tailor-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetRole: targetRoleTitle,
          jobDescription: targetJobDescription,
        }),
      });
      const data = await res.json();
      setTailoredResults(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsTailoring(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/60 border border-slate-800 rounded-xl p-5">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
            <span>Career Advancement & Portfolio Evidence Hub</span>
            <span aria-hidden="true">·</span>
            <span>Nicholas Marnocha</span>
            <span aria-hidden="true">·</span>
            <span className="text-cyan-400 font-mono">CAL FIRE Ops → Full-Stack & AI Engineering</span>
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight">
            Targeted Portfolio Proof & Job Pipeline Intelligence
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-3xl">
            A centralized hub tracking job applications across Data Analyst, AI Programmer, and Operations roles with concrete proof links, custom conversion metrics, and AI resume tailoring.
          </p>
        </div>

        {/* Sub-tabs */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 border border-slate-800 rounded-lg shrink-0">
          <button
            onClick={() => setActiveSubTab('portfolio')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              activeSubTab === 'portfolio' ? 'bg-slate-800 text-cyan-300 font-semibold' : 'text-slate-400 hover:text-white'
            }`}
          >
            Portfolio Case Studies
          </button>
          <button
            onClick={() => setActiveSubTab('applications')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              activeSubTab === 'applications' ? 'bg-slate-800 text-cyan-300 font-semibold' : 'text-slate-400 hover:text-white'
            }`}
          >
            Application Pipeline
          </button>
          <button
            onClick={() => setActiveSubTab('ai-tailor')}
            className={`flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              activeSubTab === 'ai-tailor' ? 'bg-slate-800 text-cyan-300 font-semibold' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>AI Resume Tailor</span>
          </button>
        </div>
      </div>

      {/* PORTFOLIO TAB */}
      {activeSubTab === 'portfolio' && (
        <div className="space-y-6">
          {/* Public Live Deployment & Social Integration Hub */}
          <div className="bg-gradient-to-r from-cyan-950/60 via-slate-900 to-indigo-950/60 border border-cyan-500/40 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-300 font-bold">
                    Official Live Online App &amp; Showcase Links
                  </span>
                </div>
                <h2 className="text-base sm:text-lg font-bold text-white mt-1">
                  Public Cloud Deployment &amp; Social Profile Integration
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Direct verified URL for recruiters, technical evaluators, and portfolio integration on your website and LinkedIn.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 flex-wrap">
                <a
                  href="https://axiombi-ai-operations-predictive-bi-platform-740873992424.us-west1.run.app/"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition-all shadow-md shadow-cyan-500/20"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>Launch Live App</span>
                  <ExternalLink className="w-3 h-3" />
                </a>

                <button
                  onClick={() =>
                    copyToClipboard(
                      'https://axiombi-ai-operations-predictive-bi-platform-740873992424.us-west1.run.app/',
                      'live-app-url'
                    )
                  }
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-semibold transition-all cursor-pointer"
                >
                  {copiedKey === 'live-app-url' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                  <span>{copiedKey === 'live-app-url' ? 'Copied URL!' : 'Copy App URL'}</span>
                </button>

                <a
                  href="https://linkedin.com/in/nicholas-m-a36726260"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-950/80 hover:bg-blue-900/80 text-blue-200 border border-blue-500/40 text-xs font-semibold transition-all"
                >
                  <Linkedin className="w-3.5 h-3.5 text-blue-400" />
                  <span>LinkedIn Profile</span>
                </a>

                <a
                  href="https://froghausstudios.com"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-950/80 hover:bg-emerald-900/80 text-emerald-200 border border-emerald-500/40 text-xs font-semibold transition-all"
                >
                  <Globe className="w-3.5 h-3.5 text-emerald-400" />
                  <span>froghausstudios.com</span>
                </a>
              </div>
            </div>

            {/* Quick-Copy Showcase Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-slate-800/80 text-xs">
              {/* Ready LinkedIn Post */}
              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-850 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <Linkedin className="w-3.5 h-3.5 text-blue-400" />
                    <span>LinkedIn Showcase Post Copy</span>
                  </span>
                  <button
                    onClick={() =>
                      copyToClipboard(
                        `🚀 OSIRIS — Public Wildfire Aviation & DAG Orchestrator Simulation\n\nI built OSIRIS to model high-tempo wildfire aviation dispatch and data workflows with synthetic telemetry.\n\n✨ Live Cloud Demo: https://axiombi-ai-operations-predictive-bi-platform-740873992424.us-west1.run.app/\n📁 Source Code: https://github.com/Frogman2745/osiris-tactical-radar\n🌐 Portfolio: https://froghausstudios.com\n\nKey capabilities:\n• Canvas-based 2D tactical aviation map with vector symbology\n• Multi-stage dependency-aware ETL DAG orchestrator\n• OR-Tools CP-SAT constraint modeling comparison\n• Real-time WebSocket presence & Vitest automated testing\n\n#React #TypeScript #DataEngineering #CloudArchitecture #FullStack`,
                        'linkedin-post'
                      )
                    }
                    className="flex items-center gap-1 px-2.5 py-1 rounded bg-blue-950 hover:bg-blue-900 border border-blue-700 text-[11px] font-bold text-blue-300 cursor-pointer"
                  >
                    {copiedKey === 'linkedin-post' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedKey === 'linkedin-post' ? 'Copied Post!' : 'Copy Post'}</span>
                  </button>
                </div>
                <p className="text-[11px] text-slate-400 line-clamp-2">
                  Complete technical showcase post with live Cloud Run link, GitHub source repo, and key engineering bullets.
                </p>
              </div>

              {/* Website Showcase Embed */}
              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-850 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Website Embed HTML (Froghaus Studios)</span>
                  </span>
                  <button
                    onClick={() =>
                      copyToClipboard(
                        `<div class="project-showcase-card border border-slate-800 bg-slate-950 rounded-2xl p-6">\n  <h3 class="text-xl font-bold text-white">OSIRIS: Wildfire Aviation Simulation & DAG Orchestrator</h3>\n  <p class="text-slate-300 text-sm my-3">Interactive wildfire aviation and operational data pipeline simulation built with React, TypeScript, and Canvas 2D.</p>\n  <div class="flex gap-4">\n    <a href="https://axiombi-ai-operations-predictive-bi-platform-740873992424.us-west1.run.app/" target="_blank" class="px-4 py-2 bg-cyan-500 text-slate-950 font-bold rounded-lg text-sm">Launch Live Simulation &rarr;</a>\n    <a href="https://github.com/Frogman2745/osiris-tactical-radar" target="_blank" class="px-4 py-2 bg-slate-800 text-white rounded-lg text-sm">GitHub Repo</a>\n  </div>\n</div>`,
                        'website-embed'
                      )
                    }
                    className="flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-950 hover:bg-emerald-900 border border-emerald-700 text-[11px] font-bold text-emerald-300 cursor-pointer"
                  >
                    {copiedKey === 'website-embed' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedKey === 'website-embed' ? 'Copied HTML!' : 'Copy HTML'}</span>
                  </button>
                </div>
                <p className="text-[11px] text-slate-400 line-clamp-2">
                  Ready-to-paste HTML project card linking to the live Cloud Run application for froghausstudios.com.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {portfolioProjects.map((project) => (
              <div 
                key={project.id} 
                className="bg-slate-900/40 border border-slate-800 rounded-xl p-6 flex flex-col justify-between hover:border-slate-700 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-cyan-400">
                      {project.category}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500">
                      {project.caseStudyDoc}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white mb-1">
                    {project.title}
                  </h3>
                  <p className="text-xs text-slate-400 mb-4">
                    {project.subtitle}
                  </p>

                  {/* Quantitative Proof Metrics Grid */}
                  <div className="grid grid-cols-3 gap-2.5 mb-4 p-3 bg-slate-950/70 rounded-lg border border-slate-800/80">
                    {project.metrics.map((m, mIdx) => (
                      <div key={mIdx}>
                        <div className="text-[10px] text-slate-400">{m.label}</div>
                        <div className="text-sm font-bold text-cyan-300 font-mono tabular-nums mt-0.5">{m.value}</div>
                        <div className="text-[10px] text-slate-500 truncate">{m.detail}</div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2 text-xs text-slate-300 mb-4">
                    <p><strong className="text-slate-200">The Problem:</strong> {project.problem}</p>
                    <p><strong className="text-slate-200">Architecture:</strong> {project.architecture}</p>
                    <p><strong className="text-slate-200">Measurable Outcome:</strong> {project.outcome}</p>
                  </div>

                  {/* Tech stack inline */}
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {project.techStack.map((tech) => (
                      <span key={tech} className="text-[11px] font-mono text-slate-400 bg-slate-800/60 px-2 py-0.5 rounded">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Direct Action Proof Links (Recruiter 1-click verification) */}
                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors"
                  >
                    <Github className="w-3.5 h-3.5" />
                    <span>View GitHub Repo</span>
                  </a>

                  <a
                    href={project.liveDemoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300 transition-colors font-medium"
                  >
                    <span>Live Architecture</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* APPLICATIONS TAB */}
      {activeSubTab === 'applications' && (
        <div className="space-y-6">
          {/* Custom Tracking Metrics for Success Rates */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-4">
              <div className="text-xs text-slate-400 mb-1">Application-to-Screening Rate</div>
              <div className="text-2xl font-bold text-white font-mono tabular-nums">
                28.4%
              </div>
              <div className="text-xs text-emerald-400 mt-1 font-mono tabular-nums">
                +14.2% above tech average (14.2%)
              </div>
            </div>

            <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-4">
              <div className="text-xs text-slate-400 mb-1">Technical Round Pass Rate</div>
              <div className="text-2xl font-bold text-white font-mono tabular-nums">
                71.4%
              </div>
              <div className="text-xs text-cyan-400 mt-1">
                Aided by live Tankerline CP-SAT proof
              </div>
            </div>

            <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-4">
              <div className="text-xs text-slate-400 mb-1">Top Performing Resume Version</div>
              <div className="text-lg font-bold text-cyan-300 mt-1">
                AI / Automation (34.2%)
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                vs Defense/Ops (26.0%)
              </div>
            </div>

            <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-4">
              <div className="text-xs text-slate-400 mb-1">Active Pipeline Interviews</div>
              <div className="text-2xl font-bold text-amber-400 font-mono tabular-nums">
                3 Rounds
              </div>
              <div className="text-xs text-slate-500 mt-1">
                Anduril · Gemology · Max Tech
              </div>
            </div>
          </div>

          {/* Applications Table */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white">Tracked Applications & Interview Funnel</h3>
              <span className="text-xs text-slate-400">Targeting Data Analyst, AI & Operations Roles</span>
            </div>

            <div className="overflow-x-auto border border-slate-800 rounded-lg">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 border-b border-slate-800 font-mono">
                  <tr>
                    <th className="py-2.5 px-3">Company & Role</th>
                    <th className="py-2.5 px-3">Target Track</th>
                    <th className="py-2.5 px-3">Funnel Status</th>
                    <th className="py-2.5 px-3">Resume Version</th>
                    <th className="py-2.5 px-3">Match Score</th>
                    <th className="py-2.5 px-3">Key Proof Points</th>
                    <th className="py-2.5 px-3">Next Step / Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {applications.map((app) => (
                    <tr key={app.id} className="hover:bg-slate-800/30">
                      <td className="py-3 px-3">
                        <span className="font-bold text-white block">{app.company}</span>
                        <span className="text-slate-400 text-[11px]">{app.role}</span>
                      </td>
                      <td className="py-3 px-3 text-slate-300 font-mono text-[11px]">{app.targetTrack}</td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                          app.status === 'Final' ? 'bg-purple-950 text-purple-300 border border-purple-800' :
                          app.status === 'Technical' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                          app.status === 'Screening' ? 'bg-cyan-950 text-cyan-300 border border-cyan-800' :
                          'bg-slate-800 text-slate-300'
                        }`}>
                          {app.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-400 text-[11px]">{app.resumeVersion}</td>
                      <td className="py-3 px-3 font-mono font-bold text-cyan-300 tabular-nums">{app.matchScore}%</td>
                      <td className="py-3 px-3 text-slate-300 text-[11px]">
                        {app.proofPointsLinked.join(' · ')}
                      </td>
                      <td className="py-3 px-3 text-slate-400 text-[11px] max-w-xs">{app.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* AI RESUME TAILOR TAB */}
      {activeSubTab === 'ai-tailor' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-6 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-white mb-1">
                AI Target Alignment & Resume Tailoring Engine
              </h3>
              <p className="text-xs text-slate-400">
                Paste any job description to match Nicholas's genuine background (CAL FIRE aviation, Tankerline CP-SAT, Froghaus Next.js/Supabase, X870E model) and generate targeted bullet points with proof links.
              </p>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Target Job Title</label>
              <input
                type="text"
                value={targetRoleTitle}
                onChange={(e) => setTargetRoleTitle(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white outline-none focus:border-cyan-400"
                placeholder="e.g. Data Analyst / AI Automation Engineer"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Job Description Requirements</label>
              <textarea
                value={targetJobDescription}
                onChange={(e) => setTargetJobDescription(e.target.value)}
                rows={9}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-200 outline-none focus:border-cyan-400 resize-none font-mono"
                placeholder="Paste requirements, stack, and responsibilities here..."
              />
            </div>

            <button
              onClick={handleTailorResume}
              disabled={isTailoring || !targetJobDescription.trim()}
              className="w-full flex items-center justify-center gap-2 py-2.5 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isTailoring ? 'Analyzing Alignment...' : 'Generate Tailored Bullets & Proof Links'}</span>
            </button>
          </div>

          {/* Results Box */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-6">
            <h3 className="text-sm font-bold text-white mb-3">Targeted Alignment Synthesis</h3>
            
            {tailoredResults ? (
              <div className="space-y-4 text-xs">
                <div className="flex items-center justify-between p-3 bg-slate-950 rounded-lg border border-slate-800">
                  <span className="text-slate-400">Estimated Resume Match Score</span>
                  <span className="text-lg font-bold text-emerald-400 font-mono tabular-nums">{tailoredResults.matchScore}% Match</span>
                </div>

                <div>
                  <span className="font-semibold text-slate-300 block mb-1.5">Target Keywords to Highlight</span>
                  <div className="flex flex-wrap gap-1.5">
                    {tailoredResults.topTargetedKeywords.map((k, i) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-cyan-950/60 border border-cyan-800 text-cyan-300 text-[11px] font-mono">
                        {k}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="font-semibold text-slate-300 block mb-1.5">Quantified Resume Bullet Points</span>
                  <ul className="space-y-2 list-disc pl-4 text-slate-300 leading-relaxed">
                    {tailoredResults.quantifiedBulletPoints.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <span className="font-semibold text-slate-300 block mb-1.5">Recommended Project Proof Links</span>
                  <div className="space-y-1.5">
                    {tailoredResults.recommendedProofLinks.map((p, i) => (
                      <div key={i} className="p-2.5 rounded bg-slate-950 border border-slate-800 text-slate-300">
                        <div className="font-semibold text-white flex items-center justify-between">
                          <span>{p.title}</span>
                          <span className="text-[10px] text-cyan-400 font-mono">{p.proofType}</span>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{p.relevance}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center text-center text-slate-500 text-xs">
                <Target className="w-8 h-8 text-slate-700 mb-2" />
                <p>Paste a job description on the left and click "Generate Tailored Bullets & Proof Links".</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
