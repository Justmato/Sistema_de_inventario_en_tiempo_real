import { Bell, Wifi } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { alertsApi } from '@/lib/api';
import { Link } from 'react-router-dom';

export function Header({ title, subtitle }: { title: string; subtitle?: string }) {
  const { data: alertCount } = useQuery({
    queryKey: ['alerts', 'count'],
    queryFn: () => alertsApi.count().then((r) => r.data),
    refetchInterval: 30000,
  });

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-brand-100 px-8 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-brand-900">{title}</h1>
          {subtitle && <p className="text-sm text-brand-500">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-xs text-success">
            <Wifi className="w-3.5 h-3.5" />
            <span>Tiempo real activo</span>
          </div>
          <Link
            to="/alertas"
            className="relative p-2 rounded-lg hover:bg-brand-50 transition-colors"
          >
            <Bell className="w-5 h-5 text-brand-600" />
            {alertCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-danger text-white text-xs rounded-full flex items-center justify-center font-bold">
                {alertCount > 9 ? '9+' : alertCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
