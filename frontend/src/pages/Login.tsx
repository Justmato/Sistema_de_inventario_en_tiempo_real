import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function Login() {
  const [email, setEmail] = useState('admin@inventariopro.com');
  const [password, setPassword] = useState('Admin123!');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authApi.login(email, password);
      setAuth(data.accessToken, data.user);
      toast.success(`Bienvenido, ${data.user.firstName}`);
      navigate('/');
    } catch {
      toast.error('Credenciales inválidas');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 bg-brand-900 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-800 to-brand-950" />
        <div className="relative z-10 flex flex-col justify-center px-16 text-white">
          <div className="w-14 h-14 rounded-2xl bg-accent flex items-center justify-center mb-8">
            <Package className="w-8 h-8" />
          </div>
          <h1 className="text-4xl font-bold mb-4">InventarioPro</h1>
          <p className="text-brand-300 text-lg leading-relaxed max-w-md">
            Sistema avanzado de control de inventario en tiempo real para almacenes y negocios.
          </p>
          <ul className="mt-8 space-y-3 text-brand-400">
            <li>✓ Actualizaciones en tiempo real</li>
            <li>✓ Multi-almacén y control de lotes</li>
            <li>✓ Kardex automático y auditoría</li>
            <li>✓ Escaneo QR / código de barras</li>
          </ul>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
              <Package className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-brand-900">InventarioPro</h1>
          </div>

          <h2 className="text-2xl font-bold text-brand-900 mb-2">Iniciar sesión</h2>
          <p className="text-brand-500 mb-8">Ingresa tus credenciales para acceder al sistema</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Correo electrónico"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <div className="relative">
              <Input
                label="Contraseña"
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="absolute right-3 top-8 text-brand-400"
                onClick={() => setShowPass(!showPass)}
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <Button type="submit" loading={loading} className="w-full">
              Ingresar al sistema
            </Button>
          </form>

          <div className="mt-8 p-4 bg-brand-50 rounded-lg text-xs text-brand-500">
            <p className="font-medium text-brand-700 mb-2">Credenciales de demo:</p>
            <p>Admin: admin@inventariopro.com / Admin123!</p>
            <p>Operador: operador@inventariopro.com / Operador123!</p>
          </div>
        </div>
      </div>
    </div>
  );
}
