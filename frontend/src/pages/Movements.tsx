import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Download, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import { movementsApi, warehousesApi, productsApi } from '@/lib/api';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { Table, Thead, Tbody, Tr, Th, Td, EmptyState } from '@/components/ui/Table';
import { MovementBadge } from '@/components/ui/Badge';
import { formatDate, formatNumber, downloadWithAuth } from '@/lib/utils';
import { exportUrl } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import type { StockMovement, Paginated, MovementType } from '@/types';

export default function Movements() {
  const [filters, setFilters] = useState({ type: '', warehouseId: '', search: '', from: '', to: '' });
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    type: 'in' as MovementType,
    productId: '',
    warehouseId: '',
    targetWarehouseId: '',
    quantity: 1,
    reference: '',
    notes: '',
    barcode: '',
  });
  const { hasRole } = useAuthStore();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['movements', filters],
    queryFn: () =>
      movementsApi.list({ ...filters, page: 1, limit: 100 }).then(
        (r) => r.data as Paginated<StockMovement>,
      ),
  });

  const { data: warehouses } = useQuery({
    queryKey: ['warehouses'],
    queryFn: () => warehousesApi.list().then((r) => r.data),
  });

  const { data: products } = useQuery({
    queryKey: ['products', 'all'],
    queryFn: () => productsApi.list({ limit: 200 }).then((r) => r.data.data),
  });

  const createMutation = useMutation({
    mutationFn: (data: typeof form) => movementsApi.create(data),
    onSuccess: () => {
      toast.success('Movimiento registrado');
      qc.invalidateQueries({ queryKey: ['movements'] });
      setModalOpen(false);
    },
    onError: (err: { response?: { data?: { message?: string | string[] } } }) => {
      const msg = err.response?.data?.message;
      toast.error(Array.isArray(msg) ? msg[0] : msg || 'Error al registrar movimiento');
    },
  });

  return (
    <>
      <Header title="Movimientos" subtitle="Historial completo de entradas, salidas y transferencias" />
      <div className="p-8 space-y-6">
        <div className="flex flex-wrap gap-3 justify-between">
          <div className="flex flex-wrap gap-3">
            <select
              className="input w-auto"
              value={filters.type}
              onChange={(e) => setFilters({ ...filters, type: e.target.value })}
            >
              <option value="">Todos los tipos</option>
              <option value="in">Entrada</option>
              <option value="out">Salida</option>
              <option value="transfer">Transferencia</option>
              <option value="adjustment">Ajuste</option>
            </select>
            <select
              className="input w-auto"
              value={filters.warehouseId}
              onChange={(e) => setFilters({ ...filters, warehouseId: e.target.value })}
            >
              <option value="">Todos los almacenes</option>
              {(warehouses || []).map((w: { id: string; name: string }) => (
                <option key={w.id} value={w.id}>{w.name}</option>
              ))}
            </select>
            <Input
              placeholder="Buscar..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="w-48"
            />
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => downloadWithAuth(exportUrl.movementsExcel(filters as Record<string, string>), 'movimientos.xlsx')}>
              <Download className="w-4 h-4" /> Excel
            </Button>
            <Button variant="secondary" size="sm" onClick={() => downloadWithAuth(exportUrl.movementsPdf(filters as Record<string, string>), 'movimientos.pdf')}>
              <FileText className="w-4 h-4" /> PDF
            </Button>
            {hasRole('admin', 'manager', 'operator') && (
              <Button onClick={() => setModalOpen(true)}><Plus className="w-4 h-4" /> Nuevo movimiento</Button>
            )}
          </div>
        </div>

        <Card className="p-0 overflow-hidden">
          <Table>
            <Thead>
              <Th>Fecha</Th>
              <Th>Tipo</Th>
              <Th>Producto</Th>
              <Th>Almacén</Th>
              <Th>Cantidad</Th>
              <Th>Stock</Th>
              <Th>Referencia</Th>
              <Th>Usuario</Th>
            </Thead>
            <Tbody>
              {isLoading ? (
                <EmptyState message="Cargando..." />
              ) : (data?.data || []).length === 0 ? (
                <EmptyState message="Sin movimientos" />
              ) : (
                (data?.data || []).map((m) => (
                  <Tr key={m.id}>
                    <Td className="text-brand-500 text-xs">{formatDate(m.createdAt)}</Td>
                    <Td><MovementBadge type={m.type} /></Td>
                    <Td>
                      <p className="font-medium">{m.product?.name}</p>
                      <p className="text-xs text-brand-400">{m.product?.sku}</p>
                    </Td>
                    <Td>{m.warehouse?.name}</Td>
                    <Td className="font-semibold">{formatNumber(m.quantity)}</Td>
                    <Td className="text-xs">{formatNumber(m.previousStock)} → {formatNumber(m.newStock)}</Td>
                    <Td>{m.reference || '—'}</Td>
                    <Td>{m.user ? `${m.user.firstName} ${m.user.lastName}` : '—'}</Td>
                  </Tr>
                ))
              )}
            </Tbody>
          </Table>
        </Card>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Registrar movimiento" size="lg">
        <form onSubmit={(e) => { e.preventDefault(); createMutation.mutate(form); }} className="space-y-4">
          <Select
            label="Tipo de movimiento"
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value as MovementType })}
            options={[
              { value: 'in', label: 'Entrada' },
              { value: 'out', label: 'Salida' },
              { value: 'transfer', label: 'Transferencia' },
              { value: 'adjustment', label: 'Ajuste de inventario' },
            ]}
          />
          <Select
            label="Producto"
            value={form.productId}
            onChange={(e) => setForm({ ...form, productId: e.target.value })}
            options={[
              { value: '', label: 'Seleccionar producto...' },
              ...(products || []).map((p: { id: string; name: string; sku: string }) => ({
                value: p.id,
                label: `${p.sku} — ${p.name}`,
              })),
            ]}
          />
          <Select
            label="Almacén"
            value={form.warehouseId}
            onChange={(e) => setForm({ ...form, warehouseId: e.target.value })}
            options={[
              { value: '', label: 'Seleccionar almacén...' },
              ...(warehouses || []).map((w: { id: string; name: string }) => ({
                value: w.id,
                label: w.name,
              })),
            ]}
          />
          {form.type === 'transfer' && (
            <Select
              label="Almacén destino"
              value={form.targetWarehouseId}
              onChange={(e) => setForm({ ...form, targetWarehouseId: e.target.value })}
              options={[
                { value: '', label: 'Seleccionar destino...' },
                ...(warehouses || []).map((w: { id: string; name: string }) => ({
                  value: w.id,
                  label: w.name,
                })),
              ]}
            />
          )}
          <Input
            label="Cantidad"
            type="number"
            min={0.0001}
            step="any"
            value={form.quantity}
            onChange={(e) => setForm({ ...form, quantity: +e.target.value })}
            required
          />
          <Input label="Referencia" value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} />
          <Input label="Notas" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>Cancelar</Button>
            <Button type="submit" loading={createMutation.isPending}>Registrar</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
