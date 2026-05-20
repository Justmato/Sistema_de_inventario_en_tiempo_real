import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { usersApi } from '@/lib/api';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table';
import { roleLabels } from '@/lib/utils';
import type { User } from '@/types';

export default function Users() {
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    email: '', password: '', firstName: '', lastName: '', role: 'operator',
  });
  const qc = useQueryClient();

  const { data: users } = useQuery({
    queryKey: ['users'],
    queryFn: () => usersApi.list().then((r) => r.data as User[]),
  });

  const createMutation = useMutation({
    mutationFn: () => usersApi.create(form),
    onSuccess: () => {
      toast.success('Usuario creado');
      qc.invalidateQueries({ queryKey: ['users'] });
      setModalOpen(false);
    },
    onError: () => toast.error('Error al crear usuario'),
  });

  return (
    <>
      <Header title="Usuarios" subtitle="Gestión de usuarios y roles del sistema" />
      <div className="p-8 space-y-6">
        <div className="flex justify-end">
          <Button onClick={() => setModalOpen(true)}><Plus className="w-4 h-4" /> Nuevo usuario</Button>
        </div>

        <Card className="p-0 overflow-hidden">
          <Table>
            <Thead>
              <Th>Nombre</Th>
              <Th>Email</Th>
              <Th>Rol</Th>
              <Th>Estado</Th>
              <Th>Último acceso</Th>
            </Thead>
            <Tbody>
              {(users || []).map((u) => (
                <Tr key={u.id}>
                  <Td className="font-medium">{u.firstName} {u.lastName}</Td>
                  <Td>{u.email}</Td>
                  <Td><span className="badge-info">{roleLabels[u.role]}</span></Td>
                  <Td>
                    <span className={u.active ? 'badge-success' : 'badge-danger'}>
                      {u.active ? 'Activo' : 'Inactivo'}
                    </span>
                  </Td>
                  <Td className="text-brand-500 text-sm">
                    {u.lastLogin ? new Date(u.lastLogin).toLocaleString('es') : 'Nunca'}
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        </Card>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Nuevo usuario">
        <form onSubmit={(e) => { e.preventDefault(); createMutation.mutate(); }} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Nombre" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required />
            <Input label="Apellido" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required />
          </div>
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <Input label="Contraseña" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          <Select
            label="Rol"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            options={[
              { value: 'admin', label: 'Administrador' },
              { value: 'manager', label: 'Gerente' },
              { value: 'operator', label: 'Operador' },
              { value: 'viewer', label: 'Consulta' },
            ]}
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>Cancelar</Button>
            <Button type="submit" loading={createMutation.isPending}>Crear</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
