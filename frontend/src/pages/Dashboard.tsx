import { useQuery } from '@tanstack/react-query';
import {
  Package, Warehouse, DollarSign, AlertTriangle,
  ArrowLeftRight,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';
import { dashboardApi } from '@/lib/api';
import { Header } from '@/components/layout/Header';
import { StatCard, Card, CardHeader } from '@/components/ui/Card';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { MovementBadge } from '@/components/ui/Badge';
import { formatCurrency, formatDate, formatNumber } from '@/lib/utils';
import type { DashboardStats, StockMovement } from '@/types';

const COLORS = ['#3182ce', '#38a169', '#d69e2e', '#e53e3e'];

export default function Dashboard() {
  const { data: stats } = useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: () => dashboardApi.stats().then((r) => r.data as DashboardStats),
  });

  const { data: chart } = useQuery({
    queryKey: ['dashboard', 'chart'],
    queryFn: () => dashboardApi.chart(7).then((r) => r.data),
  });

  const { data: warehouses } = useQuery({
    queryKey: ['dashboard', 'warehouses'],
    queryFn: () => dashboardApi.warehouses().then((r) => r.data),
  });

  const { data: recent } = useQuery({
    queryKey: ['dashboard', 'recent'],
    queryFn: () => dashboardApi.recentMovements().then((r) => r.data as StockMovement[]),
  });

  const { data: topProducts } = useQuery({
    queryKey: ['dashboard', 'top'],
    queryFn: () => dashboardApi.topProducts().then((r) => r.data),
  });

  const chartData = (chart || []).reduce((acc: Record<string, { date: string; in: number; out: number }>, item: { date: string; type: string; count: string }) => {
    const key = item.date?.split('T')[0] || item.date;
    if (!acc[key]) acc[key] = { date: key, in: 0, out: 0 };
    if (item.type === 'in') acc[key].in += Number(item.count);
    if (item.type === 'out') acc[key].out += Number(item.count);
    return acc;
  }, {});
  const barData = Object.values(chartData);

  return (
    <>
      <Header title="Dashboard" subtitle="Resumen general del inventario en tiempo real" />
      <div className="p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <StatCard title="Productos" value={stats?.totalProducts ?? '—'} icon={<Package className="w-6 h-6" />} color="accent" />
          <StatCard title="Almacenes" value={stats?.totalWarehouses ?? '—'} icon={<Warehouse className="w-6 h-6" />} />
          <StatCard title="Valor inventario" value={formatCurrency(stats?.inventoryValue ?? 0)} icon={<DollarSign className="w-6 h-6" />} color="success" />
          <StatCard title="Stock bajo" value={stats?.lowStockCount ?? '—'} icon={<AlertTriangle className="w-6 h-6" />} color="warning" />
          <StatCard title="Alertas activas" value={stats?.activeAlerts ?? '—'} icon={<AlertTriangle className="w-6 h-6" />} color="danger" />
          <StatCard title="Movimientos hoy" value={stats?.todayMovements ?? '—'} icon={<ArrowLeftRight className="w-6 h-6" />} color="accent" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader title="Movimientos — últimos 7 días" subtitle="Entradas vs salidas" />
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="in" name="Entradas" fill="#38a169" radius={[4, 4, 0, 0]} />
                <Bar dataKey="out" name="Salidas" fill="#e53e3e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card>
            <CardHeader title="Distribución por almacén" />
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={warehouses || []}
                  dataKey="totalQuantity"
                  nameKey="warehouseName"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label={({ warehouseName, percent }) =>
                    `${warehouseName} ${(percent * 100).toFixed(0)}%`
                  }
                >
                  {(warehouses || []).map((_: unknown, i: number) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader title="Movimientos recientes" />
            <Table>
              <Thead>
                <Th>Producto</Th>
                <Th>Tipo</Th>
                <Th>Cant.</Th>
                <Th>Fecha</Th>
              </Thead>
              <Tbody>
                {(recent || []).map((m) => (
                  <Tr key={m.id}>
                    <Td><span className="font-medium">{m.product?.name}</span></Td>
                    <Td><MovementBadge type={m.type} /></Td>
                    <Td>{formatNumber(m.quantity)}</Td>
                    <Td className="text-brand-500">{formatDate(m.createdAt)}</Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </Card>

          <Card>
            <CardHeader title="Top productos (salidas 30d)" />
            <div className="space-y-3">
              {(topProducts || []).map((p: { name: string; sku: string; totalMoved: string }, i: number) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-brand-100 text-brand-700 text-xs flex items-center justify-center font-bold">
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{p.name}</p>
                    <p className="text-xs text-brand-400">{p.sku}</p>
                  </div>
                  <span className="text-sm font-semibold text-brand-700">{formatNumber(Number(p.totalMoved))}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
