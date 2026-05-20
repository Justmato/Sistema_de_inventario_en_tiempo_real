import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { ArrowDown, ArrowUp, Package } from 'lucide-react';
import toast from 'react-hot-toast';
import { productsApi, movementsApi, warehousesApi } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';
import { Header } from '@/components/layout/Header';
import { Card, CardHeader } from '@/components/ui/Card';
import { BarcodeScanner } from '@/components/scanner/BarcodeScanner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { formatNumber } from '@/lib/utils';
import type { Product } from '@/types';

export default function Scanner() {
  const [product, setProduct] = useState<Product | null>(null);
  const [manualCode, setManualCode] = useState('');
  const [warehouseId, setWarehouseId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [reference, setReference] = useState('');

  const { data: warehouses } = useQuery({
    queryKey: ['warehouses'],
    queryFn: () => warehousesApi.list().then((r) => r.data),
  });

  const lookupProduct = async (code: string) => {
    try {
      const { data } = await productsApi.byBarcode(code);
      setProduct(data);
      toast.success(`Producto: ${data.name}`);
    } catch {
      toast.error('Producto no encontrado');
      setProduct(null);
    }
  };

  const inMutation = useMutation({
    mutationFn: () =>
      movementsApi.create({
        type: 'in',
        productId: product!.id,
        warehouseId,
        quantity,
        reference: reference || `SCAN-IN-${Date.now()}`,
        barcode: product?.barcode,
      }),
    onSuccess: () => {
      toast.success('Entrada registrada');
      lookupProduct(product!.barcode || product!.sku);
    },
    onError: () => toast.error('Error al registrar entrada'),
  });

  const outMutation = useMutation({
    mutationFn: () =>
      movementsApi.create({
        type: 'out',
        productId: product!.id,
        warehouseId,
        quantity,
        reference: reference || `SCAN-OUT-${Date.now()}`,
        barcode: product?.barcode,
      }),
    onSuccess: () => {
      toast.success('Salida registrada');
      lookupProduct(product!.barcode || product!.sku);
    },
    onError: (err: { response?: { data?: { message?: string | string[] } } }) => {
      const msg = err.response?.data?.message;
      toast.error(Array.isArray(msg) ? msg[0] : msg || 'Error al registrar salida');
    },
  });

  return (
    <>
      <Header title="Escáner" subtitle="Registro rápido por código de barras o QR" />
      <div className="p-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="Escanear código" subtitle="Apunta la cámara al código de barras" />
          <BarcodeScanner onScan={lookupProduct} onError={(m) => toast.error(m)} />
          <div className="mt-4 flex gap-2">
            <Input
              placeholder="O ingresa el código manualmente"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
            />
            <Button variant="secondary" onClick={() => lookupProduct(manualCode)}>Buscar</Button>
          </div>
        </Card>

        <Card>
          <CardHeader title="Acción rápida" />
          {product ? (
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 bg-brand-50 rounded-xl">
                <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center">
                  <Package className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <p className="font-semibold text-brand-900">{product.name}</p>
                  <p className="text-sm text-brand-500">{product.sku} · {product.barcode}</p>
                </div>
              </div>

              {product.stockLevels?.map((sl) => (
                <div key={sl.id} className="flex justify-between text-sm py-2 border-b border-brand-50">
                  <span>{sl.warehouse?.name}</span>
                  <span className="font-semibold">{formatNumber(sl.quantity)} {product.unit}</span>
                </div>
              ))}

              <Select
                label="Almacén"
                value={warehouseId}
                onChange={(e) => setWarehouseId(e.target.value)}
                options={[
                  { value: '', label: 'Seleccionar...' },
                  ...(warehouses || []).map((w: { id: string; name: string }) => ({
                    value: w.id,
                    label: w.name,
                  })),
                ]}
              />
              <Input
                label="Cantidad"
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(+e.target.value)}
              />
              <Input
                label="Referencia"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="Opcional"
              />

              <div className="grid grid-cols-2 gap-3 pt-2">
                <Button
                  className="bg-success hover:bg-green-700"
                  onClick={() => inMutation.mutate()}
                  loading={inMutation.isPending}
                  disabled={!warehouseId}
                >
                  <ArrowDown className="w-4 h-4" /> Entrada
                </Button>
                <Button
                  variant="danger"
                  onClick={() => outMutation.mutate()}
                  loading={outMutation.isPending}
                  disabled={!warehouseId}
                >
                  <ArrowUp className="w-4 h-4" /> Salida
                </Button>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-brand-400">
              <Package className="w-12 h-12 mx-auto mb-3 opacity-40" />
              <p>Escanea un producto para comenzar</p>
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
