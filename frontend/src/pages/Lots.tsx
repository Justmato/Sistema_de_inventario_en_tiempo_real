import { useQuery } from '@tanstack/react-query';
import { lotsApi } from '@/lib/api';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/ui/Card';
import { Table, Thead, Tbody, Tr, Th, Td, EmptyState } from '@/components/ui/Table';
import { formatNumber, formatDateShort } from '@/lib/utils';

export default function Lots() {
  const { data: lots, isLoading } = useQuery({
    queryKey: ['lots'],
    queryFn: () => lotsApi.list().then((r) => r.data),
  });

  return (
    <>
      <Header title="Lotes" subtitle="Control de lotes y fechas de vencimiento" />
      <div className="p-8">
        <Card className="p-0 overflow-hidden">
          <Table>
            <Thead>
              <Th>Lote</Th>
              <Th>Producto</Th>
              <Th>Almacén</Th>
              <Th>Cantidad</Th>
              <Th>Fabricación</Th>
              <Th>Vencimiento</Th>
            </Thead>
            <Tbody>
              {isLoading ? (
                <EmptyState message="Cargando..." />
              ) : (lots || []).length === 0 ? (
                <EmptyState message="No hay lotes registrados" />
              ) : (
                (lots || []).map((l: {
                  id: string;
                  lotNumber: string;
                  quantity: number;
                  expiryDate?: string;
                  manufactureDate?: string;
                  product?: { name: string };
                  warehouse?: { name: string };
                }) => (
                  <Tr key={l.id}>
                    <Td className="font-mono font-medium">{l.lotNumber}</Td>
                    <Td>{l.product?.name}</Td>
                    <Td>{l.warehouse?.name}</Td>
                    <Td className="font-semibold">{formatNumber(l.quantity)}</Td>
                    <Td>{l.manufactureDate ? formatDateShort(l.manufactureDate) : '—'}</Td>
                    <Td>
                      {l.expiryDate ? (
                        <span className={
                          new Date(l.expiryDate) < new Date()
                            ? 'text-danger font-medium'
                            : ''
                        }>
                          {formatDateShort(l.expiryDate)}
                        </span>
                      ) : '—'}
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
