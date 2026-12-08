import type { Product, StockStatus } from '../types/stockpilot';

export function formatMoney(amount: number): string {
  return (
    '₹' +
    Number(amount || 0).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

export function getStockStatus(product: Pick<Product, 'qty' | 'reorder'>): StockStatus {
  if (product.qty <= 0) return 'out';
  if (product.qty <= product.reorder) return 'low';
  return 'in';
}

export function formatTimestamp(date: Date = new Date()): string {
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function exportProductsToCSV(products: Product[]): void {
  const headers = [
    'Product',
    'SKU',
    'Barcode',
    'Category',
    'Quantity',
    'Unit',
    'Reorder Level',
    'Unit Cost',
    'Selling Price',
  ];
  const rows = [
    headers,
    ...products.map((p) => [
      p.name,
      p.sku,
      p.barcode,
      p.category,
      p.qty,
      p.unit,
      p.reorder,
      p.cost,
      p.price,
    ]),
  ];

  const csv = rows
    .map((row) =>
      row.map((val) => `"${String(val ?? '').replace(/"/g, '""')}"`).join(',')
    )
    .join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'stockpilot-inventory.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
