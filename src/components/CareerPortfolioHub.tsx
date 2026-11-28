import React from 'react';
import { ExternalLink, FileText, Github, Linkedin, User } from 'lucide-react';

// About the builder. Every fact here comes from Frogman2745/profile-facts.md and every
// result can be checked at the linked repo or demo. Do not add a number without a source.

interface Project {
  name: string;
  lane: string;
  result: string;
  links: { label: string; href: string }[];
}

const PROJECTS: Project[] = [
  {
    name: 'Security Evidence Workbench',
    lane: 'GRC / security analyst',
    result: 'Review queue over the CISA KEV catalog (1,769 entries, pinned by SHA-256) with a tamper-evident decision log.',
    links: [
      { label: 'Live demo', href: 'https://frogman2745.github.io/Security-Evidence-Workbench/' },
      { label: 'Repo', href: 'https://github.com/Frogman2745/Security-Evidence-Workbench' },
    ],
  },
  {
    name: 'Cyber Disclosure Evidence Monitor',
    lane: 'GRC',
    result: 'Ties summaries of Microsoft, Alphabet and Amazon 10-K cybersecurity disclosures to exact passages; 6 of 6 matched.',
    links: [{ label: 'Repo', href: 'https://github.com/Frogman2745/Cyber-Disclosure-Evidence-Monitor' }],
  },
  {
    name: 'Three-Way Match & Inventory Reconciliation',
    lane: 'Data / operations analyst',
    result: '12 audit rules scored against a published answer key: 96% precision, 84.4% recall (lenient), on synthetic data.',
    links: [{ label: 'Repo', href: 'https://github.com/Frogman2745/Three-Way-Match-Reconciliation' }],
  },
  {
    name: 'Airline Reliability Analytics',
    lane: 'Data / reporting analyst',
    result: 'Federal on-time data reconciled to 1,158,590 flights (Jan–Feb 2025); 80.13% on time.',
    links: [
      { label: 'Dashboard', href: 'https://froghausstudios.com/downloads/airline-reliability-dashboard.html' },
      { label: 'Repo', href: 'https://github.com/Frogman2745/Airline-Reliability-Analytics' },
    ],
  },
  {
    name: 'Tankerline',
    lane: 'Operations / AI operations',
    result: 'OR-Tools CP-SAT airtanker allocation with an independent validator and human approval; 0 hard-constraint violations across 120 seeded scenarios.',
    links: [
      { label: 'Live demo', href: 'https://tankerline.fly.dev' },
      { label: 'Repo', href: 'https://github.com/Frogman2745/tankerline' },
    ],
  },
  {
    name: 'OSIRIS (this app)',
    lane: 'Operations',
    result: 'Wildfire-operations simulation on synthetic data; the SQL studio, test panel and AI labels are real.',
    links: [{ label: 'Repo', href: 'https://github.com/Frogman2745/osiris-tactical-radar' }],
  },
];

const LINKS = [
  { label: 'GitHub profile', href: 'https://github.com/Frogman2745', icon: Github },
  { label: 'Résumé (PDF)', href: 'https://froghausstudios.com/Nicholas-Marnocha-Resume.pdf', icon: FileText },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/nicholas-m-a36726260/', icon: Linkedin },
];

export const CareerPortfolioHub: React.FC = () => (
  <div className="space-y-5">
    <section className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
      <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-cyan-400">
        <User className="w-4 h-4" />
        <span>About the builder</span>
      </div>
      <h2 className="text-xl font-bold text-white mt-2">Nicholas Marnocha</h2>
      <p className="text-sm text-slate-300 mt-2 max-w-3xl leading-relaxed">
        Four years at CAL FIRE (2020–2024) as a firefighter and EMT, including 2021–2022 as an air base
        manager running helicopter and air tanker operations. Now building security-compliance tools, data
        analysis, and automation. OSIRIS draws on that air base experience, using synthetic data only.
      </p>
      <div className="flex flex-wrap gap-2 mt-4">
        {LINKS.map(({ label, href, icon: Icon }) => (
          <a key={label} href={href} target="_blank" rel="noopener noreferrer"
             className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-700 bg-slate-950/70 text-slate-200 hover:border-cyan-500 hover:text-cyan-300 transition-colors">
            <Icon className="w-3.5 h-3.5" />
            <span>{label}</span>
          </a>
        ))}
      </div>
    </section>

    <section className="grid gap-3 md:grid-cols-2">
      {PROJECTS.map((p) => (
        <article key={p.name} className="bg-slate-950/70 border border-slate-800 rounded-xl p-4">
          <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500">{p.lane}</div>
          <h3 className="text-sm font-bold text-white mt-1">{p.name}</h3>
          <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{p.result}</p>
          <div className="flex gap-3 mt-3">
            {p.links.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer"
                 className="flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300">
                <span>{l.label}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            ))}
          </div>
        </article>
      ))}
    </section>

    <p className="text-[11px] text-slate-500">
      Education: WGU B.S. Cybersecurity &amp; Information Assurance (begins Jan 2027); Santa Ana College A.S. Fire Science;
      coursework toward a B.S. in Homeland Security &amp; Emergency Management at the University of Alaska Fairbanks.
      CompTIA Security+ in progress.
    </p>
  </div>
);

export default CareerPortfolioHub;
