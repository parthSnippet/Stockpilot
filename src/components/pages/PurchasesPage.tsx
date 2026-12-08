import React from 'react';
import { Home, Info, PackagePlus } from 'lucide-react';
import { useStockPilot } from '../../context/StockPilotContext';

export const PurchasesPage: React.FC = () => {
  const { ledger, permissions, openAdjustModal } = useStockPilot();
  const inboundEntries = ledger.filter((entry) => entry.type === 'in');

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <Home className="w-3.5 h-3.5" />
          <span>Workspace</span>
          <span aria-hidden="true">&gt;</span>
          <span className="text-slate-900 font-semibold">Receive Stock</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Purchases &amp; Goods Received
            </h1>
            <p className="text-sm text-slate-600">
              Record supplier deliveries to increase available inventory.
            </p>
          </div>

          {permissions.canReceiveStock && (
            <button
              type="button"
              onClick={() => openAdjustModal('in')}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8] whitespace-nowrap"
            >
              <PackagePlus className="w-4 h-4" />
              <span>Receive Stock</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-slate-900 text-sm">
        <Info className="w-4 h-4 text-amber-700 shrink-0" />
        <span>
          Receiving stock adds units immediately and records an inward entry in the Stock Ledger.
        </span>
      </div>

      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200">
          <h2 className="text-sm font-bold text-slate-900">Recent Inbound Receipts</h2>
          <p className="text-xs text-slate-500">Supplier deliveries and opening stock entries</p>
        </div>

        <div className="divide-y divide-slate-100">
          {inboundEntries.length > 0 ? (
            inboundEntries.map((entry) => (
              <div
                key={entry.id}
                className="px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {entry.name}{' '}
                    <span className="font-mono text-xs text-slate-500">({entry.sku})</span>
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {entry.note} · {entry.time} · {entry.user}
                  </p>
                </div>
                <div className="font-mono text-sm font-bold text-emerald-700 tabular-nums whitespace-nowrap">
                  +{entry.qty} units
                </div>
              </div>
            ))
          ) : (
            <div className="py-10 px-4 text-center text-sm text-slate-500">
              No supplier deliveries recorded yet.
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
