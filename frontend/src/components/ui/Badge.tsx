import { movementColors } from '@/lib/utils';

export function MovementBadge({ type }: { type: string }) {
  const labels: Record<string, string> = {
    in: 'Entrada', out: 'Salida', transfer: 'Transferencia', adjustment: 'Ajuste',
  };
  return <span className={movementColors[type] || 'badge-info'}>{labels[type] || type}</span>;
}

export function StockBadge({ quantity, minStock }: { quantity: number; minStock: number }) {
  if (quantity <= 0) return <span className="badge-danger">Sin stock</span>;
  if (quantity <= minStock) return <span className="badge-warning">Stock bajo</span>;
  return <span className="badge-success">Normal</span>;
}
