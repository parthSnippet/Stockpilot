import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  ROLES,
  SEED_INVOICES,
  SEED_LEDGER,
  SEED_PRODUCTS,
  SEED_USERS,
} from '../data/seedData';
import type {
  AdjustmentMode,
  Invoice,
  InvoiceLine,
  LedgerEntry,
  PageId,
  PaymentMethod,
  Product,
  RolePermissions,
  UserAccount,
  UserRole,
} from '../types/stockpilot';
import { exportProductsToCSV, formatTimestamp } from '../utils/format';

const STORAGE_KEYS = {
  products: 'sp_products_v2',
  invoices: 'sp_invoices_v2',
  ledger: 'sp_ledger_v2',
  users: 'sp_users_v2',
  currentUserId: 'sp_current_user_v2',
  keeperCanInvoice: 'sp_keeper_invoice_v2',
  highReadability: 'sp_large_text_v2',
} as const;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'error' | 'info';
}

export interface ModalState {
  productOpen: boolean;
  editingProduct: Product | null;
  invoiceOpen: boolean;
  adjustOpen: boolean;
  adjustDefaultType: AdjustmentMode;
  adjustDefaultSku: string;
  viewingInvoice: Invoice | null;
  authOpen: boolean;
  authTab: 'login' | 'register';
  quickSearchOpen: boolean;
}

interface CreateInvoicePayload {
  customer: string;
  phone: string;
  date: string;
  payment: PaymentMethod;
  taxRate: number;
  lines: Array<{ sku: string; qty: number; rate: number }>;
}

interface ActionResult {
  ok: boolean;
  message: string;
}

interface StockPilotContextValue {
  products: Product[];
  invoices: Invoice[];
  visibleInvoices: Invoice[];
  ledger: LedgerEntry[];
  users: UserAccount[];
  currentUser: UserAccount | null;
  role: UserRole;
  roleMeta: (typeof ROLES)[UserRole];
  permissions: RolePermissions;
  keeperCanInvoice: boolean;
  largeTextMode: boolean;
  activePage: PageId;
  toast: ToastMessage | null;
  modals: ModalState;
  setRole: (role: UserRole) => void;
  loginUser: (email: string, password: string) => ActionResult;
  registerUser: (
    name: string,
    email: string,
    password: string,
    role: UserRole
  ) => ActionResult;
  logoutUser: () => void;
  setActivePage: (page: PageId) => void;
  canAccessPage: (page: PageId) => boolean;
  toggleKeeperInvoicePermission: () => void;
  toggleLargeTextMode: () => void;
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: () => void;
  openAddProductModal: () => void;
  openEditProductModal: (product: Product) => void;
  closeProductModal: () => void;
  openInvoiceModal: () => void;
  closeInvoiceModal: () => void;
  openAdjustModal: (type?: AdjustmentMode, sku?: string) => void;
  closeAdjustModal: () => void;
  openInvoiceDetail: (invoice: Invoice) => void;
  closeInvoiceDetail: () => void;
  openAuthModal: (tab?: 'login' | 'register') => void;
  closeAuthModal: () => void;
  openQuickSearch: () => void;
  closeQuickSearch: () => void;
  saveProduct: (product: Product, originalSku?: string) => ActionResult;
  adjustStock: (sku: string, mode: AdjustmentMode, qty: number, note: string) => ActionResult;
  createInvoice: (payload: CreateInvoicePayload) => ActionResult;
  exportCSV: () => void;
  resetDemoData: () => void;
}

const StockPilotContext = createContext<StockPilotContextValue | null>(null);

export const StockPilotProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() =>
    readStorage<Product[]>(STORAGE_KEYS.products, SEED_PRODUCTS)
  );
  const [invoices, setInvoices] = useState<Invoice[]>(() =>
    readStorage<Invoice[]>(STORAGE_KEYS.invoices, SEED_INVOICES)
  );
  const [ledger, setLedger] = useState<LedgerEntry[]>(() =>
    readStorage<LedgerEntry[]>(STORAGE_KEYS.ledger, SEED_LEDGER)
  );
  const [users, setUsers] = useState<UserAccount[]>(() =>
    readStorage<UserAccount[]>(STORAGE_KEYS.users, SEED_USERS)
  );
  const [currentUserId, setCurrentUserId] = useState<string | null>(() =>
    readStorage<string | null>(STORAGE_KEYS.currentUserId, SEED_USERS[0].id)
  );
  const [keeperCanInvoice, setKeeperCanInvoice] = useState<boolean>(() =>
    readStorage<boolean>(STORAGE_KEYS.keeperCanInvoice, true)
  );
  const [largeTextMode, setLargeTextMode] = useState<boolean>(() =>
    readStorage<boolean>(STORAGE_KEYS.highReadability, false)
  );
  const [activePage, setActivePageState] = useState<PageId>('dashboard');

  const initialUser = useMemo(
    () => users.find((u) => u.id === currentUserId) ?? users[0] ?? null,
    [users, currentUserId]
  );

  const [toast, setToast] = useState<ToastMessage | null>(() =>
    initialUser
      ? {
          id: Date.now(),
          text: `Signed in as ${initialUser.name} (${ROLES[initialUser.role].label})`,
          tone: 'success',
        }
      : null
  );

  const [modals, setModals] = useState<ModalState>({
    productOpen: false,
    editingProduct: null,
    invoiceOpen: false,
    adjustOpen: false,
    adjustDefaultType: 'in',
    adjustDefaultSku: '',
    viewingInvoice: null,
    authOpen: false,
    authTab: 'login',
    quickSearchOpen: false,
  });

  const currentUser = useMemo(
    () => users.find((u) => u.id === currentUserId) ?? null,
    [users, currentUserId]
  );

  const role: UserRole = currentUser?.role ?? 'sales';

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
    } catch {
      // ignore
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.invoices, JSON.stringify(invoices));
    } catch {
      // ignore
    }
  }, [invoices]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ledger, JSON.stringify(ledger));
    } catch {
      // ignore
    }
  }, [ledger]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
    } catch {
      // ignore
    }
  }, [users]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.currentUserId, JSON.stringify(currentUserId));
    } catch {
      // ignore
    }
  }, [currentUserId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.keeperCanInvoice, JSON.stringify(keeperCanInvoice));
    } catch {
      // ignore
    }
  }, [keeperCanInvoice]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.highReadability, JSON.stringify(largeTextMode));
    } catch {
      // ignore
    }
    document.documentElement.style.fontSize = largeTextMode ? '17px' : '15px';
  }, [largeTextMode]);

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    const id = Date.now();
    setToast({ id, text, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast((prev) => (prev?.id === toast.id ? null : prev));
    }, 3800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const dismissToast = useCallback(() => setToast(null), []);

  const permissions = useMemo<RolePermissions>(() => {
    if (!currentUser) {
      return {
        canViewInventory: false,
        canManageProducts: false,
        canReceiveStock: false,
        canAdjustStock: false,
        canCreateInvoice: false,
        canViewAllInvoices: false,
        canViewReports: false,
        canManageUsers: false,
        canViewLedger: false,
        canViewPurchases: false,
      };
    }
    if (role === 'owner') {
      return {
        canViewInventory: true,
        canManageProducts: true,
        canReceiveStock: true,
        canAdjustStock: true,
        canCreateInvoice: true,
        canViewAllInvoices: true,
        canViewReports: true,
        canManageUsers: true,
        canViewLedger: true,
        canViewPurchases: true,
      };
    }
    if (role === 'keeper') {
      return {
        canViewInventory: true,
        canManageProducts: true,
        canReceiveStock: true,
        canAdjustStock: true,
        canCreateInvoice: keeperCanInvoice,
        canViewAllInvoices: true,
        canViewReports: false,
        canManageUsers: false,
        canViewLedger: true,
        canViewPurchases: true,
      };
    }
    return {
      canViewInventory: true,
      canManageProducts: false,
      canReceiveStock: false,
      canAdjustStock: false,
      canCreateInvoice: true,
      canViewAllInvoices: false,
      canViewReports: false,
      canManageUsers: false,
      canViewLedger: false,
      canViewPurchases: false,
    };
  }, [currentUser, role, keeperCanInvoice]);

  const canAccessPage = useCallback(
    (page: PageId): boolean => {
      if (!currentUser) return false;
      switch (page) {
        case 'dashboard':
        case 'inventory':
        case 'invoices':
          return true;
        case 'movements':
          return permissions.canViewLedger;
        case 'purchases':
          return permissions.canViewPurchases;
        case 'users':
          return permissions.canManageUsers;
        case 'reports':
          return permissions.canViewReports;
        default:
          return false;
      }
    },
    [currentUser, permissions]
  );

  const setActivePage = useCallback(
    (page: PageId) => {
      if (!canAccessPage(page)) {
        showToast('Your current role does not have access to that section.', 'error');
        setActivePageState('dashboard');
        return;
      }
      setActivePageState(page);
    },
    [canAccessPage, showToast]
  );

  const setRole = useCallback(
    (nextRole: UserRole) => {
      const matchingUser = users.find((u) => u.role === nextRole) ?? SEED_USERS[0];
      setCurrentUserId(matchingUser.id);
      showToast(`Signed in as ${matchingUser.name} (${ROLES[nextRole].label})`, 'success');
    },
    [users, showToast]
  );

  const loginUser = useCallback(
    (email: string, password: string): ActionResult => {
      const normalized = email.trim().toLowerCase();
      const found = users.find((u) => u.email.toLowerCase() === normalized);
      if (!found || found.password !== password) {
        return { ok: false, message: 'Invalid email or password. Please check and try again.' };
      }
      setCurrentUserId(found.id);
      setActivePageState('dashboard');
      showToast(`Signed in as ${found.name} (${ROLES[found.role].label})`, 'success');
      return { ok: true, message: 'Signed in successfully.' };
    },
    [users, showToast]
  );

  const registerUser = useCallback(
    (name: string, email: string, password: string, nextRole: UserRole): ActionResult => {
      const cleanName = name.trim();
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanName || !cleanEmail || !password.trim()) {
        return { ok: false, message: 'Please fill in your name, email, and password.' };
      }
      if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
        return { ok: false, message: 'An account with this email is already registered.' };
      }
      const created: UserAccount = {
        id: `usr-${Date.now()}`,
        name: cleanName,
        email: cleanEmail,
        password,
        role: nextRole,
      };
      setUsers((prev) => [created, ...prev]);
      setCurrentUserId(created.id);
      setActivePageState('dashboard');
      showToast(
        `Registered and signed in as ${created.name} (${ROLES[created.role].label})`,
        'success'
      );
      return { ok: true, message: 'Account registered.' };
    },
    [users, showToast]
  );

  const logoutUser = useCallback(() => {
    setCurrentUserId(null);
    showToast('Signed out of StockPilot.', 'info');
  }, [showToast]);

  useEffect(() => {
    if (currentUser && !canAccessPage(activePage)) {
      setActivePageState('dashboard');
    }
  }, [currentUser, activePage, canAccessPage]);

  const visibleInvoices = useMemo(() => {
    if (permissions.canViewAllInvoices) return invoices;
    return invoices.filter(
      (inv) => inv.byRole === role || (currentUser && inv.by === currentUser.name)
    );
  }, [invoices, permissions.canViewAllInvoices, role, currentUser]);

  const toggleKeeperInvoicePermission = useCallback(() => {
    if (role !== 'owner') {
      showToast('Only the Owner / Admin can change team permissions.', 'error');
      return;
    }
    setKeeperCanInvoice((prev) => {
      const next = !prev;
      showToast(
        next
          ? 'Store Keeper can now create sales invoices.'
          : 'Store Keeper invoice creation turned off.',
        'success'
      );
      return next;
    });
  }, [role, showToast]);

  const toggleLargeTextMode = useCallback(() => {
    setLargeTextMode((prev) => {
      const next = !prev;
      showToast(next ? 'Larger text enabled.' : 'Standard text size restored.', 'info');
      return next;
    });
  }, [showToast]);

  const openAddProductModal = useCallback(() => {
    if (!permissions.canManageProducts) {
      showToast('Your role cannot add or edit products.', 'error');
      return;
    }
    setModals((prev) => ({ ...prev, productOpen: true, editingProduct: null }));
  }, [permissions.canManageProducts, showToast]);

  const openEditProductModal = useCallback(
    (product: Product) => {
      if (!permissions.canManageProducts) {
        showToast('Your role cannot edit products.', 'error');
        return;
      }
      setModals((prev) => ({ ...prev, productOpen: true, editingProduct: product }));
    },
    [permissions.canManageProducts, showToast]
  );

  const closeProductModal = useCallback(() => {
    setModals((prev) => ({ ...prev, productOpen: false, editingProduct: null }));
  }, []);

  const openInvoiceModal = useCallback(() => {
    if (!permissions.canCreateInvoice) {
      showToast('Your role is not permitted to create sales invoices.', 'error');
      return;
    }
    setModals((prev) => ({ ...prev, invoiceOpen: true }));
  }, [permissions.canCreateInvoice, showToast]);

  const closeInvoiceModal = useCallback(() => {
    setModals((prev) => ({ ...prev, invoiceOpen: false }));
  }, []);

  const openAdjustModal = useCallback(
    (type: AdjustmentMode = 'in', sku: string = '') => {
      if (!permissions.canAdjustStock) {
        showToast('Your role cannot modify stock levels.', 'error');
        return;
      }
      setModals((prev) => ({
        ...prev,
        adjustOpen: true,
        adjustDefaultType: type,
        adjustDefaultSku: sku,
      }));
    },
    [permissions.canAdjustStock, showToast]
  );

  const closeAdjustModal = useCallback(() => {
    setModals((prev) => ({ ...prev, adjustOpen: false }));
  }, []);

  const openInvoiceDetail = useCallback((invoice: Invoice) => {
    setModals((prev) => ({ ...prev, viewingInvoice: invoice }));
  }, []);

  const closeInvoiceDetail = useCallback(() => {
    setModals((prev) => ({ ...prev, viewingInvoice: null }));
  }, []);

  const openAuthModal = useCallback((tab: 'login' | 'register' = 'login') => {
    setModals((prev) => ({ ...prev, authOpen: true, authTab: tab }));
  }, []);

  const closeAuthModal = useCallback(() => {
    setModals((prev) => ({ ...prev, authOpen: false }));
  }, []);

  const openQuickSearch = useCallback(() => {
    setModals((prev) => ({ ...prev, quickSearchOpen: true }));
  }, []);

  const closeQuickSearch = useCallback(() => {
    setModals((prev) => ({ ...prev, quickSearchOpen: false }));
  }, []);

  const saveProduct = useCallback(
    (product: Product, originalSku?: string): ActionResult => {
      if (!permissions.canManageProducts) {
        return { ok: false, message: 'Your role cannot save products.' };
      }

      const trimmedSku = product.sku.trim();
      const trimmedName = product.name.trim();
      if (!trimmedName || !trimmedSku) {
        return { ok: false, message: 'Product name and SKU code are required.' };
      }

      if (originalSku) {
        const duplicate = products.some(
          (p) =>
            p.sku.toLowerCase() === trimmedSku.toLowerCase() &&
            p.sku.toLowerCase() !== originalSku.toLowerCase()
        );
        if (duplicate) {
          return { ok: false, message: `SKU "${trimmedSku}" already exists.` };
        }
        setProducts((prev) =>
          prev.map((p) =>
            p.sku === originalSku ? { ...product, name: trimmedName, sku: trimmedSku } : p
          )
        );
        showToast(`Updated "${trimmedName}".`, 'success');
        return { ok: true, message: 'Product updated.' };
      }

      const duplicate = products.some((p) => p.sku.toLowerCase() === trimmedSku.toLowerCase());
      if (duplicate) {
        return { ok: false, message: `SKU "${trimmedSku}" already exists.` };
      }

      const newProduct: Product = {
        ...product,
        name: trimmedName,
        sku: trimmedSku,
        barcode: product.barcode.trim(),
      };

      setProducts((prev) => [newProduct, ...prev]);

      if (newProduct.qty > 0) {
        const entry: LedgerEntry = {
          id: `led-${Date.now()}`,
          name: newProduct.name,
          sku: newProduct.sku,
          type: 'in',
          qty: newProduct.qty,
          delta: newProduct.qty,
          note: 'Opening stock',
          user: currentUser?.name ?? ROLES[role].label,
          time: formatTimestamp(),
        };
        setLedger((prev) => [entry, ...prev]);
      }

      showToast(`Added "${newProduct.name}" to inventory.`, 'success');
      return { ok: true, message: 'Product added.' };
    },
    [permissions.canManageProducts, products, currentUser, role, showToast]
  );

  const adjustStock = useCallback(
    (sku: string, mode: AdjustmentMode, qty: number, note: string): ActionResult => {
      if (!permissions.canAdjustStock) {
        return { ok: false, message: 'Your role cannot adjust stock.' };
      }

      const target = products.find((p) => p.sku === sku);
      if (!target) {
        return { ok: false, message: 'Selected product could not be found.' };
      }

      const amount = Number(qty);
      if (Number.isNaN(amount) || amount < 0) {
        return { ok: false, message: 'Quantity cannot be negative.' };
      }
      if ((mode === 'in' || mode === 'out') && amount === 0) {
        return { ok: false, message: 'Please enter a quantity greater than zero.' };
      }
      if (mode === 'out' && amount > target.qty) {
        return {
          ok: false,
          message: `Cannot issue ${amount} ${target.unit}. Only ${target.qty} available.`,
        };
      }
      if (!note.trim()) {
        return { ok: false, message: 'Please enter a reason or reference note.' };
      }

      const oldQty = target.qty;
      const nextQty = mode === 'in' ? oldQty + amount : mode === 'out' ? oldQty - amount : amount;
      const diff = nextQty - oldQty;

      setProducts((prev) => prev.map((p) => (p.sku === sku ? { ...p, qty: nextQty } : p)));

      const entry: LedgerEntry = {
        id: `led-${Date.now()}`,
        name: target.name,
        sku: target.sku,
        type: mode === 'in' ? 'in' : 'adjust',
        qty: mode === 'set' ? Math.abs(diff) : amount,
        delta: diff,
        note:
          mode === 'set'
            ? `${note.trim()} (count corrected from ${oldQty} to ${nextQty})`
            : note.trim(),
        user: currentUser?.name ?? ROLES[role].label,
        time: formatTimestamp(),
      };
      setLedger((prev) => [entry, ...prev]);

      showToast(`Stock updated for ${target.name} (${nextQty} ${target.unit}).`, 'success');
      return { ok: true, message: 'Stock updated.' };
    },
    [permissions.canAdjustStock, products, currentUser, role, showToast]
  );

  const createInvoice = useCallback(
    (payload: CreateInvoicePayload): ActionResult => {
      if (!permissions.canCreateInvoice) {
        return { ok: false, message: 'Your role cannot create sales invoices.' };
      }

      if (!payload.customer.trim()) {
        return { ok: false, message: 'Please enter the customer name.' };
      }
      if (payload.lines.length === 0) {
        return { ok: false, message: 'Please add at least one product line.' };
      }

      const requestedTotals: Record<string, number> = {};
      for (let idx = 0; idx < payload.lines.length; idx++) {
        const line = payload.lines[idx];
        if (!line.sku) {
          return { ok: false, message: `Item ${idx + 1}: Please choose a product.` };
        }
        if (line.qty <= 0 || Number.isNaN(line.qty)) {
          return { ok: false, message: `Item ${idx + 1}: Quantity must be at least 1.` };
        }
        if (line.rate < 0 || Number.isNaN(line.rate)) {
          return { ok: false, message: `Item ${idx + 1}: Price cannot be negative.` };
        }
        requestedTotals[line.sku] = (requestedTotals[line.sku] || 0) + line.qty;
      }

      for (const [sku, neededQty] of Object.entries(requestedTotals)) {
        const product = products.find((p) => p.sku === sku);
        if (!product) {
          return { ok: false, message: `Product ${sku} was not found.` };
        }
        if (neededQty > product.qty) {
          return {
            ok: false,
            message: `${product.name}: requested ${neededQty} ${product.unit}, but only ${product.qty} available.`,
          };
        }
      }

      const invoiceLines: InvoiceLine[] = payload.lines.map((line) => {
        const product = products.find((p) => p.sku === line.sku)!;
        return {
          sku: product.sku,
          name: product.name,
          unit: product.unit,
          qty: line.qty,
          rate: line.rate,
          amount: line.qty * line.rate,
        };
      });

      const subtotal = invoiceLines.reduce((sum, l) => sum + l.amount, 0);
      const safeTaxRate = Math.max(0, Math.min(100, Number(payload.taxRate) || 0));
      const tax = subtotal * (safeTaxRate / 100);
      const total = subtotal + tax;
      const invoiceNo = `INV-${String(Date.now()).slice(-6)}`;
      const timestamp = formatTimestamp();
      const userLabel = currentUser?.name ?? ROLES[role].label;

      setProducts((prev) =>
        prev.map((p) => {
          const deducted = requestedTotals[p.sku];
          if (!deducted) return p;
          return { ...p, qty: p.qty - deducted };
        })
      );

      const newLedgerEntries: LedgerEntry[] = invoiceLines.map((line, index) => ({
        id: `led-${Date.now()}-${index}`,
        name: line.name,
        sku: line.sku,
        type: 'sale',
        qty: line.qty,
        delta: -line.qty,
        note: `Invoice ${invoiceNo}`,
        user: userLabel,
        time: timestamp,
      }));
      setLedger((prev) => [...newLedgerEntries, ...prev]);

      const newInvoice: Invoice = {
        no: invoiceNo,
        date: payload.date,
        customer: payload.customer.trim(),
        phone: payload.phone.trim(),
        payment: payload.payment,
        by: userLabel,
        byRole: role,
        lines: invoiceLines,
        subtotal,
        taxRate: safeTaxRate,
        tax,
        total,
      };
      setInvoices((prev) => [newInvoice, ...prev]);

      showToast(`Invoice ${invoiceNo} saved and stock updated.`, 'success');
      return { ok: true, message: `Invoice ${invoiceNo} created.` };
    },
    [permissions.canCreateInvoice, products, currentUser, role, showToast]
  );

  const exportCSV = useCallback(() => {
    exportProductsToCSV(products);
    showToast('Inventory CSV downloaded to your device.', 'success');
  }, [products, showToast]);

  const resetDemoData = useCallback(() => {
    if (role !== 'owner') {
      showToast('Only Owner / Admin can restore sample data.', 'error');
      return;
    }
    setProducts(SEED_PRODUCTS);
    setInvoices(SEED_INVOICES);
    setLedger(SEED_LEDGER);
    setUsers(SEED_USERS);
    setCurrentUserId(SEED_USERS[0].id);
    setKeeperCanInvoice(true);
    showToast('Sample inventory, users, and invoices restored.', 'success');
  }, [role, showToast]);

  const value = useMemo<StockPilotContextValue>(
    () => ({
      products,
      invoices,
      visibleInvoices,
      ledger,
      users,
      currentUser,
      role,
      roleMeta: ROLES[role],
      permissions,
      keeperCanInvoice,
      largeTextMode,
      activePage,
      toast,
      modals,
      setRole,
      loginUser,
      registerUser,
      logoutUser,
      setActivePage,
      canAccessPage,
      toggleKeeperInvoicePermission,
      toggleLargeTextMode,
      showToast,
      dismissToast,
      openAddProductModal,
      openEditProductModal,
      closeProductModal,
      openInvoiceModal,
      closeInvoiceModal,
      openAdjustModal,
      closeAdjustModal,
      openInvoiceDetail,
      closeInvoiceDetail,
      openAuthModal,
      closeAuthModal,
      openQuickSearch,
      closeQuickSearch,
      saveProduct,
      adjustStock,
      createInvoice,
      exportCSV,
      resetDemoData,
    }),
    [
      products,
      invoices,
      visibleInvoices,
      ledger,
      users,
      currentUser,
      role,
      permissions,
      keeperCanInvoice,
      largeTextMode,
      activePage,
      toast,
      modals,
      setRole,
      loginUser,
      registerUser,
      logoutUser,
      setActivePage,
      canAccessPage,
      toggleKeeperInvoicePermission,
      toggleLargeTextMode,
      showToast,
      dismissToast,
      openAddProductModal,
      openEditProductModal,
      closeProductModal,
      openInvoiceModal,
      closeInvoiceModal,
      openAdjustModal,
      closeAdjustModal,
      openInvoiceDetail,
      closeInvoiceDetail,
      openAuthModal,
      closeAuthModal,
      openQuickSearch,
      closeQuickSearch,
      saveProduct,
      adjustStock,
      createInvoice,
      exportCSV,
      resetDemoData,
    ]
  );

  return <StockPilotContext.Provider value={value}>{children}</StockPilotContext.Provider>;
};

export function useStockPilot(): StockPilotContextValue {
  const ctx = useContext(StockPilotContext);
  if (!ctx) {
    throw new Error('useStockPilot must be used within a StockPilotProvider');
  }
  return ctx;
}
