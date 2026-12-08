import type { DealerRecord, PortalMeta } from '../../types/dealer';
import { fmtMoney, simCalc } from '../../utils/calculations';
import { MetricTile, SectionHeading } from '../PortalPrimitives';

interface PayoutsSectionProps {
  dealer: DealerRecord;
  meta: PortalMeta;
}

export function PayoutsSection({ dealer, meta }: PayoutsSectionProps) {
  const k = dealer.k;
  const cur = simCalc(dealer, k.mtdTotal || 0, meta);
  const ppLabels = ['Base', 'T1', 'T2', 'T3'];

  return (
    <div className="space-y-8">
      <SectionHeading
        title="All payouts"
        subtitle="Workbook outputs plus current simulator projection across every active scheme"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricTile label="Workbook QD Expected" value={fmtMoney(k.qdPayout)} tone="positive" />
        <MetricTile label="Simulator Quantity" value={fmtMoney(cur.quantity)} tone="positive" />
        <MetricTile label="Simulator Growth" value={fmtMoney(cur.growth)} tone="warning" />
        <MetricTile label="Simulator Combined" value={fmtMoney(cur.total)} tone="brand" />

        {(k.growthPotential || []).map((val, idx) => (
          <MetricTile
            key={`growth-pot-${idx}`}
            label={`Growth T${idx + 1} Potential`}
            value={fmtMoney(val)}
            tone="warning"
          />
        ))}

        {(k.ppPayouts || []).map((val, idx) => (
          <MetricTile
            key={`pp-pay-${idx}`}
            label={`PP ${ppLabels[idx] || idx + 1}`}
            value={fmtMoney(val)}
            tone="default"
          />
        ))}

        <MetricTile label="Booster Potential" value={fmtMoney(k.promoPotential)} tone="brand" />
        <MetricTile label="Booster Final Payable" value={fmtMoney(k.promoFinal)} tone="positive" />
      </div>

      <p className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 px-5 py-4 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        Simulator totals include only quantity discount and growth payout. PP and booster payouts
        remain separate because moving total sales alone does not change their qualifying inputs.
      </p>
    </div>
  );
}
