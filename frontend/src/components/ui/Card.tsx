import { cn } from '@/lib/utils';

export function Card({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('card p-6', className)} {...props}>{children}</div>;
}

export function CardHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between mb-4">
      <div>
        <h3 className="text-lg font-semibold text-brand-900">{title}</h3>
        {subtitle && <p className="text-sm text-brand-500 mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({
  title,
  value,
  icon,
  trend,
  color = 'brand',
}: {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: string;
  color?: 'brand' | 'success' | 'warning' | 'danger' | 'accent';
}) {
  const colors = {
    brand: 'bg-brand-100 text-brand-700',
    success: 'bg-green-100 text-success',
    warning: 'bg-yellow-100 text-warning',
    danger: 'bg-red-100 text-danger',
    accent: 'bg-blue-100 text-accent',
  };

  return (
    <Card className="relative overflow-hidden">
      <div className="flex items-center gap-4">
        <div className={cn('p-3 rounded-xl', colors[color])}>{icon}</div>
        <div>
          <p className="text-sm text-brand-500">{title}</p>
          <p className="text-2xl font-bold text-brand-900">{value}</p>
          {trend && <p className="text-xs text-brand-400 mt-1">{trend}</p>}
        </div>
      </div>
    </Card>
  );
}
