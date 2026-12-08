import React, { useMemo, useState } from 'react';
import { Download, Pencil, Plus, Search, SlidersHorizontal } from 'lucide-react';
import { useStockPilot } from '../../context/StockPilotContext';
import type { StockStatus } from '../../types/stockpilot';
import { formatMoney, getStockStatus } from '../../utils/format';
import { Breadcrumb } from '../Breadcrumb';
import { StatusLabel } from '../StatusLabel';

type StatusFilter = 'all' | StockStatus;

export const InventoryPage: React.FC = () => {
  const {
    products,
    permissions,
    openAddProductModal,
    openEditProductModal,
    openAdjustModal,
    exportCSV,
  } = useStockPilot();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchesSearch =
        !query || `${p.name} ${p.sku} ${p.barcode}`.toLowerCase().includes(query);
      const matchesStatus = statusFilter === 'all' || getStockStatus(p) === statusFilter;
      const matchesCategory = categoryFilter === 'all' || p.category === categoryFilter;
      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [products, search, statusFilter, categoryFilter]);

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Breadcrumb
          items={
            statusFilter === 'all'
              ? [{ label: 'Products & Stock' }]
              : [
                  {
                    label: 'Products & Stock',
                    onClick: () => setStatusFilter('all'),
                  },
                  {
                    label:
                      statusFilter === 'in'
                        ? 'In Stock'
                        : statusFilter === 'low'
                        ? 'Low Stock'
                        : 'Out of Stock',
                  },
                ]
          }
        />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Products &amp; Stock
            </h1>
            <p className="text-sm text-slate-600">
              {permissions.canManageProducts
                ? 'Manage product prices, SKU codes, and available stock.'
                : 'View product prices and available stock before creating an invoice.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={exportCSV}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-slate-200 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-50 whitespace-nowrap"
            >
              <Download className="w-4 h-4 text-slate-500" />
              <span>Export CSV</span>
            </button>

            {permissions.canManageProducts && (
              <button
                type="button"
                onClick={openAddProductModal}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8] whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Add Product</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-3.5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search product name, SKU, or barcode..."
              aria-label="Search products"
              className="w-full pl-9 pr-3 h-9 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-400"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex p-0.5 bg-slate-100 rounded-lg border border-slate-200">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'in', label: 'In Stock' },
                  { id: 'low', label: 'Low' },
                  { id: 'out', label: 'Out' },
                ] as Array<{ id: StatusFilter; label: string }>
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStatusFilter(item.id)}
                  className={`px-3 py-1 rounded-md text-xs font-semibold whitespace-nowrap ${
                    statusFilter === item.id
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-800 cursor-pointer"
            >
              <option value="all">All Categories</option>
              <option value="Electronics">Electronics</option>
              <option value="Office supplies">Office supplies</option>
              <option value="Packaging">Packaging</option>
              <option value="Hardware">Hardware</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-2.5 px-4">Product &amp; SKU</th>
                <th className="py-2.5 px-4">Category</th>
                <th className="py-2.5 px-4 text-right">Sell Price</th>
                <th className="py-2.5 px-4 text-right">Available</th>
                <th className="py-2.5 px-4 text-right">Reorder At</th>
                <th className="py-2.5 px-4">Status</th>
                {permissions.canManageProducts && (
                  <th className="py-2.5 px-4 text-right">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.length > 0 ? (
                filteredProducts.map((product) => {
                  const status = getStockStatus(product);
                  return (
                    <tr key={product.sku} className="hover:bg-slate-50/80">
                      <td className="py-3 px-4">
                        <div className="text-sm font-semibold text-slate-900">
                          {product.name}
                        </div>
                        <div className="text-xs text-slate-500 font-mono">
                          {product.sku}
                          {product.barcode ? ` · ${product.barcode}` : ''}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm text-slate-700 whitespace-nowrap">
                        {product.category}
                      </td>
                      <td className="py-3 px-4 text-sm font-semibold text-slate-900 text-right font-mono tabular-nums whitespace-nowrap">
                        {formatMoney(product.price)}
                      </td>
                      <td className="py-3 px-4 text-sm font-bold text-slate-900 text-right tabular-nums whitespace-nowrap">
                        {product.qty} {product.unit}
                      </td>
                      <td className="py-3 px-4 text-xs font-medium text-slate-600 text-right tabular-nums whitespace-nowrap">
                        {product.reorder} {product.unit}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <StatusLabel status={status} />
                      </td>
                      {permissions.canManageProducts && (
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditProductModal(product)}
                              className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-100"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openAdjustModal('in', product.sku)}
                              className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-blue-200 bg-blue-50 text-[#1D4ED8] text-xs font-semibold hover:bg-blue-100"
                            >
                              <SlidersHorizontal className="w-3.5 h-3.5" />
                              <span>Adjust</span>
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={permissions.canManageProducts ? 7 : 6}
                    className="py-10 px-4 text-center text-sm text-slate-500"
                  >
                    No products match your search or filter.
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
