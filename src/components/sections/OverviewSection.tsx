import type { DealerRecord, PortalMeta } from '../../types/dealer';
import {
  calcGap,
  fmtMoney,
  fmtNum,
  fmtPct,
  fmtPct100,
  getVal,
  isNum,
  simCalc,
} from '../../utils/calculations';
import { MetricTile, SectionHeading } from '../PortalPrimitives';

interface OverviewSectionProps {
  dealer: DealerRecord;
  meta: PortalMeta;
}

export function OverviewSection({ dealer, meta }: OverviewSectionProps) {
  const k = dealer.k;
  const ach = isNum(k.target) && k.target > 0 ? ((k.mtdTotal || 0) / k.target) * 100 : null;
  const current = simCalc(dealer, k.mtdTotal || 0, meta);
  const targetGap = calcGap(k.target, k.mtdTotal);
  const ppGap = calcGap(k.ppTargets?.[0], k.mtdPP);

  const clampedAch = ach == null ? 0 : Math.max(0, Math.min(100, ach));
  const ringRadius = 56;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - clampedAch / 100);

  const qtyShare =
    current.total > 0 ? Math.max(0, Math.min(100, (current.quantity / current.total) * 100)) : 0;
  const growthShare =
    current.total > 0 ? Math.max(0, Math.min(100, (current.growth / current.total) * 100)) : 0;

  return (
    <div className="space-y-8">
      <SectionHeading
        title="Executive overview"
        subtitle="November volume, premium product mix, and projected payout"
      />

      {/* 8 core executive metrics matching original portal */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricTile label="November Target MT" value={fmtNum(k.target)} tone="brand" />
        <MetricTile label="MTD Sales MT" value={fmtNum(k.mtdTotal)} tone="positive" />
        <MetricTile
          label="Achievement"
          value={ach == null ? '—' : fmtPct100(ach)}
          tone={ach != null && ach >= 100 ? 'positive' : 'warning'}
        />
        <MetricTile
          label="Target Gap MT"
          value={fmtNum(targetGap)}
          tone={targetGap != null && targetGap > 0 ? 'danger' : 'positive'}
        />
        <MetricTile label="MTD PP MT" value={fmtNum(k.mtdPP)} tone="default" />
        <MetricTile label="PP Share" value={fmtPct(k.ppShare)} tone="default" />
        <MetricTile label="Workbook QD Expected" value={fmtMoney(k.qdPayout)} tone="positive" />
        <MetricTile
          label="Projected QD + Growth"
          value={fmtMoney(current.total)}
          tone="brand"
        />
      </div>

      {/* Split analytical breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Volume Progress Ring Card */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-6">
          <div className="relative h-36 w-36 shrink-0 flex items-center justify-center">
            <svg className="h-36 w-36 -rotate-90" viewBox="0 0 132 132" aria-hidden="true">
              <defs>
                <linearGradient id="adani-ring-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#0076A8" />
                  <stop offset="50%" stopColor="#6E358B" />
                  <stop offset="100%" stopColor="#C32D58" />
                </linearGradient>
              </defs>
              <circle
                cx="66"
                cy="66"
                r={ringRadius}
                fill="none"
                strokeWidth="10"
                className="stroke-slate-100 dark:stroke-slate-800"
              />
              <circle
                cx="66"
                cy="66"
                r={ringRadius}
                fill="none"
                stroke="url(#adani-ring-grad)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                className="transition-all duration-300"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-mono text-xl font-semibold text-[#0B1526] dark:text-[#F3F6FA] tabular-nums">
                {ach == null ? '—' : fmtPct100(ach)}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">Achieved</span>
            </div>
          </div>

          <div className="space-y-2 text-center sm:text-left lg:text-center xl:text-left">
            <h3 className="font-display text-xl font-semibold text-[#0B1526] dark:text-[#F3F6FA] tabular-nums">
              {fmtNum(k.mtdTotal)} MT billed
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              <span className="font-mono font-medium text-[#0B1526] dark:text-[#F3F6FA] tabular-nums">
                {fmtNum(targetGap)} MT
              </span>{' '}
              remains to November target. Billing status:{' '}
              <strong className="font-semibold text-[#0B1526] dark:text-[#F3F6FA]">
                {k.billingStatus || '—'}
              </strong>
              .
            </p>
            <div className="pt-2 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              Pro-rata achievement: {fmtPct(k.prorataAchievement)}
            </div>
          </div>
        </div>

        {/* Immediate Position Panel */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-base font-semibold text-[#0B1526] dark:text-[#F3F6FA]">
              Immediate position
            </h3>

            <div className="mt-5 space-y-4">
              <div>
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <span className="text-slate-600 dark:text-slate-400">
                    Quantity discount projection
                  </span>
                  <span className="font-mono font-semibold text-[#0B1526] dark:text-[#F3F6FA] tabular-nums">
                    {fmtMoney(current.quantity)}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0066A1] dark:bg-[#38A3E5] transition-all duration-300"
                    style={{ width: `${qtyShare}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <span className="text-slate-600 dark:text-slate-400">
                    Growth payout projection
                  </span>
                  <span className="font-mono font-semibold text-[#0B1526] dark:text-[#F3F6FA] tabular-nums">
                    {fmtMoney(current.growth)}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#6E358B] dark:bg-[#A855F7] transition-all duration-300"
                    style={{ width: `${growthShare}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-200/80 dark:border-slate-800/80 divide-y divide-slate-100 dark:divide-slate-800/70">
            <div className="py-2.5 flex items-center justify-between text-sm">
              <span className="text-slate-600 dark:text-slate-400">Premium-product base gap</span>
              <span className="font-mono font-semibold text-[#0B1526] dark:text-[#F3F6FA] tabular-nums">
                {fmtNum(ppGap)} MT
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between text-sm">
              <span className="text-slate-600 dark:text-slate-400">Monthly qualification</span>
              <span className="font-medium text-[#0B1526] dark:text-[#F3F6FA]">
                {k.promoQualification || '—'}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between text-sm">
              <span className="text-slate-600 dark:text-slate-400">Miles &amp; Smiles today</span>
              <span className="font-medium text-[#0B1526] dark:text-[#F3F6FA]">
                {String(getVal(dealer.mst, 'Tier Today'))}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
