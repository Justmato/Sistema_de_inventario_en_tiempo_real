import { clsx, type ClassValue } from 'clsx';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(value);
}

export function formatNumber(value: number, decimals = 0) {
  return new Intl.NumberFormat('es-MX', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatDate(date: string | Date) {
  return format(new Date(date), 'dd MMM yyyy HH:mm', { locale: es });
}

export function formatDateShort(date: string | Date) {
  return format(new Date(date), 'dd/MM/yyyy', { locale: es });
}

export const movementLabels: Record<string, string> = {
  in: 'Entrada',
  out: 'Salida',
  transfer: 'Transferencia',
  adjustment: 'Ajuste',
};

export const movementColors: Record<string, string> = {
  in: 'badge-success',
  out: 'badge-danger',
  transfer: 'badge-info',
  adjustment: 'badge-warning',
};

export const roleLabels: Record<string, string> = {
  admin: 'Administrador',
  manager: 'Gerente',
  operator: 'Operador',
  viewer: 'Consulta',
};

export function downloadWithAuth(url: string, filename: string) {
  const token = localStorage.getItem('token');
  fetch(url, { headers: { Authorization: `Bearer ${token}` } })
    .then((res) => res.blob())
    .then((blob) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      a.click();
      URL.revokeObjectURL(a.href);
    });
}
