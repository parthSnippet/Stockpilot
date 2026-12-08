import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  BarChart3,
  Boxes,
  ChevronRight,
  FileSpreadsheet,
  LayoutDashboard,
  PackagePlus,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useStockPilot } from '../context/StockPilotContext';
import type { PageId } from '../types/stockpilot';

interface NavItem {
  id: PageId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'inventory', label: 'Products & Stock', icon: Boxes },
  { id: 'invoices', label: 'Sales Invoices', icon: FileSpreadsheet },
  { id: 'movements', label: 'Stock Ledger', icon: ArrowLeftRight },
  { id: 'purchases', label: 'Receive Stock', icon: PackagePlus },
  { id: 'users', label: 'Users & Roles', icon: ShieldCheck },
  { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
];

interface SidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  mobileOpen,
  onCloseMobile,
}) => {
  const {
    activePage,
    setActivePage,
    canAccessPage,
    roleMeta,
    products,
    visibleInvoices,
    ledger,
  } = useStockPilot();

  const [menuFilter, setMenuFilter] = useState('');

  const accessibleItems = useMemo(
    () => NAV_ITEMS.filter((item) => canAccessPage(item.id)),
    [canAccessPage]
  );

  const visibleItems = useMemo(() => {
    const q = menuFilter.trim().toLowerCase();
    if (!q) return accessibleItems;
    return accessibleItems.filter((item) => item.label.toLowerCase().includes(q));
  }, [accessibleItems, menuFilter]);

  const getCount = (id: PageId): number | null => {
    switch (id) {
      case 'inventory':
        return products.length;
      case 'invoices':
        return visibleInvoices.length;
      case 'movements':
        return ledger.length;
      case 'purchases':
        return ledger.filter((l) => l.type === 'in').length;
      default:
        return null;
    }
  };

  const handleSelect = (page: PageId) => {
    setActivePage(page);
    onCloseMobile();
  };

  const content = (
    <div className="flex flex-col h-full bg-white text-slate-800 border-r border-slate-200 select-none">
      {/* Filter Input */}
      <div className="p-3 border-b border-slate-100 space-y-2.5">
        <div className="flex items-center justify-between lg:hidden pb-1">
          <span className="text-base font-extrabold text-slate-900">Menu</span>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="relative">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={menuFilter}
            onChange={(e) => setMenuFilter(e.target.value)}
            placeholder="Filter menu..."
            aria-label="Filter navigation menu"
            className="w-full pl-9 pr-3 h-9 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-400"
          />
        </div>

        <div className="flex items-center justify-between px-1 text-xs font-medium text-slate-500">
          <span>{accessibleItems.length} Workspaces</span>
          {menuFilter && (
            <button
              type="button"
              onClick={() => setMenuFilter('')}
              className="text-[#2563EB] font-semibold hover:underline"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3" aria-label="Main navigation">
        <ul className="space-y-1" role="list">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            const count = getCount(item.id);
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center justify-between gap-2.5 px-3 min-h-[42px] rounded-lg text-left text-sm whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-[#1D4ED8] font-semibold'
                      : 'text-slate-700 font-medium hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-[18px] h-[18px] shrink-0 ${
                        isActive ? 'text-[#2563EB]' : 'text-slate-500'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {count !== null && (
                    <span className="flex items-center gap-1 text-xs text-slate-400 tabular-nums shrink-0">
                      <span>{count}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer Role Label */}
      <div className="px-4 py-3 border-t border-slate-200 text-xs font-medium text-slate-600">
        {roleMeta.label} · Patna Store
      </div>
    </div>
  );

  return (
    <>
      {!collapsed && (
        <aside className="hidden lg:block w-64 shrink-0 no-print">
          <div className="fixed top-14 bottom-0 left-0 w-64 z-20">{content}</div>
        </aside>
      )}

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden no-print" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="fixed inset-y-0 left-0 w-72 max-w-[85vw] z-50 shadow-xl">
            {content}
          </div>
        </div>
      )}
    </>
  );
};
