import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useStockPilot } from '../context/StockPilotContext';

export const Toast: React.FC = () => {
  const { toast, dismissToast } = useStockPilot();

  if (!toast) return null;

  const styles =
    toast.tone === 'success'
      ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
      : toast.tone === 'error'
      ? 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]'
      : 'bg-white text-slate-900 border-slate-200';

  const iconColor =
    toast.tone === 'success'
      ? 'text-[#16A34A]'
      : toast.tone === 'error'
      ? 'text-[#DC2626]'
      : 'text-[#2563EB]';

  const Icon =
    toast.tone === 'success'
      ? CheckCircle2
      : toast.tone === 'error'
      ? AlertCircle
      : Info;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed top-16 right-5 z-50 max-w-sm flex items-start gap-3 px-4 py-3 rounded-xl border shadow-lg no-print ${styles}`}
    >
      <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${iconColor}`} />
      <p className="text-sm font-semibold leading-snug">{toast.text}</p>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Close notification"
        className="ml-1 p-1 rounded-md hover:bg-black/5 text-current opacity-70 hover:opacity-100 shrink-0"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
