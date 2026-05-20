import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Package, ArrowLeftRight, Warehouse,
  ScanLine, AlertTriangle, FileSpreadsheet, Users, Shield,
  Boxes, LogOut,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { cn } from '@/lib/utils';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/productos', icon: Package, label: 'Productos' },
  { to: '/movimientos', icon: ArrowLeftRight, label: 'Movimientos' },
  { to: '/escaner', icon: ScanLine, label: 'Escáner' },
  { to: '/almacenes', icon: Warehouse, label: 'Almacenes' },
  { to: '/stock', icon: Boxes, label: 'Stock' },
  { to: '/lotes', icon: Boxes, label: 'Lotes' },
  { to: '/alertas', icon: AlertTriangle, label: 'Alertas' },
  { to: '/reportes', icon: FileSpreadsheet, label: 'Reportes' },
];

const adminItems = [
  { to: '/usuarios', icon: Users, label: 'Usuarios', roles: ['admin'] },
  { to: '/auditoria', icon: Shield, label: 'Auditoría', roles: ['admin', 'manager'] },
];

export function Sidebar() {
  const { user, logout, hasRole } = useAuthStore();

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-brand-900 text-white flex flex-col z-40">
      <div className="px-6 py-5 border-b border-brand-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-accent flex items-center justify-center font-bold text-sm">
            IP
          </div>
          <div>
            <h1 className="font-bold text-base tracking-tight">InventarioPro</h1>
            <p className="text-xs text-brand-400">Control en tiempo real</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-accent text-white'
                  : 'text-brand-300 hover:bg-brand-800 hover:text-white',
              )
            }
          >
            <item.icon className="w-5 h-5" />
            {item.label}
          </NavLink>
        ))}

        <div className="pt-4 mt-4 border-t border-brand-800">
          <p className="px-3 text-xs text-brand-500 uppercase tracking-wider mb-2">Administración</p>
          {adminItems
            .filter((item) => !item.roles || item.roles.some((r) => hasRole(r)))
            .map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-accent text-white'
                      : 'text-brand-300 hover:bg-brand-800 hover:text-white',
                  )
                }
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </NavLink>
            ))}
        </div>
      </nav>

      <div className="px-4 py-4 border-t border-brand-800">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-full bg-brand-700 flex items-center justify-center text-sm font-semibold">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user?.firstName} {user?.lastName}</p>
            <p className="text-xs text-brand-400 capitalize">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-2 w-full px-3 py-2 text-sm text-brand-400 hover:text-white hover:bg-brand-800 rounded-lg transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}
