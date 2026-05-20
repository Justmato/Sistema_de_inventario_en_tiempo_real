import { useQuery } from '@tanstack/react-query';
import { auditApi } from '@/lib/api';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/ui/Card';
import { Table, Thead, Tbody, Tr, Th, Td, EmptyState } from '@/components/ui/Table';
import { formatDate } from '@/lib/utils';

export default function Audit() {
  const { data, isLoading } = useQuery({
    queryKey: ['audit'],
    queryFn: () => auditApi.list({ limit: 100 }).then((r) => r.data),
  });

  return (
    <>
      <Header title="Auditoría" subtitle="Registro completo de cambios en el sistema" />
      <div className="p-8">
        <Card className="p-0 overflow-hidden">
          <Table>
            <Thead>
              <Th>Fecha</Th>
              <Th>Acción</Th>
              <Th>Entidad</Th>
              <Th>Usuario</Th>
              <Th>Detalles</Th>
            </Thead>
            <Tbody>
              {isLoading ? (
                <EmptyState message="Cargando..." />
              ) : (data?.data || []).length === 0 ? (
                <EmptyState message="Sin registros de auditoría" />
              ) : (
                (data?.data || []).map((log: {
                  id: string;
                  action: string;
                  entity: string;
                  entityId?: string;
                  createdAt: string;
                  user?: { firstName: string; lastName: string };
                  newValues?: Record<string, unknown>;
                }) => (
                  <Tr key={log.id}>
                    <Td className="text-xs text-brand-500">{formatDate(log.createdAt)}</Td>
                    <Td><span className="badge-info capitalize">{log.action}</span></Td>
                    <Td className="font-medium">{log.entity}</Td>
                    <Td>{log.user ? `${log.user.firstName} ${log.user.lastName}` : 'Sistema'}</Td>
                    <Td className="text-xs text-brand-500 max-w-xs truncate">
                      {log.newValues ? JSON.stringify(log.newValues) : '—'}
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
