import { useState, type ComponentType } from 'react';
import {
  AlertCircle,
  Award,
  IndianRupee,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  SlidersHorizontal,
  Table2,
  X,
} from 'lucide-react';
import type { DealerRecord, PortalMeta, PortalSectionId } from '../types/dealer';
import { AdaniLogo } from './AdaniLogo';
import { DealerHeaderCard } from './PortalPrimitives';
import { ThemeToggle } from './ThemeToggle';
import { AllKpisSection } from './sections/AllKpisSection';
import { CoachSection } from './sections/CoachSection';
import { MilestonesSection } from './sections/MilestonesSection';
import { MissingSection } from './sections/MissingSection';
import { OverviewSection } from './sections/OverviewSection';
import { PayoutsSection } from './sections/PayoutsSection';
import { SchemesSection } from './sections/SchemesSection';
import { SimulatorSection } from './sections/SimulatorSection';

interface PortalShellProps {
  dealer: DealerRecord;
  meta: PortalMeta;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onLogout: () => void;
}

interface NavItem {
  id: PortalSectionId;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'missing', label: 'What Dealer Is Missing', icon: AlertCircle },
  { id: 'coach', label: 'AI Coach', icon: MessageSquareText },
  { id: 'schemes', label: 'All Schemes', icon: Layers },
  { id: 'payouts', label: 'All Payouts', icon: IndianRupee },
  { id: 'simulator', label: 'Growth Simulator', icon: SlidersHorizontal },
  { id: 'milestones', label: 'Milestones & M&S', icon: Award },
  { id: 'all', label: 'All KPIs', icon: Table2 },
];

export function PortalShell({
  dealer,
  meta,
  theme,
  onToggleTheme,
  onLogout,
}: PortalShellProps) {
  const [activeSection, setActiveSection] = useState<PortalSectionId>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const activeNav = NAV_ITEMS.find((n) => n.id === activeSection) || NAV_ITEMS[0];

  function selectSection(id: PortalSectionId) {
    setActiveSection(id);
    setMobileNavOpen(false);
  }

  return (
    <div className="min-h-screen flex bg-[#F7F8FA] dark:bg-[#0A0F1A] text-[#0B1526] dark:text-[#F3F6FA]">
      {/* Fixed 2px Adani brand spectrum hairline across top */}
      <div className="fixed top-0 inset-x-0 h-[3px] adani-spectrum-line z-50" aria-hidden="true" />

      {/* Mobile Drawer Backdrop */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar Navigation (260px on desktop) */}
      <aside
        aria-label="Portal sections"
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-[264px] shrink-0 flex flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1422] transition-transform duration-200 lg:translate-x-0 ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="px-6 pt-6 pb-5 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between">
          <AdaniLogo size="sm" />
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close menu"
            className="lg:hidden h-9 w-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3.5 py-5 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectSection(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-3.5 h-11 rounded-xl text-sm font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#0066A1]/10 dark:bg-[#38A3E5]/15 text-[#0066A1] dark:text-[#60BDF5]'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-slate-800/60 hover:text-[#0B1526] dark:hover:text-slate-100'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200/80 dark:border-slate-800/80 space-y-3">
          <div className="px-2">
            <div className="text-xs font-semibold text-[#0B1526] dark:text-[#F3F6FA] truncate">
              {dealer.k.name}
            </div>
            <div className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
              {dealer.k.code} · {dealer.k.opco}
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="w-full h-10 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/80 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top SaaS Header Bar (Breadcrumb left, actions right) */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-8 border-b border-slate-200/90 dark:border-slate-800/90 bg-white/90 dark:bg-[#0D1422]/90 backdrop-blur-md flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden h-10 w-10 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer shrink-0"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline font-display font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                JH Dealer Performance Portal
              </span>
              <span className="hidden sm:inline text-slate-300 dark:text-slate-700" aria-hidden="true">
                /
              </span>
              <span className="font-display font-semibold text-[#0B1526] dark:text-[#F3F6FA] truncate">
                {activeNav.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            <button
              type="button"
              onClick={onLogout}
              className="hidden sm:inline-flex items-center gap-1.5 h-10 px-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        {/* Workspace Canvas */}
        <main className="flex-1 w-full max-w-[1220px] mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-8">
          <DealerHeaderCard dealer={dealer} snapshot={meta.snapshot} />

          {/* Mobile Horizontal Section Switcher (quick thumb access without opening drawer) */}
          <div className="lg:hidden flex items-center gap-1.5 overflow-x-auto pb-1 -mx-4 px-4">
            {NAV_ITEMS.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={`mob-${item.id}`}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`h-9 px-3.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0066A1] dark:bg-[#0B7EC2] text-white'
                      : 'bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="pb-6">
            {activeSection === 'overview' && <OverviewSection dealer={dealer} meta={meta} />}
            {activeSection === 'missing' && <MissingSection dealer={dealer} />}
            {activeSection === 'coach' && <CoachSection dealer={dealer} meta={meta} />}
            {activeSection === 'schemes' && <SchemesSection dealer={dealer} />}
            {activeSection === 'payouts' && <PayoutsSection dealer={dealer} meta={meta} />}
            {activeSection === 'simulator' && <SimulatorSection dealer={dealer} meta={meta} />}
            {activeSection === 'milestones' && <MilestonesSection dealer={dealer} />}
            {activeSection === 'all' && <AllKpisSection dealer={dealer} />}
          </div>
        </main>

        <footer className="mt-auto border-t border-slate-200/80 dark:border-slate-800/80 px-4 sm:px-8 py-5">
          <div className="max-w-[1220px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>
              Developed by <strong className="font-semibold text-slate-700 dark:text-slate-200">Yousuf Ansari</strong>
            </span>
            <span>Latest workbook data · dealer-only view · Data through 23 November 2026</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
