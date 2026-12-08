/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { Toast } from './components/Toast';
import { DashboardPage } from './components/pages/DashboardPage';
import { InventoryPage } from './components/pages/InventoryPage';
import { InvoicesPage } from './components/pages/InvoicesPage';
import { MovementsPage } from './components/pages/MovementsPage';
import { PurchasesPage } from './components/pages/PurchasesPage';
import { UsersPage } from './components/pages/UsersPage';
import { ReportsPage } from './components/pages/ReportsPage';
import { ProductModal } from './components/modals/ProductModal';
import { AdjustStockModal } from './components/modals/AdjustStockModal';
import { InvoiceModal } from './components/modals/InvoiceModal';
import { InvoiceDetailModal } from './components/modals/InvoiceDetailModal';
import { AuthModal } from './components/modals/AuthModal';
import { QuickSearchModal } from './components/modals/QuickSearchModal';
import { StockPilotProvider, useStockPilot } from './context/StockPilotContext';

const WorkspaceShell: React.FC = () => {
  const { activePage, currentUser } = useStockPilot();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'inventory':
        return <InventoryPage />;
      case 'invoices':
        return <InvoicesPage />;
      case 'movements':
        return <MovementsPage />;
      case 'purchases':
        return <PurchasesPage />;
      case 'users':
        return <UsersPage />;
      case 'reports':
        return <ReportsPage />;
      default:
        return <DashboardPage />;
    }
  };

  if (!currentUser) {
    return (
      <>
        <AuthModal standalone />
        <Toast />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      <TopBar
        onToggleSidebar={() => setSidebarCollapsed((prev) => !prev)}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
      />

      <div className="flex flex-1 min-h-0">
        <Sidebar
          collapsed={sidebarCollapsed}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <main className="flex-1 min-w-0 px-4 sm:px-6 py-5">
          <div className="max-w-[1360px] mx-auto">{renderPage()}</div>
        </main>
      </div>

      <ProductModal />
      <AdjustStockModal />
      <InvoiceModal />
      <InvoiceDetailModal />
      <AuthModal />
      <QuickSearchModal />
      <Toast />
    </div>
  );
};

export default function App() {
  return (
    <StockPilotProvider>
      <WorkspaceShell />
    </StockPilotProvider>
  );
}
