import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Movements from './pages/Movements';
import Scanner from './pages/Scanner';
import Warehouses from './pages/Warehouses';
import Stock from './pages/Stock';
import Lots from './pages/Lots';
import Alerts from './pages/Alerts';
import Reports from './pages/Reports';
import Users from './pages/Users';
import Audit from './pages/Audit';
import Kardex from './pages/Kardex';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem('token');
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="productos" element={<Products />} />
        <Route path="movimientos" element={<Movements />} />
        <Route path="escaner" element={<Scanner />} />
        <Route path="almacenes" element={<Warehouses />} />
        <Route path="stock" element={<Stock />} />
        <Route path="lotes" element={<Lots />} />
        <Route path="alertas" element={<Alerts />} />
        <Route path="reportes" element={<Reports />} />
        <Route path="usuarios" element={<Users />} />
        <Route path="auditoria" element={<Audit />} />
        <Route path="kardex/:productId" element={<Kardex />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
