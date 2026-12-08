import React, { useEffect, useMemo, useState } from 'react';
import { Boxes, FileSpreadsheet, Search, X } from 'lucide-react';
import { useStockPilot } from '../../context/StockPilotContext';
import { formatMoney } from '../../utils/format';

export const QuickSearchModal: React.FC = () => {
  const {
    modals,
    closeQuickSearch,
    openQuickSearch,
    products,
    visibleInvoices,
    setActivePage,
    openInvoiceDetail,
  } = useStockPilot();

  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openQuickSearch();
      } else if (e.key === 'Escape' && modals.quickSearchOpen) {
        closeQuickSearch();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modals.quickSearchOpen, openQuickSearch, closeQuickSearch]);

  useEffect(() => {
    if (modals.quickSearchOpen) setQuery('');
  }, [modals.quickSearchOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matchedProducts = products
      .filter((p) => !q || `${p.name} ${p.sku}`.toLowerCase().includes(q))
      .slice(0, 5);
    const matchedInvoices = visibleInvoices
      .filter((inv) => !q || `${inv.no} ${inv.customer}`.toLowerCase().includes(q))
      .slice(0, 4);
    return { matchedProducts, matchedInvoices };
  }, [query, products, visibleInvoices]);

  if (!modals.quickSearchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/45 flex items-start justify-center pt-20 p-4 no-print"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products, SKUs, or invoices..."
            className="flex-1 text-sm text-slate-900 placeholder:text-slate-400 outline-none"
          />
          <button
            type="button"
            onClick={closeQuickSearch}
            aria-label="Close quick search"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
          <div className="p-3">
            <p className="px-2 pb-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider">
              Products
            </p>
            {results.matchedProducts.length > 0 ? (
              results.matchedProducts.map((p) => (
                <button
                  key={p.sku}
                  type="button"
                  onClick={() => {
                    setActivePage('inventory');
                    closeQuickSearch();
                  }}
                  className="w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-lg hover:bg-slate-100 text-left"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Boxes className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="text-sm font-semibold text-slate-900 truncate">
                      {p.name}
                    </span>
                    <span className="text-xs font-mono text-slate-500">{p.sku}</span>
                  </span>
                  <span className="text-xs font-bold text-slate-700 tabular-nums shrink-0">
                    {p.qty} {p.unit} · {formatMoney(p.price)}
                  </span>
                </button>
              ))
            ) : (
              <p className="px-2.5 py-2 text-sm text-slate-500">No matching products</p>
            )}
          </div>

          <div className="p-3">
            <p className="px-2 pb-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider">
              Sales Invoices
            </p>
            {results.matchedInvoices.length > 0 ? (
              results.matchedInvoices.map((inv) => (
                <button
                  key={inv.no}
                  type="button"
                  onClick={() => {
                    openInvoiceDetail(inv);
                    closeQuickSearch();
                  }}
                  className="w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-lg hover:bg-slate-100 text-left"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <FileSpreadsheet className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="text-sm font-mono font-bold text-[#2563EB]">
                      {inv.no}
                    </span>
                    <span className="text-sm text-slate-800 truncate">{inv.customer}</span>
                  </span>
                  <span className="text-xs font-mono font-bold text-slate-900 tabular-nums shrink-0">
                    {formatMoney(inv.total)}
                  </span>
                </button>
              ))
            ) : (
              <p className="px-2.5 py-2 text-sm text-slate-500">No matching invoices</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
