import type { DealerRecord } from '../../types/dealer';
import { fmtMoney, fmtNum, fmtPct, isNum } from '../../utils/calculations';
import { MetricTile, SectionHeading } from '../PortalPrimitives';

interface SchemesSectionProps {
  dealer: DealerRecord;
}

interface TierMatrixRowProps {
  title: string;
  actualLabel: string;
  actualValue: number;
  labels: string[];
  targets: Array<number | null>;
}

function TierMatrixRow({
  title,
  actualLabel,
  actualValue,
  labels,
  targets,
}: TierMatrixRowProps) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-200/80 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-base font-semibold text-[#0B1526] dark:text-[#F3F6FA]">
          {title}
        </h3>
        <span className="font-mono text-sm font-medium text-[#0066A1] dark:text-[#38A3E5] tabular-nums">
          {actualLabel}
        </span>
      </div>

      <div
        className={`grid grid-cols-1 sm:grid-cols-2 ${
          labels.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
        } divide-y sm:divide-y-0 sm:divide-x divide-slate-200/80 dark:divide-slate-800/80`}
      >
        {targets.map((target, idx) => {
          const hasTarget = isNum(target);
          const achieved = hasTarget && actualValue >= target;
          const balance = hasTarget ? Math.max(0, target - actualValue) : null;

          return (
            <div
              key={labels[idx]}
              className={`p-5 transition-colors ${
                achieved ? 'bg-emerald-50/50 dark:bg-emerald-950/20' : ''
              }`}
            >
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {labels[idx]}
              </div>
              <div className="mt-1.5 font-mono text-2xl font-semibold text-[#0B1526] dark:text-[#F3F6FA] tabular-nums">
                {fmtNum(target)} MT
              </div>
              <div
                className={`mt-2 text-xs font-medium tabular-nums ${
                  !hasTarget
                    ? 'text-slate-400 dark:text-slate-500'
                    : achieved
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-amber-700 dark:text-amber-400'
                }`}
              >
                {!hasTarget
                  ? 'No target'
                  : achieved
                    ? 'Achieved'
                    : `Balance ${fmtNum(balance)} MT`}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function SchemesSection({ dealer }: SchemesSectionProps) {
  const k = dealer.k;
  const mt = k.mtdTotal || 0;
  const pp = k.mtdPP || 0;

  return (
    <div className="space-y-8">
      <SectionHeading
        title="All schemes"
        subtitle="Workbook targets and current dealer balance across Growth and Premium Product slabs"
      />

      <div className="space-y-5">
        <TierMatrixRow
          title="Growth scheme"
          actualLabel={`Actual ${fmtNum(mt)} MT`}
          actualValue={mt}
          labels={['T1', 'T2', 'T3']}
          targets={k.growthTargets || [null, null, null]}
        />

        <TierMatrixRow
          title="Premium Product scheme"
          actualLabel={`Actual ${fmtNum(pp)} MT`}
          actualValue={pp}
          labels={['Base', 'T1 (105%)', 'T2 (110%)', 'T3 (115%)']}
          targets={k.ppTargets || [null, null, null, null]}
        />
      </div>

      <div className="space-y-5 pt-2">
        <SectionHeading title="Scheme details" subtitle="Latest workbook values" />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <MetricTile
            label="Investment category"
            value={k.category || '—'}
            sub={k.scheme || '—'}
          />
          <MetricTile
            label="Growth slab"
            value={k.growthSlab || '—'}
            sub={`T1 / T2 / T3 growth: ${(k.growthPct || []).map(fmtPct).join(' · ')}`}
            tone="warning"
          />
          <MetricTile
            label="Quantity discount"
            value={fmtMoney(k.qdPayout)}
            sub="Current workbook expected payout"
            tone="positive"
          />
          <MetricTile
            label="PP slab"
            value={k.ppSlab || '—'}
            sub={`Base payout ${fmtMoney(k.ppPayouts?.[0])}`}
            tone="brand"
          />
          <MetricTile
            label="November booster"
            value={k.promoSlab || '—'}
            sub={`Rate ${fmtNum(k.promoTotalRate)} ₹/bag · ${k.promoQualification || '—'}`}
            tone="brand"
          />
        </div>
      </div>
    </div>
  );
}
