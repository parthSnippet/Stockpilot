import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  ChevronDown,
  LogIn,
  LogOut,
  Menu,
  PanelLeft,
  Search,
  Store,
  Type,
  UserPlus,
} from 'lucide-react';
import { useStockPilot } from '../context/StockPilotContext';
import { ROLES } from '../data/seedData';
import type { UserRole } from '../types/stockpilot';
import { getStockStatus } from '../utils/format';

interface TopBarProps {
  onToggleSidebar: () => void;
  onOpenMobileMenu: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onToggleSidebar, onOpenMobileMenu }) => {
  const {
    products,
    currentUser,
    role,
    roleMeta,
    setRole,
    logoutUser,
    largeTextMode,
    toggleLargeTextMode,
    setActivePage,
    openAuthModal,
    openQuickSearch,
  } = useStockPilot();

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const lowStockCount = products.filter((p) => getStockStatus(p) !== 'in').length;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const initials = currentUser
    ? currentUser.name
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'SP';

  return (
    <header className="sticky top-0 z-30 h-14 bg-white border-b border-slate-200 px-4 sm:px-5 flex items-center justify-between gap-4 no-print">
      {/* Left: Brand & Store Scope */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
          className="hidden lg:inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 shrink-0"
        >
          <PanelLeft className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => setActivePage('dashboard')}
          className="text-base font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-[#2563EB]"
        >
          StockPilot
        </button>

        <span className="hidden md:inline-block h-4 w-px bg-slate-200" aria-hidden="true" />

        <div className="hidden md:flex items-center gap-1.5 text-sm text-slate-600 truncate">
          <Store className="w-4 h-4 text-slate-400 shrink-0" />
          <span className="truncate">Patna Store · Inventory &amp; Billing</span>
        </div>
      </div>

      {/* Right: Quick Search, Low Stock Bell, Account Menu */}
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={openQuickSearch}
          className="hidden sm:inline-flex items-center gap-2 h-9 px-3 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-600 hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap"
        >
          <Search className="w-4 h-4 text-slate-400" />
          <span>Quick Search</span>
          <span className="text-xs font-mono text-slate-400 pl-1">Ctrl K</span>
        </button>

        {currentUser && (
          <button
            type="button"
            onClick={() => setActivePage('inventory')}
            aria-label={`${lowStockCount} low or out of stock items`}
            title={`${lowStockCount} products need restocking`}
            className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
          >
            <Bell className="w-4 h-4" />
            {lowStockCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[11px] font-bold flex items-center justify-center tabular-nums">
                {lowStockCount}
              </span>
            )}
          </button>
        )}

        {currentUser ? (
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              className="inline-flex items-center gap-2.5 h-9 pl-1.5 pr-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-left"
            >
              <div className="w-7 h-7 rounded-full bg-[#2563EB] text-white text-xs font-bold flex items-center justify-center shrink-0">
                {initials}
              </div>
              <div className="hidden sm:block leading-tight">
                <div className="text-xs font-bold text-slate-900 whitespace-nowrap">
                  {currentUser.name}
                </div>
                <div className="text-[11px] text-slate-500 whitespace-nowrap">
                  {roleMeta.label}
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-xl py-2 z-50">
                <div className="px-3.5 py-2 border-b border-slate-100">
                  <p className="text-xs font-bold text-slate-900">{currentUser.name}</p>
                  <p className="text-xs text-slate-500 truncate">{currentUser.email}</p>
                </div>

                <div className="px-2 py-1.5 border-b border-slate-100">
                  <p className="px-2 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Switch Role View
                  </p>
                  {(['owner', 'keeper', 'sales'] as UserRole[]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        setRole(r);
                        setMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-sm font-medium ${
                        role === r
                          ? 'bg-blue-50 text-[#1D4ED8] font-semibold'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span>{ROLES[r].label}</span>
                      {role === r && <span className="text-xs font-bold">Active</span>}
                    </button>
                  ))}
                </div>

                <div className="px-2 py-1.5 border-b border-slate-100 space-y-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      openAuthModal('login');
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
                  >
                    <LogIn className="w-4 h-4 text-slate-500" />
                    <span>Sign In with Account</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      openAuthModal('register');
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
                  >
                    <UserPlus className="w-4 h-4 text-slate-500" />
                    <span>Register New Account</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      toggleLargeTextMode();
                      setMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Type className="w-4 h-4 text-slate-500" />
                      <span>Larger Text</span>
                    </span>
                    <span className="text-xs font-bold text-slate-500">
                      {largeTextMode ? 'On' : 'Off'}
                    </span>
                  </button>
                </div>

                <div className="px-2 pt-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      logoutUser();
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm font-semibold text-rose-700 hover:bg-rose-50"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="h-9 px-3.5 rounded-lg border border-slate-200 bg-white text-sm font-semibold text-slate-800 hover:bg-slate-100"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => openAuthModal('register')}
              className="h-9 px-3.5 rounded-lg bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8]"
            >
              Register
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
