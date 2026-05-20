import { useState } from 'react';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Card, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { downloadWithAuth } from '@/lib/utils';
import { exportUrl } from '@/lib/api';

export default function Reports() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [warehouseId] = useState('');

  const params = { from, to, warehouseId };

  return (
    <>
      <Header title="Reportes" subtitle="Exportación de datos en PDF y Excel" />
      <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="Reporte de movimientos" subtitle="Historial completo de entradas y salidas" />
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input label="Desde" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
              <Input label="Hasta" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
            </div>
            <div className="flex gap-3 pt-2">
              <Button
                variant="secondary"
                onClick={() => downloadWithAuth(exportUrl.movementsExcel(params), 'movimientos.xlsx')}
              >
                <FileSpreadsheet className="w-4 h-4" /> Exportar Excel
              </Button>
              <Button
                variant="secondary"
                onClick={() => downloadWithAuth(exportUrl.movementsPdf(params), 'movimientos.pdf')}
              >
                <FileText className="w-4 h-4" /> Exportar PDF
              </Button>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Información" />
          <ul className="space-y-3 text-sm text-brand-600">
            <li className="flex items-start gap-2">
              <Download className="w-4 h-4 mt-0.5 text-accent shrink-0" />
              Los reportes incluyen filtros por fecha y almacén
            </li>
            <li className="flex items-start gap-2">
              <FileSpreadsheet className="w-4 h-4 mt-0.5 text-accent shrink-0" />
              El Kardex se exporta desde la página de cada producto
            </li>
            <li className="flex items-start gap-2">
              <FileText className="w-4 h-4 mt-0.5 text-accent shrink-0" />
              Los PDF están optimizados para impresión
            </li>
          </ul>
        </Card>
      </div>
    </>
  );
}
