import React, { useMemo } from 'react';
import { Download, Home } from 'lucide-react';
import { useStockPilot } from '../../context/StockPilotContext';
import type { ProductCategory } from '../../types/stockpilot';
import { formatMoney } from '../../utils/format';

export const ReportsPage: React.FC = () => {
  const { products, invoices, exportCSV } = useStockPilot();

  const totals = useMemo(() => {
    const costValue = products.reduce((sum, p) => sum + p.qty * p.cost, 0);
    const salesValue = products.reduce((sum, p) => sum + p.qty * p.price, 0);
    const outOfStock = products.filter((p) => p.qty === 0).length;
    const totalSales = invoices.reduce((sum, inv) => sum + inv.total, 0);
    return { costValue, salesValue, outOfStock, totalSales };
  }, [products, invoices]);

  const categoryBreakdown = useMemo(() => {
    const categories: ProductCategory[] = [
      'Electronics',
      'Office supplies',
      'Packaging',
      'Hardware',
    ];
    return categories.map((category) => {
      const items = products.filter((p) => p.category === category);
      const units = items.reduce((s, p) => s + p.qty, 0);
      const costVal = items.reduce((s, p) => s + p.qty * p.cost, 0);
      const sellVal = items.reduce((s, p) => s + p.qty * p.price, 0);
      return {
        category,
        skuCount: items.length,
        units,
        costVal,
        sellVal,
      };
    });
  }, [products]);

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <Home className="w-3.5 h-3.5" />
          <span>Workspace</span>
          <span aria-hidden="true">&gt;</span>
          <span className="text-slate-900 font-semibold">Reports &amp; Analytics</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Reports &amp; Valuation
            </h1>
            <p className="text-sm text-slate-600">
              Inventory cost value, potential revenue, and sales summary.
            </p>
          </div>

          <button
            type="button"
            onClick={exportCSV}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-slate-200 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-50 whitespace-nowrap"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span>Export Inventory CSV</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <div className="bg-white border border-slate-200 rounded-xl px-4 py-3.5">
          <p className="text-[13px] font-medium text-slate-500">Stock Cost Value</p>
          <p className="text-2xl font-bold text-[#B45309] mt-1 font-mono tabular-nums">
            {formatMoney(totals.costValue)}
          </p>
          <p className="text-xs text-slate-500 mt-1">Available units × unit cost</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl px-4 py-3.5">
          <p className="text-[13px] font-medium text-slate-500">Potential Sales Value</p>
          <p className="text-2xl font-bold text-[#2563EB] mt-1 font-mono tabular-nums">
            {formatMoney(totals.salesValue)}
          </p>
          <p className="text-xs text-slate-500 mt-1">Available units × selling price</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl px-4 py-3.5">
          <p className="text-[13px] font-medium text-slate-500">Out of Stock SKUs</p>
          <p
            className={`text-2xl font-bold mt-1 tabular-nums ${
              totals.outOfStock > 0 ? 'text-rose-700' : 'text-[#15803D]'
            }`}
          >
            {totals.outOfStock}
          </p>
          <p className="text-xs text-slate-500 mt-1">Items needing immediate restock</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl px-4 py-3.5">
          <p className="text-[13px] font-medium text-slate-500">Total Sales Posted</p>
          <p className="text-2xl font-bold text-[#15803D] mt-1 font-mono tabular-nums">
            {formatMoney(totals.totalSales)}
          </p>
          <p className="text-xs text-slate-500 mt-1">From {invoices.length} invoices</p>
        </div>
      </div>

      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200">
          <h2 className="text-sm font-bold text-slate-900">Stock Value by Category</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-2.5 px-4">Category</th>
                <th className="py-2.5 px-4 text-right">Products (SKUs)</th>
                <th className="py-2.5 px-4 text-right">Total Units</th>
                <th className="py-2.5 px-4 text-right">Cost Value</th>
                <th className="py-2.5 px-4 text-right">Potential Sales Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {categoryBreakdown.map((row) => (
                <tr key={row.category} className="hover:bg-slate-50/80">
                  <td className="py-3 px-4 text-sm font-semibold text-slate-900">
                    {row.category}
                  </td>
                  <td className="py-3 px-4 text-sm text-slate-700 text-right tabular-nums">
                    {row.skuCount}
                  </td>
                  <td className="py-3 px-4 text-sm font-semibold text-slate-900 text-right tabular-nums">
                    {row.units.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-4 text-sm text-slate-700 text-right font-mono tabular-nums">
                    {formatMoney(row.costVal)}
                  </td>
                  <td className="py-3 px-4 text-sm font-bold text-slate-900 text-right font-mono tabular-nums">
                    {formatMoney(row.sellVal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
