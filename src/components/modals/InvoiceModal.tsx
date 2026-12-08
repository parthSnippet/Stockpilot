import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Plus, Trash2, X } from 'lucide-react';
import { useStockPilot } from '../../context/StockPilotContext';
import type { PaymentMethod } from '../../types/stockpilot';
import { formatMoney } from '../../utils/format';

interface DraftLine {
  id: number;
  sku: string;
  qty: string;
  rate: string;
}

export const InvoiceModal: React.FC = () => {
  const { modals, products, closeInvoiceModal, createInvoice } = useStockPilot();

  const [customer, setCustomer] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('');
  const [payment, setPayment] = useState<PaymentMethod>('Cash');
  const [taxRate, setTaxRate] = useState('0');
  const [lines, setLines] = useState<DraftLine[]>([]);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!modals.invoiceOpen) return;
    setCustomer('');
    setPhone('');
    setDate(new Date().toISOString().slice(0, 10));
    setPayment('Cash');
    setTaxRate('0');
    setLines([{ id: Date.now(), sku: '', qty: '1', rate: '0' }]);
    setSubmitError('');
  }, [modals.invoiceOpen]);

  const validation = useMemo(() => {
    const errors: string[] = [];
    const requestedTotals: Record<string, number> = {};

    lines.forEach((line, index) => {
      const qtyNum = Number(line.qty);
      if (!line.sku) {
        errors.push(`Item ${index + 1}: Please select a product.`);
        return;
      }
      if (!qtyNum || qtyNum <= 0) {
        errors.push(`Item ${index + 1}: Quantity must be at least 1.`);
        return;
      }
      requestedTotals[line.sku] = (requestedTotals[line.sku] || 0) + qtyNum;
    });

    Object.entries(requestedTotals).forEach(([sku, qtyNum]) => {
      const product = products.find((p) => p.sku === sku);
      if (product && qtyNum > product.qty) {
        errors.push(
          `${product.name}: Requested ${qtyNum} ${product.unit}, but only ${product.qty} available.`
        );
      }
    });

    const subtotal = lines.reduce((sum, line) => {
      const q = Math.max(0, Number(line.qty) || 0);
      const r = Math.max(0, Number(line.rate) || 0);
      return sum + q * r;
    }, 0);

    const safeTaxRate = Math.max(0, Math.min(100, Number(taxRate) || 0));
    const taxAmount = subtotal * (safeTaxRate / 100);
    const grandTotal = subtotal + taxAmount;

    return { errors, subtotal, taxAmount, grandTotal, requestedTotals };
  }, [lines, products, taxRate]);

  if (!modals.invoiceOpen) return null;

  const addLine = () => {
    setLines((prev) => [...prev, { id: Date.now() + prev.length, sku: '', qty: '1', rate: '0' }]);
  };

  const removeLine = (id: number) => {
    if (lines.length <= 1) return;
    setLines((prev) => prev.filter((l) => l.id !== id));
  };

  const handleProductChange = (id: number, sku: string) => {
    const product = products.find((p) => p.sku === sku);
    setLines((prev) =>
      prev.map((l) =>
        l.id === id ? { ...l, sku, rate: product ? String(product.price) : '0' } : l
      )
    );
  };

  const handleFieldChange = (id: number, field: 'qty' | 'rate', value: string) => {
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, [field]: value } : l)));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    const result = createInvoice({
      customer,
      phone,
      date,
      payment,
      taxRate: Number(taxRate) || 0,
      lines: lines.map((l) => ({
        sku: l.sku,
        qty: Number(l.qty) || 0,
        rate: Number(l.rate) || 0,
      })),
    });

    if (!result.ok) {
      setSubmitError(result.message);
      return;
    }
    closeInvoiceModal();
  };

  const canPost = validation.errors.length === 0 && validation.subtotal > 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="invoice-modal-title"
    >
      <div className="bg-white border border-slate-300 rounded-2xl w-full max-w-4xl max-h-[94vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 id="invoice-modal-title" className="text-xl font-extrabold text-slate-900">
              Create Sales Invoice
            </h2>
            <p className="text-sm text-slate-600">
              Stock is checked automatically before saving the bill.
            </p>
          </div>
          <button
            type="button"
            onClick={closeInvoiceModal}
            aria-label="Close modal"
            className="w-11 h-11 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto flex-1">
          <div className="p-6 space-y-6">
            {submitError && (
              <div className="flex items-start gap-2.5 p-4 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 text-sm font-bold">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{submitError}</span>
              </div>
            )}

            {/* Customer Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5">
                  Customer Name *
                </label>
                <input
                  type="text"
                  required
                  value={customer}
                  onChange={(e) => setCustomer(e.target.value)}
                  placeholder="Enter customer or shop name"
                  className="w-full px-4 py-3 min-h-[48px] rounded-xl border border-slate-300 bg-white text-base text-slate-900"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5">
                  Phone Number (Optional)
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Mobile number"
                  className="w-full px-4 py-3 min-h-[48px] rounded-xl border border-slate-300 bg-white text-base text-slate-900"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5">
                  Invoice Date *
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-4 py-3 min-h-[48px] rounded-xl border border-slate-300 bg-white text-base text-slate-900"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5">
                  Payment Method
                </label>
                <select
                  value={payment}
                  onChange={(e) => setPayment(e.target.value as PaymentMethod)}
                  className="w-full px-4 py-3 min-h-[48px] rounded-xl border border-slate-300 bg-white text-base text-slate-900"
                >
                  <option value="Cash">Cash</option>
                  <option value="UPI">UPI</option>
                  <option value="Bank transfer">Bank transfer</option>
                  <option value="Credit">Credit</option>
                </select>
              </div>
            </div>

            {/* Line Items */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-base font-extrabold text-slate-900">Invoice Items</h3>
                <button
                  type="button"
                  onClick={addLine}
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-300 bg-white text-slate-900 text-sm font-bold hover:bg-slate-100"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Item</span>
                </button>
              </div>

              <div className="overflow-x-auto border border-slate-300 rounded-xl">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-700">
                      <th className="py-3 px-4 min-w-[220px]">Product</th>
                      <th className="py-3 px-4 whitespace-nowrap">In Stock</th>
                      <th className="py-3 px-4 w-28">Qty</th>
                      <th className="py-3 px-4 w-32">Rate (₹)</th>
                      <th className="py-3 px-4 text-right whitespace-nowrap">Amount</th>
                      <th className="py-3 px-3 w-14"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {lines.map((line) => {
                      const product = products.find((p) => p.sku === line.sku);
                      const qtyNum = Math.max(0, Number(line.qty) || 0);
                      const rateNum = Math.max(0, Number(line.rate) || 0);
                      const lineAmount = qtyNum * rateNum;
                      const overStock = Boolean(product && qtyNum > product.qty);

                      return (
                        <tr key={line.id} className="align-top">
                          <td className="p-3">
                            <select
                              value={line.sku}
                              onChange={(e) => handleProductChange(line.id, e.target.value)}
                              aria-label="Choose product"
                              className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-900"
                            >
                              <option value="">Choose a product...</option>
                              {products.map((p) => (
                                <option key={p.sku} value={p.sku}>
                                  {p.name} ({p.sku})
                                </option>
                              ))}
                            </select>
                            {overStock && product && (
                              <p className="text-xs font-bold text-rose-700 mt-1">
                                Only {product.qty} {product.unit} available
                              </p>
                            )}
                          </td>

                          <td className="p-3 pt-5 text-sm font-bold text-slate-800 tabular-nums whitespace-nowrap">
                            {product ? `${product.qty} ${product.unit}` : '—'}
                          </td>

                          <td className="p-3">
                            <input
                              type="number"
                              min="1"
                              value={line.qty}
                              onChange={(e) => handleFieldChange(line.id, 'qty', e.target.value)}
                              aria-label="Quantity"
                              className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-300 bg-white text-sm font-mono font-bold text-slate-900"
                            />
                          </td>

                          <td className="p-3">
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              value={line.rate}
                              onChange={(e) => handleFieldChange(line.id, 'rate', e.target.value)}
                              aria-label="Rate"
                              className="w-full px-3 py-2.5 min-h-[44px] rounded-lg border border-slate-300 bg-white text-sm font-mono font-bold text-slate-900"
                            />
                          </td>

                          <td className="p-3 pt-5 text-right text-sm font-extrabold font-mono tabular-nums text-slate-900 whitespace-nowrap">
                            {formatMoney(lineAmount)}
                          </td>

                          <td className="p-3 text-center">
                            <button
                              type="button"
                              onClick={() => removeLine(line.id)}
                              disabled={lines.length <= 1}
                              aria-label="Remove item"
                              className="w-10 h-10 rounded-lg text-slate-600 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-30 flex items-center justify-center"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Validation Status + Totals */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
              <div>
                {validation.errors.length > 0 ? (
                  <div className="p-4 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 text-sm font-semibold space-y-1">
                    {validation.errors.map((err, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{err}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-sm font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-700" />
                    <span>Stock check passed. Ready to create invoice.</span>
                  </div>
                )}
              </div>

              <div className="p-5 rounded-xl bg-slate-50 border border-slate-300 space-y-3">
                <div className="flex items-center justify-between text-base">
                  <span className="font-semibold text-slate-700">Subtotal</span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">
                    {formatMoney(validation.subtotal)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-base gap-3">
                  <label htmlFor="taxRateInput" className="font-semibold text-slate-700">
                    Tax (%)
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      id="taxRateInput"
                      type="number"
                      min="0"
                      max="100"
                      value={taxRate}
                      onChange={(e) => setTaxRate(e.target.value)}
                      className="w-20 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-right font-mono font-bold text-slate-900"
                    />
                    <span className="font-bold text-slate-700">%</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-base">
                  <span className="font-semibold text-slate-700">Tax Amount</span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">
                    {formatMoney(validation.taxAmount)}
                  </span>
                </div>

                <div className="pt-3 border-t border-slate-300 flex items-center justify-between text-xl">
                  <span className="font-extrabold text-slate-900">Grand Total</span>
                  <span className="font-mono font-extrabold text-slate-900 tabular-nums">
                    {formatMoney(validation.grandTotal)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={closeInvoiceModal}
              className="px-5 py-3 min-h-[48px] rounded-xl border border-slate-300 bg-white text-slate-900 text-base font-bold hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canPost}
              className="px-6 py-3 min-h-[48px] rounded-xl bg-[#1D4ED8] text-white text-base font-bold hover:bg-[#1E40AF] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Validate &amp; Create Invoice
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
