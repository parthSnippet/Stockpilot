import React, { useEffect, useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { useStockPilot } from '../../context/StockPilotContext';
import type { ProductCategory, ProductUnit } from '../../types/stockpilot';

export const ProductModal: React.FC = () => {
  const { modals, closeProductModal, saveProduct } = useStockPilot();
  const isEdit = Boolean(modals.editingProduct);

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [barcode, setBarcode] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Electronics');
  const [unit, setUnit] = useState<ProductUnit>('pcs');
  const [qty, setQty] = useState('0');
  const [reorder, setReorder] = useState('5');
  const [cost, setCost] = useState('0');
  const [price, setPrice] = useState('0');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!modals.productOpen) return;
    setError('');
    if (modals.editingProduct) {
      const p = modals.editingProduct;
      setName(p.name);
      setSku(p.sku);
      setBarcode(p.barcode);
      setCategory(p.category);
      setUnit(p.unit);
      setQty(String(p.qty));
      setReorder(String(p.reorder));
      setCost(String(p.cost));
      setPrice(String(p.price));
    } else {
      setName('');
      setSku('');
      setBarcode('');
      setCategory('Electronics');
      setUnit('pcs');
      setQty('0');
      setReorder('5');
      setCost('0');
      setPrice('0');
    }
  }, [modals.productOpen, modals.editingProduct]);

  if (!modals.productOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = saveProduct(
      {
        name,
        sku,
        barcode,
        category,
        unit,
        qty: Math.max(0, Number(qty) || 0),
        reorder: Math.max(0, Number(reorder) || 0),
        cost: Math.max(0, Number(cost) || 0),
        price: Math.max(0, Number(price) || 0),
      },
      modals.editingProduct?.sku
    );
    if (!res.ok) {
      setError(res.message);
      return;
    }
    closeProductModal();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      <div className="bg-white border border-slate-300 rounded-2xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <h2 id="product-modal-title" className="text-xl font-extrabold text-slate-900">
            {isEdit ? 'Edit Product Details' : 'Add New Product'}
          </h2>
          <button
            type="button"
            onClick={closeProductModal}
            aria-label="Close modal"
            className="w-11 h-11 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto flex-1">
          <div className="p-6 space-y-5">
            {error && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 text-sm font-bold">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm font-bold text-slate-800 mb-1.5">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Example: Wireless Optical Mouse"
                  className="w-full px-4 py-3 min-h-[48px] rounded-xl border border-slate-300 bg-white text-base text-slate-900"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5">
                  SKU / Item Code *
                </label>
                <input
                  type="text"
                  required
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="Example: ELE-004"
                  className="w-full px-4 py-3 min-h-[48px] rounded-xl border border-slate-300 bg-white text-base font-mono text-slate-900"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5">
                  Barcode (Optional)
                </label>
                <input
                  type="text"
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  placeholder="Scan or enter barcode"
                  className="w-full px-4 py-3 min-h-[48px] rounded-xl border border-slate-300 bg-white text-base font-mono text-slate-900"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ProductCategory)}
                  className="w-full px-4 py-3 min-h-[48px] rounded-xl border border-slate-300 bg-white text-base text-slate-900"
                >
                  <option value="Electronics">Electronics</option>
                  <option value="Office supplies">Office supplies</option>
                  <option value="Packaging">Packaging</option>
                  <option value="Hardware">Hardware</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5">
                  Unit
                </label>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value as ProductUnit)}
                  className="w-full px-4 py-3 min-h-[48px] rounded-xl border border-slate-300 bg-white text-base text-slate-900"
                >
                  <option value="pcs">pcs</option>
                  <option value="box">box</option>
                  <option value="kg">kg</option>
                  <option value="litre">litre</option>
                  <option value="pack">pack</option>
                  <option value="roll">roll</option>
                  <option value="pair">pair</option>
                </select>
              </div>

              {!isEdit && (
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1.5">
                    Opening Quantity
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={qty}
                    onChange={(e) => setQty(e.target.value)}
                    className="w-full px-4 py-3 min-h-[48px] rounded-xl border border-slate-300 bg-white text-base font-mono text-slate-900"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5">
                  Low Stock Alert Level
                </label>
                <input
                  type="number"
                  min="0"
                  value={reorder}
                  onChange={(e) => setReorder(e.target.value)}
                  className="w-full px-4 py-3 min-h-[48px] rounded-xl border border-slate-300 bg-white text-base font-mono text-slate-900"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5">
                  Purchase Cost (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={cost}
                  onChange={(e) => setCost(e.target.value)}
                  className="w-full px-4 py-3 min-h-[48px] rounded-xl border border-slate-300 bg-white text-base font-mono text-slate-900"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5">
                  Selling Price (₹) *
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full px-4 py-3 min-h-[48px] rounded-xl border border-slate-300 bg-white text-base font-mono text-slate-900"
                />
              </div>
            </div>
          </div>

          <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={closeProductModal}
              className="px-5 py-3 min-h-[48px] rounded-xl border border-slate-300 bg-white text-slate-900 text-base font-bold hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-3 min-h-[48px] rounded-xl bg-[#1D4ED8] text-white text-base font-bold hover:bg-[#1E40AF]"
            >
              {isEdit ? 'Save Changes' : 'Save Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
