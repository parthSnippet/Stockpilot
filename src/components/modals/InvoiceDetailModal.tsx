import React from 'react';
import { Printer, X } from 'lucide-react';
import { useStockPilot } from '../../context/StockPilotContext';
import { formatMoney } from '../../utils/format';

export const InvoiceDetailModal: React.FC = () => {
  const { modals, closeInvoiceDetail } = useStockPilot();
  const invoice = modals.viewingInvoice;

  if (!invoice) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="invoice-detail-title"
    >
      <div className="bg-white border border-slate-300 rounded-2xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 no-print">
          <h2 id="invoice-detail-title" className="text-xl font-extrabold text-slate-900">
            Invoice Details
          </h2>
          <button
            type="button"
            onClick={closeInvoiceDetail}
            aria-label="Close modal"
            className="w-11 h-11 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-5 border-b border-slate-200">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                StockPilot Sales Bill
              </p>
              <p className="text-2xl font-extrabold font-mono text-slate-900 mt-1">
                {invoice.no}
              </p>
              <p className="text-sm text-slate-600 mt-1">
                Date: <span className="font-bold text-slate-900">{invoice.date}</span>
              </p>
            </div>

            <div className="sm:text-right">
              <p className="text-sm font-bold text-slate-600">Billed To</p>
              <p className="text-lg font-extrabold text-slate-900">{invoice.customer}</p>
              {invoice.phone && (
                <p className="text-sm font-semibold text-slate-700 tabular-nums">
                  {invoice.phone}
                </p>
              )}
              <p className="text-sm text-slate-600 mt-1">
                Payment: <span className="font-bold text-slate-900">{invoice.payment}</span> · By{' '}
                {invoice.by}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-700">
                  <th className="py-3 px-4">Item</th>
                  <th className="py-3 px-4 text-right">Qty</th>
                  <th className="py-3 px-4 text-right">Rate</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {invoice.lines.map((line, index) => (
                  <tr key={`${line.sku}-${index}`}>
                    <td className="py-3.5 px-4">
                      <div className="text-base font-bold text-slate-900">{line.name}</div>
                      <div className="text-xs font-mono text-slate-600">{line.sku}</div>
                    </td>
                    <td className="py-3.5 px-4 text-right text-base font-semibold text-slate-900 tabular-nums">
                      {line.qty} {line.unit}
                    </td>
                    <td className="py-3.5 px-4 text-right text-base font-mono text-slate-800 tabular-nums">
                      {formatMoney(line.rate)}
                    </td>
                    <td className="py-3.5 px-4 text-right text-base font-bold font-mono text-slate-900 tabular-nums">
                      {formatMoney(line.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="ml-auto max-w-xs space-y-2 pt-2">
            <div className="flex justify-between text-base">
              <span className="text-slate-600 font-semibold">Subtotal</span>
              <span className="font-mono font-bold text-slate-900 tabular-nums">
                {formatMoney(invoice.subtotal)}
              </span>
            </div>
            <div className="flex justify-between text-base">
              <span className="text-slate-600 font-semibold">
                Tax ({invoice.taxRate}%)
              </span>
              <span className="font-mono font-bold text-slate-900 tabular-nums">
                {formatMoney(invoice.tax)}
              </span>
            </div>
            <div className="flex justify-between text-xl pt-3 border-t border-slate-300">
              <span className="font-extrabold text-slate-900">Grand Total</span>
              <span className="font-mono font-extrabold text-slate-900 tabular-nums">
                {formatMoney(invoice.total)}
              </span>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex flex-wrap justify-end gap-3 no-print">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-5 py-3 min-h-[48px] rounded-xl border border-slate-300 bg-white text-slate-900 text-base font-bold hover:bg-slate-100"
          >
            <Printer className="w-5 h-5" />
            <span>Print Bill</span>
          </button>
          <button
            type="button"
            onClick={closeInvoiceDetail}
            className="px-6 py-3 min-h-[48px] rounded-xl bg-slate-900 text-white text-base font-bold hover:bg-slate-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
