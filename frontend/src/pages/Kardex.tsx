import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import { kardexApi, productsApi } from '@/lib/api';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Table, Thead, Tbody, Tr, Th, Td, EmptyState } from '@/components/ui/Table';
import { MovementBadge } from '@/components/ui/Badge';
import { formatDate, formatNumber, formatCurrency, downloadWithAuth } from '@/lib/utils';
import { exportUrl } from '@/lib/api';
import type { KardexEntry } from '@/types';

export default function Kardex() {
  const { productId } = useParams<{ productId: string }>();

  const { data: product } = useQuery({
    queryKey: ['product', productId],
    queryFn: () => productsApi.get(productId!).then((r) => r.data),
    enabled: !!productId,
  });

  const { data: kardex, isLoading } = useQuery({
    queryKey: ['kardex', productId],
    queryFn: () =>
      kardexApi.byProduct(productId!).then((r) => r.data.data as KardexEntry[]),
    enabled: !!productId,
  });

  return (
    <>
      <Header
        title={`Kardex — ${product?.name || 'Producto'}`}
        subtitle={product?.sku ? `SKU: ${product.sku}` : ''}
      />
      <div className="p-8 space-y-6">
        <div className="flex justify-end">
          <Button
            variant="secondary"
            onClick={() =>
              downloadWithAuth(exportUrl.kardexExcel(productId!), `kardex-${product?.sku}.xlsx`)
            }
          >
            <Download className="w-4 h-4" /> Exportar Excel
          </Button>
        </div>

        <Card className="p-0 overflow-hidden">
          <Table>
            <Thead>
              <Th>Fecha</Th>
              <Th>Tipo</Th>
              <Th>Entrada</Th>
              <Th>Salida</Th>
              <Th>Saldo</Th>
              <Th>Costo unit.</Th>
              <Th>Valor total</Th>
              <Th>Referencia</Th>
            </Thead>
            <Tbody>
              {isLoading ? (
                <EmptyState message="Cargando kardex..." />
              ) : (kardex || []).length === 0 ? (
                <EmptyState message="Sin movimientos en el kardex" />
              ) : (
                (kardex || []).map((k) => (
                  <Tr key={k.id}>
                    <Td className="text-xs text-brand-500">{formatDate(k.createdAt)}</Td>
                    <Td><MovementBadge type={k.type} /></Td>
                    <Td className="text-success font-medium">
                      {Number(k.entrada) > 0 ? formatNumber(k.entrada) : '—'}
                    </Td>
                    <Td className="text-danger font-medium">
                      {Number(k.salida) > 0 ? formatNumber(k.salida) : '—'}
                    </Td>
                    <Td className="font-bold">{formatNumber(k.saldo)}</Td>
                    <Td>{formatCurrency(k.unitCost)}</Td>
                    <Td>{formatCurrency(k.totalValue)}</Td>
                    <Td>{k.reference || '—'}</Td>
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
