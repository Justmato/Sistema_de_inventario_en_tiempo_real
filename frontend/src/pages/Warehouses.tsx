import { useQuery } from '@tanstack/react-query';
import { Warehouse, MapPin } from 'lucide-react';
import { warehousesApi } from '@/lib/api';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/ui/Card';
import { formatNumber, formatCurrency } from '@/lib/utils';

export default function Warehouses() {
  const { data: warehouses, isLoading } = useQuery({
    queryKey: ['warehouses'],
    queryFn: () => warehousesApi.list().then((r) => r.data),
  });

  return (
    <>
      <Header title="Almacenes" subtitle="Gestión de ubicaciones y distribución de stock" />
      <div className="p-8">
        {isLoading ? (
          <p className="text-brand-400">Cargando almacenes...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {(warehouses || []).map((wh: {
              id: string;
              code: string;
              name: string;
              address?: string;
              city?: string;
              stockLevels?: { quantity: number; product?: { cost: number } }[];
            }) => {
              const totalQty = wh.stockLevels?.reduce((s, l) => s + Number(l.quantity), 0) || 0;
              const totalValue = wh.stockLevels?.reduce(
                (s, l) => s + Number(l.quantity) * Number(l.product?.cost || 0),
                0,
              ) || 0;
              const productCount = wh.stockLevels?.length || 0;

              return (
                <Card key={wh.id}>
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-brand-100 rounded-xl flex items-center justify-center">
                      <Warehouse className="w-6 h-6 text-brand-700" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-brand-900">{wh.name}</h3>
                        <span className="text-xs font-mono bg-brand-100 px-2 py-0.5 rounded">{wh.code}</span>
                      </div>
                      {(wh.address || wh.city) && (
                        <p className="text-sm text-brand-500 flex items-center gap-1 mt-1">
                          <MapPin className="w-3.5 h-3.5" />
                          {[wh.address, wh.city].filter(Boolean).join(', ')}
                        </p>
                      )}
                      <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-brand-50">
                        <div>
                          <p className="text-xs text-brand-400">Productos</p>
                          <p className="text-lg font-bold">{productCount}</p>
                        </div>
                        <div>
                          <p className="text-xs text-brand-400">Unidades</p>
                          <p className="text-lg font-bold">{formatNumber(totalQty)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-brand-400">Valor</p>
                          <p className="text-lg font-bold">{formatCurrency(totalValue)}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
