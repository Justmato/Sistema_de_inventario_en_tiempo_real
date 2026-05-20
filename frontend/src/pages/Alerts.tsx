import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, Check, X } from 'lucide-react';
import { alertsApi } from '@/lib/api';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { formatDate, formatNumber } from '@/lib/utils';
import type { Alert } from '@/types';

export default function Alerts() {
  const qc = useQueryClient();

  const { data: alerts, isLoading } = useQuery({
    queryKey: ['alerts'],
    queryFn: () => alertsApi.list().then((r) => r.data as Alert[]),
  });

  const dismissMutation = useMutation({
    mutationFn: (id: string) => alertsApi.dismiss(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['alerts'] }),
  });

  const readMutation = useMutation({
    mutationFn: (id: string) => alertsApi.markRead(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['alerts'] }),
  });

  return (
    <>
      <Header title="Alertas" subtitle="Notificaciones de stock bajo y productos agotados" />
      <div className="p-8 space-y-4">
        {isLoading ? (
          <p className="text-brand-400">Cargando alertas...</p>
        ) : (alerts || []).length === 0 ? (
          <Card className="text-center py-12">
            <Check className="w-12 h-12 text-success mx-auto mb-3" />
            <p className="text-brand-600 font-medium">Sin alertas activas</p>
            <p className="text-sm text-brand-400 mt-1">El inventario está en niveles normales</p>
          </Card>
        ) : (
          (alerts || []).map((alert) => (
            <Card
              key={alert.id}
              className={`flex items-center gap-4 ${!alert.read ? 'border-l-4 border-l-warning' : ''}`}
            >
              <div className={`p-3 rounded-xl ${alert.type === 'out_of_stock' ? 'bg-red-100' : 'bg-yellow-100'}`}>
                <AlertTriangle className={`w-6 h-6 ${alert.type === 'out_of_stock' ? 'text-danger' : 'text-warning'}`} />
              </div>
              <div className="flex-1">
                <p className="font-medium text-brand-900">{alert.message}</p>
                <p className="text-sm text-brand-500 mt-0.5">
                  {alert.product?.name} · {alert.warehouse?.name || 'Todos'}
                  {alert.quantity != null && ` · Stock: ${formatNumber(alert.quantity)}`}
                </p>
                <p className="text-xs text-brand-400 mt-1">{formatDate(alert.createdAt)}</p>
              </div>
              <div className="flex gap-2">
                {!alert.read && (
                  <Button variant="ghost" size="sm" onClick={() => readMutation.mutate(alert.id)}>
                    <Check className="w-4 h-4" />
                  </Button>
                )}
                <Button variant="ghost" size="sm" onClick={() => dismissMutation.mutate(alert.id)}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>
    </>
  );
}
