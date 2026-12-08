import type { DealerRecord } from '../../types/dealer';
import { fmtMoney, fmtNum, fmtPct, getVal, isNum } from '../../utils/calculations';
import { MetricTile, SectionHeading } from '../PortalPrimitives';

interface MilestonesSectionProps {
  dealer: DealerRecord;
}

export function MilestonesSection({ dealer }: MilestonesSectionProps) {
  const k = dealer.k;
  const ms = dealer.mst;

  return (
    <div className="space-y-10">
      {/* Weekly Milestones */}
      <div className="space-y-5">
        <SectionHeading
          title="Weekly milestones"
          subtitle="November weekly targets, billed actuals, and remaining balance"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {(k.weekly || []).map((w, idx) => {
            const target = w[0] ?? 0;
            const actual = w[1] ?? 0;
            const achRatio = w[2];
            const gapVal = Math.max(0, w[3] || 0);
            const achieved = target > 0 && actual >= target;
            const barWidth =
              isNum(target) && target > 0 ? Math.min(100, Math.max(0, (actual / target) * 100)) : 0;

            return (
              <article
                key={`week-${idx}`}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 flex flex-col justify-between gap-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Week {idx + 1}
                  </span>
                  <span
                    className={`text-xs font-medium ${
                      achieved
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {achieved ? 'Achieved' : target === 0 ? 'No target' : 'In progress'}
                  </span>
                </div>

                <div>
                  <div className="font-mono text-lg font-semibold text-[#0B1526] dark:text-[#F3F6FA] tabular-nums">
                    {fmtNum(actual)} / {fmtNum(target)} MT
                  </div>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        achieved ? 'bg-emerald-600 dark:bg-emerald-400' : 'bg-[#0066A1] dark:bg-[#38A3E5]'
                      }`}
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                </div>

                <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                  Ach {fmtPct(achRatio)} · Gap {fmtNum(gapVal)} MT
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* November Booster */}
      <div className="space-y-5">
        <SectionHeading
          title="November booster"
          subtitle="Current workbook qualification, slab rate, and payout standing"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <MetricTile label="Eligible" value={fmtNum(k.promoEligible)} />
          <MetricTile label="Sale to 7 Nov" value={`${fmtNum(k.promoSaleTo7)} MT`} />
          <MetricTile label="Current Slab" value={fmtNum(k.promoSlab)} tone="warning" />
          <MetricTile
            label="Total Rate"
            value={`${fmtNum(k.promoTotalRate)} ₹/bag`}
            tone="warning"
          />
          <MetricTile
            label="Target Balance"
            value={`${fmtNum(k.promoTargetBalance)} MT`}
            tone={isNum(k.promoTargetBalance) && k.promoTargetBalance > 0 ? 'danger' : 'positive'}
          />
          <MetricTile
            label="Qualification"
            value={fmtNum(k.promoQualification)}
            tone={k.promoQualification === 'Qualified' ? 'positive' : 'brand'}
          />
          <MetricTile
            label="Potential Payout"
            value={fmtMoney(k.promoPotential)}
            tone="warning"
          />
          <MetricTile
            label="Final Payable"
            value={fmtMoney(k.promoFinal)}
            tone="positive"
          />
        </div>
      </div>

      {/* Miles & Smiles */}
      <div className="space-y-5">
        <SectionHeading
          title="Miles & Smiles"
          subtitle="Dealer-specific loyalty tier assessment and recommended action"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <MetricTile label="Tier Today" value={String(getVal(ms, 'Tier Today'))} tone="brand" />
          <MetricTile label="Membership" value={String(getVal(ms, 'Membership'))} />
          <MetricTile label="Next Tier" value={String(getVal(ms, 'Next Tier'))} tone="warning" />
          <MetricTile
            label="Sell More Nov–Dec"
            value={`${fmtNum(getVal(ms, 'Sell More (Nov-Dec)', null))} MT`}
            tone="danger"
          />
          <MetricTile
            label="SPP Growth"
            value={fmtPct(getVal(ms, 'SPP Growth %', null))}
            tone="brand"
          />
          <MetricTile
            label="Trade Growth"
            value={fmtPct(getVal(ms, 'Trade Growth %', null))}
            tone="brand"
          />
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6">
          <div className="text-xs font-medium text-[#0066A1] dark:text-[#38A3E5]">
            Recommended action
          </div>
          <p className="mt-1.5 text-sm sm:text-base font-medium text-[#0B1526] dark:text-[#F3F6FA] leading-relaxed">
            {String(
              getVal(
                ms,
                'What to do next',
                'No Miles & Smiles tracker record is available for this dealer.',
              ),
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
