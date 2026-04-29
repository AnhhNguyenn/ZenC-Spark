'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/axios';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';
import { PermissionProtect } from '@/components/auth/PermissionProtect';

import { UserTable } from './components/UserTable';
import { UserDialog } from './components/UserDialog';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ fullName: '', email: '', password: '', roleId: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersRes, rolesRes] = await Promise.all([
        api.get('/users'),
        api.get('/roles')
      ]);
      setUsers(usersRes.data || []);
      setRoles(rolesRes.data || []);
    } catch (error) {
      toast.error('Failed to load users data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRoleChange = async (userId: string, roleId: string) => {
    try {
      await api.patch(`/users/${userId}`, { roleId });
      setUsers(users.map(u => u._id === userId ? { ...u, roleId: { _id: roleId } } : u));
      toast.success('User role updated');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update user role');
    }
  };

  const handleStatusChange = async (userId: string, isActive: boolean) => {
    try {
      await api.patch(`/users/${userId}`, { isActive });
      setUsers(users.map(u => u._id === userId ? { ...u, isActive } : u));
      toast.success('User status updated');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update status');
    }
  };

  const openCreateModal = () => {
    setEditingId(null);
    setFormData({ fullName: '', email: '', password: '', roleId: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (user: any) => {
    setEditingId(user._id);
    setFormData({ 
      fullName: user.fullName, 
      email: user.email, 
      password: '', 
      roleId: user.roleId?._id || '' 
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingId) {
        const payload: any = { fullName: formData.fullName, email: formData.email, roleId: formData.roleId };
        if (formData.password) payload.password = formData.password;
        await api.patch(`/users/${editingId}`, payload);
        toast.success('User updated successfully');
      } else {
        await api.post('/users', formData);
        toast.success('User created successfully');
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save user');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
      await api.delete(`/users/${id}`);
      toast.success('User deleted');
      fetchData();
    } catch (error: any) {
      toast.error('Failed to delete user');
    }
  };

  return (
    <PermissionProtect 
      allowedPermissions={['USER_MANAGE']} 
      fallback={<div className="p-8 text-center text-red-500 font-semibold">Access Denied. Admin Privileges Required.</div>}
    >
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800 uppercase">Quản lý Người Dùng</h1>
            <p className="text-muted-foreground mt-1 text-sm">Quản lý tài khoản, phân quyền và trạng thái hoạt động.</p>
          </div>

          <Button 
            className="gap-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl shadow-md shadow-purple-600/20" 
            onClick={openCreateModal}
          >
            <Plus className="w-4 h-4"/> 
            Thêm Người Dùng
          </Button>
        </div>

        <UserTable 
          loading={loading} 
          users={users} 
          roles={roles} 
          onRoleChange={handleRoleChange} 
          onStatusChange={handleStatusChange} 
          onEdit={openEditModal} 
          onDelete={handleDelete} 
        />

        <UserDialog 
          isOpen={isModalOpen} 
          setIsOpen={setIsModalOpen} 
          editingId={editingId} 
          formData={formData} 
          setFormData={setFormData} 
          roles={roles} 
          onSave={handleSave} 
          submitting={submitting} 
        />
      </div>
    </PermissionProtect>
  );
}
