import React, { useEffect, useState } from 'react';
import { AlertCircle, LogIn, UserPlus, X } from 'lucide-react';
import { useStockPilot } from '../../context/StockPilotContext';
import { SEED_USERS } from '../../data/seedData';
import type { UserRole } from '../../types/stockpilot';

interface AuthModalProps {
  standalone?: boolean;
}

export const AuthModal: React.FC<AuthModalProps> = ({ standalone = false }) => {
  const { modals, closeAuthModal, loginUser, registerUser, setRole } = useStockPilot();

  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setSelectedRole] = useState<UserRole>('sales');
  const [error, setError] = useState('');

  useEffect(() => {
    setTab(modals.authTab);
    setError('');
  }, [modals.authTab, modals.authOpen]);

  if (!standalone && !modals.authOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (tab === 'login') {
      const res = loginUser(email, password);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      if (!standalone) closeAuthModal();
    } else {
      const res = registerUser(name, email, password, role);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      if (!standalone) closeAuthModal();
    }
  };

  const handleQuickDemoLogin = (demoRole: UserRole) => {
    setRole(demoRole);
    if (!standalone) closeAuthModal();
  };

  const card = (
    <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md shadow-xl overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">
            {tab === 'login' ? 'Sign In to StockPilot' : 'Register New Account'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Stored locally on this device by role
          </p>
        </div>
        {!standalone && (
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Close modal"
            className="w-9 h-9 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="px-6 pt-4">
        <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl">
          <button
            type="button"
            onClick={() => {
              setTab('login');
              setError('');
            }}
            className={`py-2 rounded-lg text-sm font-bold transition-colors ${
              tab === 'login'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('register');
              setError('');
            }}
            className={`py-2 rounded-lg text-sm font-bold transition-colors ${
              tab === 'register'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Register
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        {error && (
          <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-semibold">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {tab === 'register' && (
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Example: Suresh Prasad"
              className="w-full px-3.5 py-2.5 min-h-[42px] rounded-lg border border-slate-300 bg-white text-sm text-slate-900"
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-semibold text-slate-800 mb-1">
            Email Address *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            className="w-full px-3.5 py-2.5 min-h-[42px] rounded-lg border border-slate-300 bg-white text-sm text-slate-900"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-800 mb-1">
            Password *
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            className="w-full px-3.5 py-2.5 min-h-[42px] rounded-lg border border-slate-300 bg-white text-sm text-slate-900"
          />
        </div>

        {tab === 'register' && (
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1">
              Account Role *
            </label>
            <select
              value={role}
              onChange={(e) => setSelectedRole(e.target.value as UserRole)}
              className="w-full px-3.5 py-2.5 min-h-[42px] rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-900"
            >
              <option value="owner">Owner / Admin (Full access)</option>
              <option value="keeper">Store Keeper (Stock &amp; GRN)</option>
              <option value="sales">Sales Person (Billing &amp; prices)</option>
            </select>
          </div>
        )}

        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 min-h-[44px] rounded-lg bg-[#2563EB] text-white text-sm font-bold hover:bg-[#1D4ED8]"
        >
          {tab === 'login' ? (
            <>
              <LogIn className="w-4 h-4" />
              <span>Sign In</span>
            </>
          ) : (
            <>
              <UserPlus className="w-4 h-4" />
              <span>Create Account &amp; Sign In</span>
            </>
          )}
        </button>

        {/* Quick 1-Click Role Access */}
        <div className="pt-3 border-t border-slate-200">
          <p className="text-xs font-semibold text-slate-500 mb-2">
            Quick Demo Sign-In (1-Click):
          </p>
          <div className="grid grid-cols-3 gap-2">
            {SEED_USERS.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => handleQuickDemoLogin(u.role)}
                className="px-2.5 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 text-center"
              >
                {u.role === 'owner'
                  ? 'Owner'
                  : u.role === 'keeper'
                  ? 'Store Keeper'
                  : 'Sales'}
              </button>
            ))}
          </div>
        </div>
      </form>
    </div>
  );

  if (standalone) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-4">
        <div className="mb-5 text-center">
          <div className="text-2xl font-extrabold text-slate-900">StockPilot</div>
          <p className="text-sm text-slate-500">Inventory, Billing &amp; Stock Control</p>
        </div>
        {card}
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 no-print"
      role="dialog"
      aria-modal="true"
    >
      {card}
    </div>
  );
};
