import type { DealerRecord } from '../../types/dealer';
import {
  calcGap,
  fmtMoney,
  fmtNum,
  fmtPct,
  getVal,
  nextGrowth,
} from '../../utils/calculations';
import { MetricTile, SectionHeading } from '../PortalPrimitives';

interface MissingSectionProps {
  dealer: DealerRecord;
}

export function MissingSection({ dealer }: MissingSectionProps) {
  const k = dealer.k;
  const next = nextGrowth(k, k.mtdTotal || 0);
  const ppGap = calcGap(k.ppTargets?.[0], k.mtdPP);
  const nextTier = getVal(dealer.mst, 'Next Tier');
  const sellMore = getVal(dealer.mst, 'Sell More (Nov-Dec)', null);
  const monthlyGap = calcGap(k.target, k.mtdTotal);

  return (
    <div className="space-y-8">
      <SectionHeading
        title="What this dealer is missing"
        subtitle="Open targets and opportunities calculated only from the signed-in dealer record"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <MetricTile
          label="November target gap"
          value={`${fmtNum(monthlyGap)} MT`}
          sub="Balance remaining to close the monthly November target."
          tone={monthlyGap != null && monthlyGap > 0 ? 'danger' : 'positive'}
        />
        <MetricTile
          label="Next growth tier"
          value={next ? `T${next.i + 1}` : 'Highest tier'}
          sub={
            next
              ? `${fmtNum(next.gap)} MT more to reach ${fmtNum(next.target)} MT.`
              : 'No higher visible growth tier.'
          }
          tone={next ? 'warning' : 'positive'}
        />
        <MetricTile
          label="PP base gap"
          value={`${fmtNum(ppGap)} MT`}
          sub={`Actual ${fmtNum(k.mtdPP)} MT · Base target ${fmtNum(k.ppTargets?.[0])} MT`}
          tone={ppGap != null && ppGap > 0 ? 'brand' : 'positive'}
        />
        <MetricTile
          label="Booster qualification"
          value={k.promoQualification || '—'}
          sub={`Balance ${fmtNum(k.promoTargetBalance)} MT · Final payable ${fmtMoney(k.promoFinal)}`}
          tone={k.promoQualification === 'Qualified' ? 'positive' : 'warning'}
        />
        <MetricTile
          label="Miles & Smiles next tier"
          value={String(nextTier)}
          sub={
            sellMore == null
              ? 'No tracker record available'
              : `${fmtNum(sellMore)} MT more required in Nov–Dec`
          }
          tone="warning"
        />
        <MetricTile
          label="Current billing status"
          value={k.billingStatus || '—'}
          sub={`Pro-rata achievement ${fmtPct(k.prorataAchievement)}`}
          tone="brand"
        />
      </div>
    </div>
  );
}
