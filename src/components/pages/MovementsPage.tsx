import React, { useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, SlidersHorizontal } from 'lucide-react';
import { useStockPilot } from '../../context/StockPilotContext';
import type { LedgerMovementType } from '../../types/stockpilot';
import { Breadcrumb } from '../Breadcrumb';

type LedgerFilter = 'all' | LedgerMovementType;

export const MovementsPage: React.FC = () => {
  const { ledger, permissions, openAdjustModal } = useStockPilot();
  const [filter, setFilter] = useState<LedgerFilter>('all');

  const filteredLedger = useMemo(() => {
    if (filter === 'all') return ledger;
    return ledger.filter((entry) => entry.type === filter);
  }, [ledger, filter]);

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Breadcrumb
          items={
            filter === 'all'
              ? [{ label: 'Stock Ledger' }]
              : [
                  { label: 'Stock Ledger', onClick: () => setFilter('all') },
                  {
                    label:
                      filter === 'in'
                        ? 'Stock Received'
                        : filter === 'sale'
                        ? 'Sales'
                        : 'Adjustments',
                  },
                ]
          }
        />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Stock Movement Ledger
            </h1>
            <p className="text-sm text-slate-600">
              Trace every stock receipt, customer sale, and manual count adjustment.
            </p>
          </div>

          {permissions.canAdjustStock && (
            <button
              type="button"
              onClick={() => openAdjustModal('in')}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8] whitespace-nowrap"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Adjust Stock</span>
            </button>
          )}
        </div>
      </div>

      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-3.5 border-b border-slate-200">
          <div className="inline-flex flex-wrap p-0.5 bg-slate-100 rounded-lg border border-slate-200">
            {(
              [
                { id: 'all', label: 'All Movements' },
                { id: 'in', label: 'Stock Received' },
                { id: 'sale', label: 'Sales' },
                { id: 'adjust', label: 'Adjustments' },
              ] as Array<{ id: LedgerFilter; label: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1 rounded-md text-xs font-semibold whitespace-nowrap ${
                  filter === tab.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-2.5 px-4">Date &amp; Time</th>
                <th className="py-2.5 px-4">Product &amp; SKU</th>
                <th className="py-2.5 px-4">Movement</th>
                <th className="py-2.5 px-4 text-right">Qty</th>
                <th className="py-2.5 px-4">Reference / Note</th>
                <th className="py-2.5 px-4">User</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLedger.length > 0 ? (
                filteredLedger.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-50/80">
                    <td className="py-3 px-4 text-xs text-slate-600 tabular-nums whitespace-nowrap">
                      {entry.time}
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-sm font-semibold text-slate-900">{entry.name}</div>
                      <div className="text-xs font-mono text-slate-500">{entry.sku}</div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {entry.type === 'in' ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                          <ArrowDownLeft className="w-3.5 h-3.5" />
                          <span>Stock In</span>
                        </span>
                      ) : entry.type === 'sale' ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#2563EB]">
                          <ArrowUpRight className="w-3.5 h-3.5" />
                          <span>Sale / Out</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700">
                          <SlidersHorizontal className="w-3.5 h-3.5" />
                          <span>Adjustment</span>
                        </span>
                      )}
                    </td>
                    <td
                      className={`py-3 px-4 text-sm font-bold text-right font-mono tabular-nums whitespace-nowrap ${
                        entry.delta >= 0 ? 'text-emerald-700' : 'text-slate-900'
                      }`}
                    >
                      {entry.delta >= 0 ? `+${entry.delta}` : `−${Math.abs(entry.delta)}`}
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-700">{entry.note}</td>
                    <td className="py-3 px-4 text-xs font-medium text-slate-600 whitespace-nowrap">
                      {entry.user}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-10 px-4 text-center text-sm text-slate-500">
                    No stock movements recorded for this filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
