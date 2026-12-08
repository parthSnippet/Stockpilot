export type UserRole = 'owner' | 'keeper' | 'sales';

export type PageId =
  | 'dashboard'
  | 'inventory'
  | 'invoices'
  | 'movements'
  | 'purchases'
  | 'users'
  | 'reports';

export type StockStatus = 'in' | 'low' | 'out';

export type ProductCategory =
  | 'Electronics'
  | 'Office supplies'
  | 'Packaging'
  | 'Hardware';

export type ProductUnit = 'pcs' | 'box' | 'kg' | 'litre' | 'pack' | 'roll' | 'pair';

export interface Product {
  name: string;
  sku: string;
  barcode: string;
  category: ProductCategory;
  unit: ProductUnit;
  qty: number;
  reorder: number;
  cost: number;
  price: number;
}

export interface InvoiceLine {
  sku: string;
  name: string;
  unit: ProductUnit;
  qty: number;
  rate: number;
  amount: number;
}

export type PaymentMethod = 'Cash' | 'UPI' | 'Bank transfer' | 'Credit';

export interface Invoice {
  no: string;
  date: string;
  customer: string;
  phone: string;
  payment: PaymentMethod;
  by: string;
  byRole: UserRole;
  lines: InvoiceLine[];
  subtotal: number;
  taxRate: number;
  tax: number;
  total: number;
}

export type LedgerMovementType = 'in' | 'sale' | 'adjust';

export interface LedgerEntry {
  id: string;
  name: string;
  sku: string;
  type: LedgerMovementType;
  qty: number;
  delta: number;
  note: string;
  user: string;
  time: string;
}

export type AdjustmentMode = 'in' | 'out' | 'set';

export interface RoleMetadata {
  id: UserRole;
  label: string;
  shortCode: string;
  personName: string;
  description: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface RolePermissions {
  canViewInventory: boolean;
  canManageProducts: boolean;
  canReceiveStock: boolean;
  canAdjustStock: boolean;
  canCreateInvoice: boolean;
  canViewAllInvoices: boolean;
  canViewReports: boolean;
  canManageUsers: boolean;
  canViewLedger: boolean;
  canViewPurchases: boolean;
}
