import React, { useEffect, useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { useStockPilot } from '../../context/StockPilotContext';
import type { AdjustmentMode } from '../../types/stockpilot';

export const AdjustStockModal: React.FC = () => {
  const { modals, products, closeAdjustModal, adjustStock } = useStockPilot();

  const [sku, setSku] = useState('');
  const [mode, setMode] = useState<AdjustmentMode>('in');
  const [qty, setQty] = useState('1');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!modals.adjustOpen) return;
    setError('');
    setMode(modals.adjustDefaultType || 'in');
    setSku(modals.adjustDefaultSku || products[0]?.sku || '');
    setQty(modals.adjustDefaultType === 'set' ? '0' : '1');
    setNote('');
  }, [modals.adjustOpen, modals.adjustDefaultType, modals.adjustDefaultSku, products]);

  if (!modals.adjustOpen) return null;

  const selectedProduct = products.find((p) => p.sku === sku);
  const numericQty = Math.max(0, Number(qty) || 0);
  const previewQty = selectedProduct
    ? mode === 'in'
      ? selectedProduct.qty + numericQty
      : mode === 'out'
      ? selectedProduct.qty - numericQty
      : numericQty
    : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = adjustStock(sku, mode, Number(qty), note);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    closeAdjustModal();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="adjust-modal-title"
    >
      <div className="bg-white border border-slate-300 rounded-2xl w-full max-w-xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <h2 id="adjust-modal-title" className="text-xl font-extrabold text-slate-900">
            {mode === 'in' ? 'Receive or Add Stock' : 'Adjust Stock Quantity'}
          </h2>
          <button
            type="button"
            onClick={closeAdjustModal}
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

            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1.5">
                Select Product *
              </label>
              <select
                required
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="w-full px-4 py-3 min-h-[48px] rounded-xl border border-slate-300 bg-white text-base text-slate-900"
              >
                {products.map((p) => (
                  <option key={p.sku} value={p.sku}>
                    {p.name} ({p.sku}) — Available: {p.qty} {p.unit}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-800 mb-2">
                Choose Action *
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {(
                  [
                    { id: 'in', label: 'Add Stock (+)' },
                    { id: 'out', label: 'Remove Stock (−)' },
                    { id: 'set', label: 'Set Exact Count' },
                  ] as Array<{ id: AdjustmentMode; label: string }>
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMode(opt.id)}
                    aria-pressed={mode === opt.id}
                    className={`px-3 py-3 min-h-[48px] rounded-xl border text-sm font-bold text-center ${
                      mode === opt.id
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-800 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1.5">
                {mode === 'set' ? 'New Physical Count *' : 'Quantity *'}
              </label>
              <input
                type="number"
                min="0"
                required
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                className="w-full px-4 py-3 min-h-[48px] rounded-xl border border-slate-300 bg-white text-lg font-mono font-bold text-slate-900"
              />
            </div>

            {selectedProduct && (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold text-slate-600">Current Stock</p>
                  <p className="text-lg font-extrabold text-slate-900 tabular-nums">
                    {selectedProduct.qty} {selectedProduct.unit}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-slate-600">After Saving</p>
                  <p
                    className={`text-lg font-extrabold tabular-nums ${
                      previewQty < 0 ? 'text-rose-700' : 'text-emerald-800'
                    }`}
                  >
                    {previewQty} {selectedProduct.unit}
                  </p>
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1.5">
                Reason / Reference Note *
              </label>
              <input
                type="text"
                required
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Example: Supplier delivery GRN-901 or damaged item"
                className="w-full px-4 py-3 min-h-[48px] rounded-xl border border-slate-300 bg-white text-base text-slate-900"
              />
            </div>
          </div>

          <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={closeAdjustModal}
              className="px-5 py-3 min-h-[48px] rounded-xl border border-slate-300 bg-white text-slate-900 text-base font-bold hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-3 min-h-[48px] rounded-xl bg-[#1D4ED8] text-white text-base font-bold hover:bg-[#1E40AF]"
            >
              Save Stock Movement
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
