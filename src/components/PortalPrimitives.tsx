import type { ReactNode } from 'react';
import type { DealerRecord } from '../types/dealer';
import { fmtNum, fmtPct100, isNum } from '../utils/calculations';

export type MetricTone = 'default' | 'brand' | 'positive' | 'warning' | 'danger';

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export function SectionHeading({ title, subtitle, action }: SectionHeadingProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-slate-200/80 dark:border-slate-800/80">
      <div>
        <h2 className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[#0B1526] dark:text-[#F3F6FA]">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

interface MetricTileProps {
  label: string;
  value: string;
  sub?: string;
  tone?: MetricTone;
}

const TONE_VALUE_CLASS: Record<MetricTone, string> = {
  default: 'text-[#0B1526] dark:text-[#F3F6FA]',
  brand: 'text-[#0066A1] dark:text-[#38A3E5]',
  positive: 'text-emerald-700 dark:text-emerald-400',
  warning: 'text-amber-700 dark:text-amber-400',
  danger: 'text-rose-700 dark:text-rose-400',
};

export function MetricTile({ label, value, sub, tone = 'default' }: MetricTileProps) {
  return (
    <article className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 flex flex-col justify-between gap-3 transition-colors hover:border-slate-300 dark:hover:border-slate-700">
      <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</div>
      <div>
        <div
          className={`font-mono text-2xl font-semibold tracking-tight tabular-nums leading-tight ${TONE_VALUE_CLASS[tone]}`}
        >
          {value}
        </div>
        {sub && (
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            {sub}
          </p>
        )}
      </div>
    </article>
  );
}

interface DealerHeaderCardProps {
  dealer: DealerRecord;
  snapshot: string;
}

export function DealerHeaderCard({ dealer, snapshot }: DealerHeaderCardProps) {
  const k = dealer.k;
  const ach = isNum(k.target) && k.target > 0 ? ((k.mtdTotal || 0) / k.target) * 100 : null;
  const clampedPct = ach == null ? 0 : Math.max(0, Math.min(100, ach));

  const metadataParts = [
    `Dealer ${k.code}`,
    k.opco,
    k.areaOffice,
    k.district,
    k.category,
    `TSO ${k.tso}`,
    `ASM ${k.asm}`,
  ].filter(Boolean);

  return (
    <section
      aria-label="Dealer Scorecard Summary"
      className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]"
    >
      {/* Subtle 2px Adani brand spectrum accent along top edge */}
      <div className="h-[3px] w-full adani-spectrum-line" aria-hidden="true" />

      <div className="p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="min-w-0 space-y-2.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium text-[#0066A1] dark:text-[#38A3E5]">
              Verified Dealer Scorecard
            </span>
            <span aria-hidden="true">·</span>
            <span>Data through 23 Nov 2026</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{snapshot}</span>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1526] dark:text-[#F3F6FA] leading-tight">
            {k.name}
          </h1>

          {/* Zero-pill unboxed metadata with typographic separators */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            {metadataParts.map((part, idx) => (
              <span key={`${part}-${idx}`} className="inline-flex items-center gap-2">
                {idx > 0 && (
                  <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                    ·
                  </span>
                )}
                <span className={idx === 0 ? 'font-mono font-medium text-slate-800 dark:text-slate-200 tabular-nums' : ''}>
                  {part}
                </span>
              </span>
            ))}
          </div>
        </div>

        {/* Dominant Focal Anchor: Monthly Target Achievement */}
        <div className="lg:text-right shrink-0 lg:min-w-[230px] pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-l border-slate-200/80 dark:border-slate-800/80 lg:pl-7">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            November target achievement
          </div>
          <div className="mt-1 font-mono text-3xl sm:text-4xl font-semibold tracking-tight text-[#0B1526] dark:text-[#F3F6FA] tabular-nums">
            {ach == null ? '—' : fmtPct100(ach)}
          </div>
          <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full adani-spectrum-line transition-all duration-300"
              style={{ width: `${clampedPct}%` }}
            />
          </div>
          <div className="mt-2 flex items-center lg:justify-end gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            <span>{fmtNum(k.mtdTotal)} MT billed</span>
            <span aria-hidden="true">/</span>
            <span>{fmtNum(k.target)} MT target</span>
          </div>
        </div>
      </div>
    </section>
  );
}
