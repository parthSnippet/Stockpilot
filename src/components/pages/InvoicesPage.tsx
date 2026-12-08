import React, { useMemo, useState } from 'react';
import { CheckCircle2, Eye, FilePlus2, Home, Info, Search } from 'lucide-react';
import { useStockPilot } from '../../context/StockPilotContext';
import { formatMoney } from '../../utils/format';

export const InvoicesPage: React.FC = () => {
  const { visibleInvoices, permissions, role, openInvoiceModal, openInvoiceDetail } =
    useStockPilot();
  const [search, setSearch] = useState('');

  const filteredInvoices = useMemo(() => {
    const query = search.trim().toLowerCase();
    return visibleInvoices.filter(
      (inv) =>
        !query || `${inv.no} ${inv.customer} ${inv.phone}`.toLowerCase().includes(query)
    );
  }, [visibleInvoices, search]);

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <Home className="w-3.5 h-3.5" />
          <span>Workspace</span>
          <span aria-hidden="true">&gt;</span>
          <span className="text-slate-900 font-semibold">Sales Invoices</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Sales Invoices
            </h1>
            <p className="text-sm text-slate-600">
              Create customer bills and view or print completed sales receipts.
            </p>
          </div>

          {permissions.canCreateInvoice && (
            <button
              type="button"
              onClick={openInvoiceModal}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8] whitespace-nowrap"
            >
              <FilePlus2 className="w-4 h-4" />
              <span>Create Invoice</span>
            </button>
          )}
        </div>
      </div>

      {role === 'sales' && (
        <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-blue-50 border border-blue-200 text-slate-900 text-sm">
          <Info className="w-4 h-4 text-[#2563EB] shrink-0" />
          <span>
            Sales Person View: Showing invoices created by you.
          </span>
        </div>
      )}

      {!permissions.canCreateInvoice && (
        <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-slate-900 text-sm">
          <Info className="w-4 h-4 text-amber-700 shrink-0" />
          <span>
            Invoice creation is currently disabled for Store Keeper by the Owner.
          </span>
        </div>
      )}

      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-3.5 border-b border-slate-200">
          <div className="relative max-w-md">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search invoice no, customer, or phone..."
              aria-label="Search invoices"
              className="w-full pl-9 pr-3 h-9 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-400"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-2.5 px-4">Invoice No.</th>
                <th className="py-2.5 px-4">Date</th>
                <th className="py-2.5 px-4">Customer</th>
                <th className="py-2.5 px-4">Created By</th>
                <th className="py-2.5 px-4 text-right">Items</th>
                <th className="py-2.5 px-4 text-right">Total</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInvoices.length > 0 ? (
                filteredInvoices.map((inv) => (
                  <tr key={inv.no} className="hover:bg-slate-50/80">
                    <td className="py-3 px-4 font-mono text-xs font-bold text-slate-900 whitespace-nowrap">
                      {inv.no}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 tabular-nums whitespace-nowrap">
                      {inv.date}
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-sm font-semibold text-slate-900">{inv.customer}</div>
                      {inv.phone && (
                        <div className="text-xs text-slate-500 tabular-nums">{inv.phone}</div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-700 whitespace-nowrap">
                      {inv.by}
                    </td>
                    <td className="py-3 px-4 text-sm font-semibold text-slate-900 text-right tabular-nums">
                      {inv.lines.length}
                    </td>
                    <td className="py-3 px-4 text-sm font-bold text-slate-900 text-right font-mono tabular-nums whitespace-nowrap">
                      {formatMoney(inv.total)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Posted</span>
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openInvoiceDetail(inv)}
                        className="inline-flex items-center gap-1 h-8 px-3 rounded-lg border border-slate-200 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-100"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="py-10 px-4 text-center text-sm text-slate-500">
                    No sales invoices found.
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
