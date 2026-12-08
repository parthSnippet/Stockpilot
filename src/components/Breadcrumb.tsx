import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { useStockPilot } from '../context/StockPilotContext';
import type { PageId } from '../types/stockpilot';

export interface BreadcrumbItem {
  label: string;
  page?: PageId;
  onClick?: () => void;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({ items }) => {
  const { setActivePage, returnToLanding, activePage } = useStockPilot();

  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-slate-600">
      <button
        type="button"
        onClick={returnToLanding}
        className="inline-flex items-center gap-1.5 px-2 py-1 -ml-2 rounded-md font-medium text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 transition-colors whitespace-nowrap"
        title="Return to StockPilot Landing Page"
      >
        <Home className="w-4 h-4 shrink-0 text-slate-500" />
        <span>Home</span>
      </button>

      {activePage !== 'dashboard' && (
        <>
          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
          <button
            type="button"
            onClick={() => setActivePage('dashboard')}
            className="px-2 py-1 rounded-md font-medium text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 transition-colors whitespace-nowrap"
          >
            Dashboard
          </button>
        </>
      )}

      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        const handleClick = () => {
          if (item.onClick) {
            item.onClick();
          } else if (item.page) {
            setActivePage(item.page);
          }
        };

        return (
          <React.Fragment key={`${item.label}-${idx}`}>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
            {isLast || (!item.onClick && !item.page) ? (
              <span
                aria-current={isLast ? 'page' : undefined}
                className="px-2 py-1 rounded-md font-bold text-slate-900 whitespace-nowrap"
              >
                {item.label}
              </span>
            ) : (
              <button
                type="button"
                onClick={handleClick}
                className="px-2 py-1 rounded-md font-medium text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 transition-colors whitespace-nowrap"
              >
                {item.label}
              </button>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
