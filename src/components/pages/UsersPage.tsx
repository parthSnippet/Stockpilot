import React, { useState } from 'react';
import { Check, Home, Info, Minus, RotateCcw, UserPlus } from 'lucide-react';
import { useStockPilot } from '../../context/StockPilotContext';
import { ROLES } from '../../data/seedData';
import type { UserRole } from '../../types/stockpilot';

export const UsersPage: React.FC = () => {
  const {
    role,
    users,
    currentUser,
    setRole,
    keeperCanInvoice,
    toggleKeeperInvoicePermission,
    openAuthModal,
    resetDemoData,
  } = useStockPilot();

  const [confirmReset, setConfirmReset] = useState(false);

  const matrixRows: Array<{
    feature: string;
    owner: string;
    keeper: string;
    sales: string;
  }> = [
    { feature: 'View stock and product prices', owner: 'Yes', keeper: 'Yes', sales: 'Yes' },
    { feature: 'Add & edit products', owner: 'Yes', keeper: 'Yes', sales: 'View only' },
    { feature: 'Receive stock / GRN', owner: 'Yes', keeper: 'Yes', sales: 'No' },
    { feature: 'Adjust physical stock counts', owner: 'Yes', keeper: 'Yes', sales: 'No' },
    {
      feature: 'Create sales invoices',
      owner: 'Yes',
      keeper: keeperCanInvoice ? 'Allowed by Owner' : 'Disabled by Owner',
      sales: 'Yes',
    },
    { feature: 'View all company invoices', owner: 'Yes', keeper: 'Yes', sales: 'Own invoices' },
    { feature: 'View stock valuation reports', owner: 'Yes', keeper: 'No', sales: 'No' },
    { feature: 'Manage team permissions & reset', owner: 'Yes', keeper: 'No', sales: 'No' },
  ];

  const renderCell = (val: string) => {
    if (val === 'Yes') {
      return (
        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
          <Check className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Allowed</span>
        </span>
      );
    }
    if (val === 'No') {
      return (
        <span className="inline-flex items-center gap-1 text-slate-400">
          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Not allowed</span>
        </span>
      );
    }
    return <span className="font-medium text-slate-800">{val}</span>;
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <Home className="w-3.5 h-3.5" />
          <span>Workspace</span>
          <span aria-hidden="true">&gt;</span>
          <span className="text-slate-900 font-semibold">Users &amp; Roles</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Users &amp; Permissions
            </h1>
            <p className="text-sm text-slate-600">
              Manage local registered accounts and role-based access permissions.
            </p>
          </div>

          <button
            type="button"
            onClick={() => openAuthModal('register')}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8] whitespace-nowrap"
          >
            <UserPlus className="w-4 h-4" />
            <span>Register User</span>
          </button>
        </div>
      </div>

      {/* Role Switcher Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {(['owner', 'keeper', 'sales'] as UserRole[]).map((roleKey) => {
          const item = ROLES[roleKey];
          const isCurrent = role === roleKey;
          return (
            <button
              key={roleKey}
              type="button"
              onClick={() => setRole(roleKey)}
              aria-pressed={isCurrent}
              className={`text-left p-4 rounded-xl border transition-colors ${
                isCurrent
                  ? 'bg-blue-50/70 border-[#2563EB] text-slate-900'
                  : 'bg-white border-slate-200 text-slate-900 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold">{item.label}</span>
                <span
                  className={`text-xs font-bold ${
                    isCurrent ? 'text-[#2563EB]' : 'text-slate-500'
                  }`}
                >
                  {isCurrent ? 'Active' : 'Switch'}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                {item.description}
              </p>
            </button>
          );
        })}
      </section>

      {/* Registered Accounts List */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Registered Local Accounts</h2>
            <p className="text-xs text-slate-500">Users stored in browser localStorage</p>
          </div>
          <span className="text-xs font-semibold text-slate-500 tabular-nums">
            {users.length} accounts
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-2.5 px-4">Name</th>
                <th className="py-2.5 px-4">Email</th>
                <th className="py-2.5 px-4">Role</th>
                <th className="py-2.5 px-4 text-right">Session</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => {
                const isActive = currentUser?.id === u.id;
                return (
                  <tr key={u.id} className="hover:bg-slate-50/80">
                    <td className="py-2.5 px-4 text-sm font-semibold text-slate-900">{u.name}</td>
                    <td className="py-2.5 px-4 text-xs font-mono text-slate-600">{u.email}</td>
                    <td className="py-2.5 px-4 text-xs font-semibold text-slate-700">
                      {ROLES[u.role].label}
                    </td>
                    <td className="py-2.5 px-4 text-right text-xs font-bold">
                      {isActive ? (
                        <span className="text-emerald-700">Signed In</span>
                      ) : (
                        <span className="text-slate-400">Available</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Store Keeper Invoice Toggle */}
      <section className="bg-white border border-slate-200 rounded-xl px-4 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Store Keeper Invoice Permission</h2>
          <p className="text-xs text-slate-500">
            Allow or restrict the Store Keeper role from creating sales invoices.
          </p>
        </div>

        <button
          type="button"
          onClick={toggleKeeperInvoicePermission}
          aria-pressed={keeperCanInvoice}
          className={`h-9 px-3.5 rounded-lg text-xs font-bold whitespace-nowrap border ${
            keeperCanInvoice
              ? 'bg-emerald-700 text-white border-emerald-700 hover:bg-emerald-800'
              : 'bg-slate-100 text-slate-800 border-slate-200 hover:bg-slate-200'
          }`}
        >
          {keeperCanInvoice ? 'Allowed · Click to Disable' : 'Disabled · Click to Allow'}
        </button>
      </section>

      {/* Role Access Matrix */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200">
          <h2 className="text-sm font-bold text-slate-900">Role Access Matrix</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-2.5 px-4">Feature / Action</th>
                <th className="py-2.5 px-4">Owner / Admin</th>
                <th className="py-2.5 px-4">Store Keeper</th>
                <th className="py-2.5 px-4">Sales Person</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {matrixRows.map((row) => (
                <tr key={row.feature} className="hover:bg-slate-50/80">
                  <td className="py-2.5 px-4 text-sm font-medium text-slate-900">
                    {row.feature}
                  </td>
                  <td className="py-2.5 px-4 text-xs whitespace-nowrap">{renderCell(row.owner)}</td>
                  <td className="py-2.5 px-4 text-xs whitespace-nowrap">{renderCell(row.keeper)}</td>
                  <td className="py-2.5 px-4 text-xs whitespace-nowrap">{renderCell(row.sales)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Reset Local Data */}
      <section className="bg-white border border-slate-200 rounded-xl px-4 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Info className="w-4 h-4 text-slate-400 shrink-0" />
          <p className="text-xs text-slate-600">
            All data is persisted locally in your browser. You can restore sample data anytime.
          </p>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-800 text-xs font-semibold hover:bg-rose-100 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restore Sample Data</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs font-bold text-rose-800">Confirm reset?</span>
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                setConfirmReset(false);
              }}
              className="h-8 px-3 rounded-lg bg-rose-700 text-white text-xs font-bold hover:bg-rose-800"
            >
              Restore
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="h-8 px-3 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-100"
            >
              Cancel
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
