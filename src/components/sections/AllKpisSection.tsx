import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import type { DealerRecord } from '../../types/dealer';
import { fmtNum } from '../../utils/calculations';
import { SectionHeading } from '../PortalPrimitives';

interface AllKpisSectionProps {
  dealer: DealerRecord;
}

interface KpiRow {
  idx: string;
  section: string;
  label: string;
  value: string | number | null;
}

export function AllKpisSection({ dealer }: AllKpisSectionProps) {
  const [search, setSearch] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string>('All');

  const { allRows, groups } = useMemo(() => {
    const rows: KpiRow[] = [];
    const groupSet = new Set<string>();

    dealer.raw.forEach(([section, label, value], i) => {
      groupSet.add(section);
      rows.push({
        idx: String(i + 1),
        section,
        label,
        value,
      });
    });

    if (dealer.ms.length > 0) {
      const msGroup = 'Miles & Smiles Detail';
      groupSet.add(msGroup);
      dealer.ms.forEach(([label, value], i) => {
        rows.push({
          idx: `M${i + 1}`,
          section: msGroup,
          label,
          value,
        });
      });
    }

    return {
      allRows: rows,
      groups: ['All', ...Array.from(groupSet)],
    };
  }, [dealer]);

  const filteredGrouped = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = allRows.filter((row) => {
      if (selectedGroup !== 'All' && row.section !== selectedGroup) return false;
      if (!q) return true;
      return (
        row.label.toLowerCase().includes(q) ||
        row.section.toLowerCase().includes(q) ||
        String(row.value ?? '').toLowerCase().includes(q)
      );
    });

    const grouped: Array<{ section: string; items: KpiRow[] }> = [];
    let current: { section: string; items: KpiRow[] } | null = null;
    for (const row of filtered) {
      if (!current || current.section !== row.section) {
        current = { section: row.section, items: [] };
        grouped.push(current);
      }
      current.items.push(row);
    }
    return { grouped, totalCount: filtered.length };
  }, [allRows, search, selectedGroup]);

  return (
    <div className="space-y-6">
      <SectionHeading
        title="All KPIs"
        subtitle={`Complete logged-in dealer record from MIS and Miles & Smiles (${filteredGrouped.totalCount} of ${allRows.length} fields)`}
      />

      {/* Search & Interactive Section Filters */}
      <div className="space-y-3">
        <div className="relative max-w-md">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter KPIs by name, group, or value..."
            aria-label="Filter KPIs"
            className="w-full h-10 pl-10 pr-9 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] text-sm text-[#0B1526] dark:text-[#F3F6FA] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0066A1] dark:focus:border-[#38A3E5]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {groups.map((group) => {
            const active = selectedGroup === group;
            return (
              <button
                key={group}
                type="button"
                onClick={() => setSelectedGroup(group)}
                className={`h-9 px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#0066A1] dark:bg-[#0B7EC2] text-white'
                    : 'bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                {group}
              </button>
            );
          })}
        </div>
      </div>

      {/* High-density tabular KPI ledger */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
        {filteredGrouped.grouped.length === 0 ? (
          <div className="py-12 px-6 text-center space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              No KPI records match your current search or section filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedGroup('All');
              }}
              className="h-9 px-4 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-[#0066A1] dark:text-[#38A3E5] hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-3 pl-5 pr-3 w-16">#</th>
                  <th className="py-3 px-4">KPI</th>
                  <th className="py-3 pl-4 pr-5 text-right">Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 text-sm">
                {filteredGrouped.grouped.map((group) => (
                  <GroupRows key={group.section} section={group.section} items={group.items} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function GroupRows({ section, items }: { section: string; items: KpiRow[] }) {
  return (
    <>
      <tr className="bg-slate-50/90 dark:bg-slate-900/80">
        <th
          colSpan={3}
          className="py-2.5 px-5 font-display text-xs font-semibold text-[#0066A1] dark:text-[#38A3E5] tracking-tight"
        >
          {section}
        </th>
      </tr>
      {items.map((row) => (
        <tr
          key={`${row.section}-${row.idx}`}
          className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
        >
          <td className="py-2.5 pl-5 pr-3 font-mono text-xs text-slate-400 dark:text-slate-500 tabular-nums">
            {row.idx}
          </td>
          <td className="py-2.5 px-4 text-slate-700 dark:text-slate-200">{row.label}</td>
          <td className="py-2.5 pl-4 pr-5 text-right font-mono text-xs sm:text-sm font-medium text-[#0B1526] dark:text-[#F3F6FA] tabular-nums">
            {fmtNum(row.value)}
          </td>
        </tr>
      ))}
    </>
  );
}
