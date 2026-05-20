import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { stockApi, warehousesApi } from '@/lib/api';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/ui/Card';
import { Table, Thead, Tbody, Tr, Th, Td, EmptyState } from '@/components/ui/Table';
import { StockBadge } from '@/components/ui/Badge';
import { formatNumber } from '@/lib/utils';
import type { StockLevel } from '@/types';

export default function Stock() {
  const [warehouseId, setWarehouseId] = useState('');
  const [lowStock, setLowStock] = useState(false);

  const { data: warehouses } = useQuery({
    queryKey: ['warehouses'],
    queryFn: () => warehousesApi.list().then((r) => r.data),
  });

  const { data: stock, isLoading } = useQuery({
    queryKey: ['stock', warehouseId, lowStock],
    queryFn: () =>
      stockApi.list({ warehouseId: warehouseId || undefined, lowStock }).then(
        (r) => r.data as StockLevel[],
      ),
  });

  return (
    <>
      <Header title="Stock" subtitle="Niveles de inventario por producto y almacén" />
      <div className="p-8 space-y-6">
        <div className="flex gap-3">
          <select className="input w-auto" value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)}>
            <option value="">Todos los almacenes</option>
            {(warehouses || []).map((w: { id: string; name: string }) => (
              <option key={w.id} value={w.id}>{w.name}</option>
            ))}
          </select>
          <button
            className={`btn ${lowStock ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setLowStock(!lowStock)}
          >
            Solo stock bajo
          </button>
        </div>

        <Card className="p-0 overflow-hidden">
          <Table>
            <Thead>
              <Th>Producto</Th>
              <Th>SKU</Th>
              <Th>Almacén</Th>
              <Th>Cantidad</Th>
              <Th>Reservado</Th>
              <Th>Disponible</Th>
              <Th>Estado</Th>
            </Thead>
            <Tbody>
              {isLoading ? (
                <EmptyState message="Cargando..." />
              ) : (stock || []).length === 0 ? (
                <EmptyState message="Sin registros de stock" />
              ) : (
                (stock || []).map((s) => (
                  <Tr key={s.id}>
                    <Td className="font-medium">{s.product?.name}</Td>
                    <Td className="font-mono text-xs">{s.product?.sku}</Td>
                    <Td>{s.warehouse?.name}</Td>
                    <Td className="font-semibold">{formatNumber(s.quantity)}</Td>
                    <Td>{formatNumber(s.reservedQuantity)}</Td>
                    <Td>{formatNumber(Number(s.quantity) - Number(s.reservedQuantity))}</Td>
                    <Td>
                      <StockBadge
                        quantity={Number(s.quantity)}
                        minStock={s.product?.minStock || 0}
                      />
                    </Td>
                  </Tr>
                ))
              )}
            </Tbody>
          </Table>
        </Card>
      </div>
    </>
  );
}
