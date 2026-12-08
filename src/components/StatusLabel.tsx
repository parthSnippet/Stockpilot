import React from 'react';
import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import type { StockStatus } from '../types/stockpilot';

interface StatusLabelProps {
  status: StockStatus;
}

export const StatusLabel: React.FC<StatusLabelProps> = ({ status }) => {
  if (status === 'in') {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-800 whitespace-nowrap">
        <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700" aria-hidden="true" />
        <span>In Stock</span>
      </span>
    );
  }

  if (status === 'low') {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-800 whitespace-nowrap">
        <AlertTriangle className="w-4 h-4 shrink-0 text-amber-700" aria-hidden="true" />
        <span>Low Stock</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-rose-800 whitespace-nowrap">
      <XCircle className="w-4 h-4 shrink-0 text-rose-700" aria-hidden="true" />
      <span>Out of Stock</span>
    </span>
  );
};
