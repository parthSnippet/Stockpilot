import React, { useMemo } from 'react';
import { ArrowRight, Download, FilePlus2, Home, PackagePlus } from 'lucide-react';
import { useStockPilot } from '../../context/StockPilotContext';
import type { ProductCategory } from '../../types/stockpilot';
import { formatMoney, getStockStatus } from '../../utils/format';
import { StatusLabel } from '../StatusLabel';

export const DashboardPage: React.FC = () => {
  const {
    products,
    visibleInvoices,
    invoices,
    permissions,
    role,
    setActivePage,
    openInvoiceModal,
    openAdjustModal,
    openInvoiceDetail,
    exportCSV,
  } = useStockPilot();

  const totalUnits = products.reduce((sum, p) => sum + p.qty, 0);
  const lowOrOutProducts = products.filter((p) => getStockStatus(p) !== 'in');
  const stockValuation = products.reduce((sum, p) => sum + p.qty * p.cost, 0);
  const salesRevenue = visibleInvoices.reduce((sum, inv) => sum + inv.total, 0);

  // Build crisp SVG line chart points from invoices sorted chronologically
  const revenueSeries = useMemo(() => {
    const byDate: Record<string, number> = {};
    [...invoices]
      .sort((a, b) => a.date.localeCompare(b.date))
      .forEach((inv) => {
        byDate[inv.date] = (byDate[inv.date] || 0) + inv.total;
      });
    const entries = Object.entries(byDate);
    if (entries.length === 0) {
      return [
        { label: 'No data', value: 0 },
        { label: 'Today', value: 0 },
      ];
    }
    if (entries.length === 1) {
      return [
        { label: 'Prior', value: 0 },
        { label: entries[0][0].slice(5), value: entries[0][1] },
      ];
    }
    return entries.map(([date, value]) => ({
      label: date.slice(5),
      value,
    }));
  }, [invoices]);

  // Build Category Stock Valuation bar chart data
  const categoryBars = useMemo(() => {
    const cats: ProductCategory[] = [
      'Electronics',
      'Office supplies',
      'Packaging',
      'Hardware',
    ];
    return cats.map((cat) => {
      const val = products
        .filter((p) => p.category === cat)
        .reduce((sum, p) => sum + p.qty * p.price, 0);
      return {
        label: cat === 'Office supplies' ? 'Office' : cat,
        value: val,
      };
    });
  }, [products]);

  const maxRev = Math.max(1000, ...revenueSeries.map((d) => d.value));
  const maxBar = Math.max(1000, ...categoryBars.map((d) => d.value));

  const chartW = 520;
  const chartH = 190;
  const padL = 56;
  const padR = 18;
  const padT = 16;
  const padB = 28;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const linePoints = revenueSeries.map((pt, idx) => {
    const x =
      revenueSeries.length === 1
        ? padL + plotW / 2
        : padL + (idx / (revenueSeries.length - 1)) * plotW;
    const y = padT + plotH - (pt.value / maxRev) * plotH;
    return { ...pt, x, y };
  });

  const polylinePath = linePoints.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <div className="space-y-5">
      {/* Breadcrumb + Header */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <Home className="w-3.5 h-3.5" />
          <span>Workspace</span>
          <span aria-hidden="true">&gt;</span>
          <span className="text-slate-900 font-semibold">Dashboard</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Operations &amp; Billing Dashboard
          </h1>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={exportCSV}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-slate-200 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-50 whitespace-nowrap"
            >
              <Download className="w-4 h-4 text-slate-500" />
              <span>Export CSV</span>
            </button>

            {permissions.canCreateInvoice ? (
              <button
                type="button"
                onClick={openInvoiceModal}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8] whitespace-nowrap"
              >
                <FilePlus2 className="w-4 h-4" />
                <span>Create Invoice</span>
              </button>
            ) : permissions.canReceiveStock ? (
              <button
                type="button"
                onClick={() => openAdjustModal('in')}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8] whitespace-nowrap"
              >
                <PackagePlus className="w-4 h-4" />
                <span>Receive Stock</span>
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {/* Sleek 4-Column KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <div className="bg-white border border-slate-200 rounded-xl px-4 py-3.5">
          <p className="text-[13px] font-medium text-slate-500">
            {role === 'sales' ? 'Your Sales Revenue' : 'Posted Sales Revenue'}
          </p>
          <p className="text-2xl font-bold text-[#2563EB] mt-1 font-mono tabular-nums">
            {formatMoney(salesRevenue)}
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {visibleInvoices.length} completed invoices
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl px-4 py-3.5">
          <p className="text-[13px] font-medium text-slate-500">Sellable Units</p>
          <p className="text-2xl font-bold text-[#15803D] mt-1 tabular-nums">
            {totalUnits.toLocaleString('en-IN')} Units
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            Across {products.length} active SKUs
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl px-4 py-3.5">
          <p className="text-[13px] font-medium text-slate-500">Inventory Valuation</p>
          <p className="text-2xl font-bold text-[#B45309] mt-1 font-mono tabular-nums">
            {formatMoney(stockValuation)}
          </p>
          <p className="text-xs text-slate-500 mt-1">Stock cost value on hand</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl px-4 py-3.5">
          <p className="text-[13px] font-medium text-slate-500">Low-Stock Alerts</p>
          <p
            className={`text-2xl font-bold mt-1 tabular-nums ${
              lowOrOutProducts.length > 0 ? 'text-[#B45309]' : 'text-[#15803D]'
            }`}
          >
            {lowOrOutProducts.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">At or below reorder point</p>
        </div>
      </div>

      {/* Charts Row (Matches Clean Reference Visuals) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <section className="xl:col-span-7 bg-white border border-slate-200 rounded-xl p-4">
          <div className="mb-3">
            <h2 className="text-sm font-bold text-slate-900">Sales Invoice Trend (INR)</h2>
            <p className="text-xs text-slate-500">Daily invoice totals stored locally</p>
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              className="w-full h-48 min-w-[360px]"
              role="img"
              aria-label="Sales invoice trend chart"
            >
              {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = padT + plotH - ratio * plotH;
                const val = Math.round((maxRev * ratio) / 1000);
                return (
                  <g key={ratio}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={chartW - padR}
                      y2={y}
                      stroke="#E2E8F0"
                      strokeDasharray="3 3"
                    />
                    <text
                      x={padL - 8}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-slate-400 text-[10px] font-mono"
                    >
                      ₹{val}k
                    </text>
                  </g>
                );
              })}

              <polyline
                fill="none"
                stroke="#2563EB"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={polylinePath}
              />

              {linePoints.map((pt, i) => (
                <g key={i}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="4"
                    fill="#FFFFFF"
                    stroke="#2563EB"
                    strokeWidth="2.5"
                  />
                  <text
                    x={pt.x}
                    y={chartH - 6}
                    textAnchor="middle"
                    className="fill-slate-500 text-[10px] font-mono"
                  >
                    {pt.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </section>

        <section className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-4">
          <div className="mb-3">
            <h2 className="text-sm font-bold text-slate-900">Category Sales Value (INR)</h2>
            <p className="text-xs text-slate-500">Potential retail value by category</p>
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox="0 0 380 190"
              className="w-full h-48 min-w-[280px]"
              role="img"
              aria-label="Category sales value bar chart"
            >
              {[0, 0.5, 1].map((ratio) => {
                const y = 16 + 140 - ratio * 140;
                const val = Math.round((maxBar * ratio) / 1000);
                return (
                  <g key={ratio}>
                    <line
                      x1={48}
                      y1={y}
                      x2={365}
                      y2={y}
                      stroke="#E2E8F0"
                      strokeDasharray="3 3"
                    />
                    <text
                      x={42}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-slate-400 text-[10px] font-mono"
                    >
                      ₹{val}k
                    </text>
                  </g>
                );
              })}

              {categoryBars.map((bar, idx) => {
                const slotW = (365 - 58) / categoryBars.length;
                const barW = Math.min(44, slotW - 18);
                const x = 58 + idx * slotW + (slotW - barW) / 2;
                const barH = Math.max(4, (bar.value / maxBar) * 140);
                const y = 16 + (140 - barH);
                return (
                  <g key={bar.label}>
                    <rect
                      x={x}
                      y={y}
                      width={barW}
                      height={barH}
                      rx="5"
                      fill="#2563EB"
                    />
                    <text
                      x={x + barW / 2}
                      y={176}
                      textAnchor="middle"
                      className="fill-slate-600 text-[11px] font-medium"
                    >
                      {bar.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </section>
      </div>

      {/* Tables Row: Recent Invoices + Stock Alerts */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        <section className="xl:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Recent Invoices</h2>
              <p className="text-xs text-slate-500">Click any row to view or print</p>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('invoices')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline whitespace-nowrap"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-2.5 px-4">Invoice</th>
                  <th className="py-2.5 px-4">Customer</th>
                  <th className="py-2.5 px-4">Date</th>
                  <th className="py-2.5 px-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleInvoices.length > 0 ? (
                  visibleInvoices.slice(0, 5).map((inv) => (
                    <tr
                      key={inv.no}
                      onClick={() => openInvoiceDetail(inv)}
                      className="hover:bg-blue-50/50 cursor-pointer"
                    >
                      <td className="py-2.5 px-4 font-mono text-xs font-bold text-[#2563EB]">
                        {inv.no}
                      </td>
                      <td className="py-2.5 px-4 text-sm font-medium text-slate-900">
                        {inv.customer}
                      </td>
                      <td className="py-2.5 px-4 text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {inv.date}
                      </td>
                      <td className="py-2.5 px-4 text-sm font-semibold text-slate-900 text-right font-mono tabular-nums whitespace-nowrap">
                        {formatMoney(inv.total)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-8 px-4 text-center text-sm text-slate-500">
                      No invoices recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="xl:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Stock Alerts</h2>
              <p className="text-xs text-slate-500">Products needing replenishment</p>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('inventory')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline whitespace-nowrap"
            >
              <span>All Stock</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {lowOrOutProducts.length > 0 ? (
              lowOrOutProducts.map((product) => {
                const status = getStockStatus(product);
                return (
                  <div
                    key={product.sku}
                    className="px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {product.name}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-0.5 text-xs text-slate-600">
                        <StatusLabel status={status} />
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <span className="tabular-nums">
                          {product.qty} {product.unit} left (min {product.reorder})
                        </span>
                      </div>
                    </div>

                    {permissions.canReceiveStock && (
                      <button
                        type="button"
                        onClick={() => openAdjustModal('in', product.sku)}
                        className="h-8 px-3 rounded-lg border border-slate-200 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-100 whitespace-nowrap shrink-0"
                      >
                        Restock
                      </button>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="py-8 px-4 text-center text-sm text-slate-500">
                All products are well stocked.
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
