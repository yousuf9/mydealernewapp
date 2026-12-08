import { useEffect, useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { DealerRecord, PortalMeta } from '../../types/dealer';
import {
  fmtMoney,
  fmtNum,
  growthTierName,
  isNum,
  nextGrowth,
  simCalc,
} from '../../utils/calculations';
import { MetricTile, SectionHeading } from '../PortalPrimitives';

interface SimulatorSectionProps {
  dealer: DealerRecord;
  meta: PortalMeta;
}

export function SimulatorSection({ dealer, meta }: SimulatorSectionProps) {
  const k = dealer.k;
  const currentVolume = Math.max(0, k.mtdTotal || 0);

  const { maxVolume, step } = useMemo(() => {
    const validTargets = (k.growthTargets || []).filter(isNum);
    const t3 = validTargets.length > 0 ? Math.max(...validTargets) : 0;
    const computedMax = Math.ceil(
      Math.max(currentVolume + 100, currentVolume * 1.5, (k.target || 0) * 1.5, t3 * 1.2),
    );
    const computedStep = Math.max(1, Math.round(computedMax / 500));
    return { maxVolume: computedMax, step: computedStep };
  }, [currentVolume, k.growthTargets, k.target]);

  const [simVolume, setSimVolume] = useState(currentVolume);

  useEffect(() => {
    setSimVolume(currentVolume);
  }, [dealer.k.code, currentVolume]);

  const baseCalc = useMemo(
    () => simCalc(dealer, currentVolume, meta),
    [dealer, currentVolume, meta],
  );
  const maxCalc = useMemo(() => simCalc(dealer, maxVolume, meta), [dealer, maxVolume, meta]);
  const liveCalc = useMemo(() => simCalc(dealer, simVolume, meta), [dealer, simVolume, meta]);
  const next = useMemo(() => nextGrowth(k, liveCalc.v), [k, liveCalc.v]);

  const barPct = maxCalc.total > 0 ? Math.min(100, (liveCalc.total / maxCalc.total) * 100) : 0;
  const deltaPayout = liveCalc.total - baseCalc.total;

  return (
    <div className="space-y-8">
      <SectionHeading
        title="Growth simulator"
        subtitle="Adjust simulated November sales to see quantity discount and growth payout update in real time"
        action={
          <button
            type="button"
            onClick={() => setSimVolume(currentVolume)}
            disabled={simVolume === currentVolume}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-[#0066A1] dark:hover:border-[#38A3E5] disabled:opacity-45 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        }
      />

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 sm:p-7 space-y-6">
        {/* Slider Header & Direct Controls */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Simulated sales volume
            </div>
            <div className="mt-1 flex items-baseline gap-3">
              <span className="font-mono text-3xl sm:text-4xl font-semibold tracking-tight text-[#0B1526] dark:text-[#F3F6FA] tabular-nums">
                {fmtNum(liveCalc.v)} MT
              </span>
              {liveCalc.v > currentVolume && (
                <span className="font-mono text-xs font-medium text-emerald-700 dark:text-emerald-400 tabular-nums">
                  +{fmtNum(liveCalc.v - currentVolume)} MT vs MTD
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {next
                ? `${fmtNum(next.gap)} MT to reach T${next.i + 1} (${fmtNum(next.target)} MT)`
                : 'Highest visible growth tier reached'}
            </p>
          </div>

          {/* Quick increment buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            {[50, 100, 250].map((inc) => (
              <button
                key={inc}
                type="button"
                onClick={() => setSimVolume((prev) => Math.min(maxVolume, prev + inc))}
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs font-mono font-medium text-slate-700 dark:text-slate-200 hover:border-[#0066A1] dark:hover:border-[#38A3E5] transition-colors cursor-pointer whitespace-nowrap"
              >
                +{inc} MT
              </button>
            ))}
          </div>
        </div>

        {/* Range Input */}
        <div className="space-y-2">
          <input
            type="range"
            aria-label="Simulated sales volume in metric tonnes"
            min={currentVolume}
            max={maxVolume}
            step={step}
            value={simVolume}
            onChange={(e) => setSimVolume(Number(e.target.value))}
            className="w-full adani-slider bg-slate-200 dark:bg-slate-800"
          />
          <div className="flex items-center justify-between font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span>Current MTD: {fmtNum(currentVolume)} MT</span>
            <span>Max simulated: {fmtNum(maxVolume)} MT</span>
          </div>
        </div>

        {/* Live 6-Metric Projection Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
          <MetricTile
            label="QD Rate"
            value={`${fmtNum(liveCalc.qr)} ₹/bag`}
            tone="positive"
          />
          <MetricTile
            label="Growth Tier"
            value={
              growthTierName(liveCalc.tier) +
              (liveCalc.gr ? ` · ${fmtNum(liveCalc.gr)} ₹/bag` : '')
            }
            tone="warning"
          />
          <MetricTile
            label="Quantity Payout"
            value={fmtMoney(liveCalc.quantity)}
            tone="positive"
          />
          <MetricTile
            label="Growth Payout"
            value={fmtMoney(liveCalc.growth)}
            tone="warning"
          />
          <MetricTile
            label="Combined Projection"
            value={fmtMoney(liveCalc.total)}
            tone="brand"
          />
          <MetricTile
            label="Increase vs Current"
            value={fmtMoney(deltaPayout)}
            tone={deltaPayout > 0 ? 'positive' : 'default'}
          />
        </div>

        {/* Combined Payout Progress Bar */}
        <div className="space-y-2 pt-2">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Projected payout progression</span>
            <span className="font-mono tabular-nums">{fmtNum(barPct, 0)}% of simulator range</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full adani-spectrum-line transition-all duration-150"
              style={{ width: `${barPct}%` }}
            />
          </div>
        </div>

        {/* Interactive Growth Tier Milestones */}
        <div className="pt-2">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-3">
            Growth tier thresholds (select a tier to simulate its volume)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(k.growthTargets || [null, null, null]).map((target, idx) => {
              const hasTarget = isNum(target);
              const reached = hasTarget && liveCalc.v >= target;
              const clickable = hasTarget && target >= currentVolume && target <= maxVolume;

              return (
                <button
                  key={`sim-tier-${idx}`}
                  type="button"
                  disabled={!clickable}
                  onClick={() => {
                    if (clickable && isNum(target)) setSimVolume(target);
                  }}
                  className={`text-left rounded-xl border p-4 transition-colors ${
                    reached
                      ? 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50/70 dark:bg-emerald-950/30'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40'
                  } ${clickable ? 'cursor-pointer hover:border-[#0066A1] dark:hover:border-[#38A3E5]' : 'cursor-default'}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-sm font-semibold text-[#0B1526] dark:text-[#F3F6FA]">
                      T{idx + 1}
                    </span>
                    <span
                      className={`text-xs font-medium ${
                        !hasTarget
                          ? 'text-slate-400 dark:text-slate-500'
                          : reached
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {!hasTarget ? 'No target' : reached ? 'Reached' : 'Pending'}
                    </span>
                  </div>
                  <div className="mt-1 font-mono text-lg font-semibold text-[#0B1526] dark:text-[#F3F6FA] tabular-nums">
                    {fmtNum(target)} MT
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
