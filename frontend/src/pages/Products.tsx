import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Filter, FileSpreadsheet } from 'lucide-react';
import toast from 'react-hot-toast';
import { productsApi } from '@/lib/api';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Table, Thead, Tbody, Tr, Th, Td, EmptyState } from '@/components/ui/Table';
import { StockBadge } from '@/components/ui/Badge';
import { formatCurrency, formatNumber } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import type { Product, Paginated } from '@/types';
import { Link } from 'react-router-dom';

export default function Products() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [lowStock, setLowStock] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ sku: '', name: '', barcode: '', category: '', cost: 0, salePrice: 0, minStock: 10, unit: 'unidad' });
  const { hasRole } = useAuthStore();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['products', search, category, lowStock],
    queryFn: () =>
      productsApi.list({ search, category, lowStock, page: 1, limit: 50 }).then(
        (r) => r.data as Paginated<Product & { totalStock: number }>,
      ),
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => productsApi.categories().then((r) => r.data as string[]),
  });

  const createMutation = useMutation({
    mutationFn: (data: typeof form) => productsApi.create(data),
    onSuccess: () => {
      toast.success('Producto creado');
      qc.invalidateQueries({ queryKey: ['products'] });
      setModalOpen(false);
    },
    onError: () => toast.error('Error al crear producto'),
  });

  return (
    <>
      <Header title="Productos" subtitle="Catálogo de productos y niveles de stock" />
      <div className="p-8 space-y-6">
        <div className="flex flex-wrap gap-4 items-center justify-between">
          <div className="flex flex-wrap gap-3 flex-1">
            <div className="relative flex-1 min-w-[200px] max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-400" />
              <input
                className="input pl-10"
                placeholder="Buscar por nombre, SKU o código..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select className="input w-auto" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">Todas las categorías</option>
              {(categories || []).map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <Button
              variant={lowStock ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setLowStock(!lowStock)}
            >
              <Filter className="w-4 h-4" /> Stock bajo
            </Button>
          </div>
          {hasRole('admin', 'manager') && (
            <Button onClick={() => setModalOpen(true)}><Plus className="w-4 h-4" /> Nuevo producto</Button>
          )}
        </div>

        <Card className="p-0 overflow-hidden">
          <Table>
            <Thead>
              <Th>SKU</Th>
              <Th>Producto</Th>
              <Th>Categoría</Th>
              <Th>Stock total</Th>
              <Th>Estado</Th>
              <Th>Costo</Th>
              <Th>Precio</Th>
              <Th></Th>
            </Thead>
            <Tbody>
              {isLoading ? (
                <EmptyState message="Cargando..." />
              ) : (data?.data || []).length === 0 ? (
                <EmptyState message="No se encontraron productos" />
              ) : (
                (data?.data || []).map((p) => (
                  <Tr key={p.id}>
                    <Td className="font-mono text-xs">{p.sku}</Td>
                    <Td>
                      <p className="font-medium">{p.name}</p>
                      {p.barcode && <p className="text-xs text-brand-400">{p.barcode}</p>}
                    </Td>
                    <Td>{p.category || '—'}</Td>
                    <Td className="font-semibold">{formatNumber(p.totalStock || 0)}</Td>
                    <Td><StockBadge quantity={p.totalStock || 0} minStock={p.minStock} /></Td>
                    <Td>{formatCurrency(p.cost)}</Td>
                    <Td>{formatCurrency(p.salePrice)}</Td>
                    <Td>
                      <Link to={`/kardex/${p.id}`} className="text-accent text-sm hover:underline flex items-center gap-1">
                        <FileSpreadsheet className="w-3.5 h-3.5" /> Kardex
                      </Link>
                    </Td>
                  </Tr>
                ))
              )}
            </Tbody>
          </Table>
        </Card>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Nuevo producto">
        <form
          onSubmit={(e) => { e.preventDefault(); createMutation.mutate(form); }}
          className="space-y-4"
        >
          <div className="grid grid-cols-2 gap-4">
            <Input label="SKU" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} required />
            <Input label="Código de barras" value={form.barcode} onChange={(e) => setForm({ ...form, barcode: e.target.value })} />
          </div>
          <Input label="Nombre" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Categoría" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            <Input label="Unidad" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <Input label="Costo" type="number" value={form.cost} onChange={(e) => setForm({ ...form, cost: +e.target.value })} />
            <Input label="Precio venta" type="number" value={form.salePrice} onChange={(e) => setForm({ ...form, salePrice: +e.target.value })} />
            <Input label="Stock mínimo" type="number" value={form.minStock} onChange={(e) => setForm({ ...form, minStock: +e.target.value })} />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>Cancelar</Button>
            <Button type="submit" loading={createMutation.isPending}>Crear producto</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
