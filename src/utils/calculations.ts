import type { DealerKPI, DealerRecord, PortalMeta, SimResult } from '../types/dealer';

export function isNum(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

export function fmtNum(v: unknown, decimals = 1): string {
  if (v == null || v === '') return '—';
  if (isNum(v)) {
    return new Intl.NumberFormat('en-IN', { maximumFractionDigits: decimals }).format(v);
  }
  return String(v);
}

export function fmtMoney(v: unknown): string {
  if (v == null || v === '') return '—';
  return '₹' + fmtNum(v, 0);
}

export function fmtPct(v: unknown): string {
  return isNum(v) ? fmtNum(v * 100, 1) + '%' : '—';
}

export function fmtPct100(v: unknown): string {
  return isNum(v) ? fmtNum(v, 1) + '%' : '—';
}

export function calcGap(target: number | null | undefined, actual: number | null | undefined): number | null {
  return isNum(target) ? Math.max(0, target - (isNum(actual) ? actual : 0)) : null;
}

export function getVal(
  obj: Record<string, string | number | null> | undefined | null,
  key: string,
  fallback: string | number | null = '—',
): string | number | null {
  if (obj && obj[key] != null && obj[key] !== '') {
    return obj[key];
  }
  return fallback;
}

export function qdRate(v: number, opco: string, category: string, meta: PortalMeta): number {
  if (!['Double Down', 'High Support', 'Moderate Support', 'Starve'].includes(category)) {
    return 0;
  }
  const rates = meta.qdRates[opco] || meta.qdRates.ACC;
  let idx = 0;
  meta.qdThresholds.forEach((t, i) => {
    if (v >= t) idx = i;
  });
  return rates[idx] || 0;
}

export function simCalc(record: DealerRecord, volume: number, meta: PortalMeta): SimResult {
  const k = record.k;
  const targets = k.growthTargets || [];
  const rates = meta.growthRates;
  let tier = -1;
  targets.forEach((t, i) => {
    if (isNum(t) && volume >= t) tier = i;
  });
  const qr = qdRate(volume, k.opco, k.category, meta);
  const gr = tier >= 0 ? rates[tier] : 0;
  const quantity = volume * 20 * qr;
  const growth = volume * 20 * gr;
  return {
    v: volume,
    qr,
    gr,
    tier,
    quantity,
    growth,
    total: quantity + growth,
  };
}

export function growthTierName(tierIndex: number): string {
  return tierIndex < 0 ? 'Below T1' : ['T1', 'T2', 'T3'][tierIndex] ?? 'Below T1';
}

export function nextGrowth(
  k: DealerKPI,
  volume: number,
): { i: number; target: number; gap: number } | null {
  for (let i = 0; i < 3; i++) {
    const t = k.growthTargets?.[i];
    if (isNum(t) && volume < t) {
      return { i, target: t, gap: t - volume };
    }
  }
  return null;
}

export function generateCoachAnswer(question: string, record: DealerRecord, meta: PortalMeta): string[] {
  const q = question.toLowerCase();
  const k = record.k;
  const out: string[] = [];
  const next = nextGrowth(k, k.mtdTotal || 0);
  const cur = simCalc(record, k.mtdTotal || 0, meta);

  if (/focus|today|target/.test(q)) {
    out.push(
      `MTD sales are ${fmtNum(k.mtdTotal)} MT against a ${fmtNum(k.target)} MT November target. Close ${fmtNum(calcGap(k.target, k.mtdTotal))} MT.`,
    );
  }
  if (/growth|tier|scheme/.test(q)) {
    out.push(
      next
        ? `Next growth tier is T${next.i + 1} at ${fmtNum(next.target)} MT. Add ${fmtNum(next.gap)} MT to reach it.`
        : 'The highest visible growth tier is reached.',
    );
  }
  if (/pp|premium/.test(q)) {
    out.push(
      `MTD PP is ${fmtNum(k.mtdPP)} MT. The PP base target is ${fmtNum(k.ppTargets?.[0])} MT, leaving ${fmtNum(calcGap(k.ppTargets?.[0], k.mtdPP))} MT.`,
    );
  }
  if (/payout|money|earning/.test(q)) {
    out.push(
      `At current MTD volume, the simulator projects ${fmtMoney(cur.quantity)} quantity discount and ${fmtMoney(cur.growth)} growth payout, combined ${fmtMoney(cur.total)}. Workbook QD expected payout is ${fmtMoney(k.qdPayout)}.`,
    );
  }
  if (/milestone|week|block/.test(q)) {
    out.push(
      k.weekly
        .map((w, i) => `Week ${i + 1}: ${fmtNum(w[1])}/${fmtNum(w[0])} MT`)
        .join(' · '),
    );
  }
  if (/miles|smiles|jade|ivory|ebony/.test(q)) {
    out.push(
      `Miles & Smiles tier today: ${String(getVal(record.mst, 'Tier Today'))}. Next tier: ${String(getVal(record.mst, 'Next Tier'))}. ${String(getVal(record.mst, 'What to do next', 'No tracker action is available.'))}`,
    );
  }

  if (out.length === 0) {
    out.push(
      'Priority: close the monthly gap, reach the next growth tier, improve PP volume, and complete open milestone balances.',
    );
  }
  return out;
}
