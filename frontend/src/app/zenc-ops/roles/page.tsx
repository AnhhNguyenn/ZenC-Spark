'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Plus, Trash2, Edit, Shield, ShieldCheck } from 'lucide-react';
import { PermissionProtect } from '@/components/auth/PermissionProtect';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

const PERMISSION_LABELS: Record<string, string> = {
  USER_MANAGE: 'Quản lý thành viên',
  ROLE_MANAGE: 'Cài đặt vai trò',
  COURSE_CREATE: 'Tạo môn học',
  COURSE_READ: 'Xem môn học',
  COURSE_UPDATE: 'Sửa môn học',
  COURSE_DELETE: 'Xóa môn học',
  QUESTION_CREATE: 'Tạo câu hỏi',
  QUESTION_READ: 'Xem câu hỏi',
  QUESTION_UPDATE: 'Sửa câu hỏi',
  QUESTION_DELETE: 'Xóa câu hỏi',
  DOCUMENT_CREATE: 'Tạo tài liệu',
  DOCUMENT_READ: 'Xem tài liệu',
  DOCUMENT_UPDATE: 'Sửa tài liệu',
  DOCUMENT_DELETE: 'Xóa tài liệu',
};

const PERMISSIONS_GROUPS = [
  {
    group: 'Người dùng',
    permissions: ['USER_MANAGE', 'ROLE_MANAGE']
  },
  {
    group: 'Khóa học / Môn học',
    permissions: ['COURSE_CREATE', 'COURSE_READ', 'COURSE_UPDATE', 'COURSE_DELETE']
  },
  {
    group: 'Câu hỏi',
    permissions: ['QUESTION_CREATE', 'QUESTION_READ', 'QUESTION_UPDATE', 'QUESTION_DELETE']
  },
  {
    group: 'Tài liệu',
    permissions: ['DOCUMENT_CREATE', 'DOCUMENT_READ', 'DOCUMENT_UPDATE', 'DOCUMENT_DELETE']
  },
];

const ALL_PERMISSIONS = PERMISSIONS_GROUPS.flatMap(g => g.permissions);

export default function AdminRolesPage() {
  const [roles, setRoles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [selectedPerms, setSelectedPerms] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const fetchRoles = async () => {
    setLoading(true);
    try {
      const response = await api.get('/roles');
      setRoles(response.data || []);
    } catch (error) {
      toast.error('Lỗi khi tải danh sách vai trò');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setFormData({ name: '', description: '' });
    setSelectedPerms([]);
    setIsModalOpen(true);
  };

  const openEditModal = (role: any) => {
    setEditingId(role._id);
    setFormData({ name: role.name, description: role.description || '' });
    setSelectedPerms(role.permissions || []);
    setIsModalOpen(true);
  };

  const handleTogglePerm = (perm: string, checked: boolean | string) => {
    if (checked) {
      setSelectedPerms([...selectedPerms, perm]);
    } else {
      setSelectedPerms(selectedPerms.filter(p => p !== perm));
    }
  };

  const handleToggleAll = (checked: boolean) => {
    if (checked) {
      setSelectedPerms([...ALL_PERMISSIONS]);
    } else {
      setSelectedPerms([]);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        name: formData.name,
        description: formData.description,
        permissions: selectedPerms
      };

      if (editingId) {
        await api.patch(`/roles/${editingId}`, payload);
        toast.success('Cập nhật vai trò thành công');
      } else {
        await api.post('/roles', payload);
        toast.success('Tạo vai trò thành công');
      }
      
      setIsModalOpen(false);
      fetchRoles();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Lỗi khi lưu vai trò');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Cảnh báo: Xóa vai trò sẽ ảnh hưởng đến tất cả người dùng có vai trò này. Bạn có chắc chắn?')) return;
    try {
      await api.delete(`/roles/${id}`);
      toast.success('Đã xóa vai trò');
      fetchRoles();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Lỗi khi xóa vai trò');
    }
  };

  const getPermColor = (perm: string) => {
    if (perm.includes('USER') || perm.includes('ROLE')) return 'bg-red-100 text-red-700 border-red-200';
    if (perm.includes('COURSE')) return 'bg-blue-100 text-blue-700 border-blue-200';
    if (perm.includes('QUESTION')) return 'bg-amber-100 text-amber-700 border-amber-200';
    if (perm.includes('DOCUMENT')) return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    return 'bg-slate-100 text-slate-700 border-slate-200';
  };

  return (
    <PermissionProtect allowedPermissions={['ROLE_MANAGE']} fallback={<div className="p-8 text-center text-red-500 font-semibold">Access Denied. Admin Privileges Required.</div>}>
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800 uppercase">Quản lý Vai Trò & Phân Quyền</h1>
            <p className="text-muted-foreground mt-1 text-sm">Cấu hình RBAC động, gán quyền chi tiết cho từng vai trò.</p>
          </div>
          
          <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <Button className="gap-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl shadow-md shadow-purple-600/20" onClick={openCreateModal}>
              <Plus className="w-4 h-4"/> Tạo Vai Trò
            </Button>
            <DialogContent className="rounded-2xl max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-xl">{editingId ? 'Chỉnh sửa Vai trò' : 'Tạo Vai trò mới'}</DialogTitle>
                <DialogDescription>{editingId ? 'Thay đổi quyền hạn và thông tin vai trò.' : 'Tạo vai trò mới và gán các quyền hạn cụ thể.'}</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSave} className="space-y-6 pt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="font-semibold text-slate-700">Tên vai trò</Label>
                    <Input id="name" className="h-11 rounded-xl bg-slate-50 focus:bg-white" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required placeholder="Vd: editor, moderator" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description" className="font-semibold text-slate-700">Mô tả</Label>
                    <Input id="description" className="h-11 rounded-xl bg-slate-50 focus:bg-white" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Mô tả ngắn gọn..." />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-4">
                    <Label className="text-base font-bold text-slate-800">Ma trận Phân quyền</Label>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="selectAll"
                        checked={selectedPerms.length === ALL_PERMISSIONS.length}
                        onCheckedChange={handleToggleAll}
                      />
                      <label htmlFor="selectAll" className="text-xs font-bold text-purple-600 cursor-pointer">Chọn tất cả</label>
                    </div>
                  </div>
                  <div className="space-y-4">
                    {PERMISSIONS_GROUPS.map(group => (
                      <div key={group.group} className="bg-slate-50/80 p-4 rounded-xl border border-slate-100">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">{group.group}</p>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          {group.permissions.map(perm => (
                            <div key={perm} className="flex items-center space-x-2">
                              <Checkbox 
                                id={perm} 
                                checked={selectedPerms.includes(perm)}
                                onCheckedChange={(checked) => handleTogglePerm(perm, checked)}
                                className="data-[state=checked]:bg-purple-600 data-[state=checked]:border-purple-600"
                              />
                              <label htmlFor={perm} className="text-xs font-medium leading-none cursor-pointer text-slate-700">
                                {PERMISSION_LABELS[perm] || perm}
                              </label>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <DialogFooter className="pt-4">
                  <Button type="button" variant="outline" className="rounded-xl" onClick={() => setIsModalOpen(false)}>Hủy</Button>
                  <Button type="submit" className="rounded-xl bg-purple-600 hover:bg-purple-700 text-white" disabled={submitting}>{submitting ? 'Đang lưu...' : 'Lưu vai trò'}</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-slate-50/80 border-b border-slate-100">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="font-semibold text-slate-600 h-12 w-48">Vai trò</TableHead>
                  <TableHead className="font-semibold text-slate-600 h-12">Quyền hạn</TableHead>
                  <TableHead className="font-semibold text-slate-600 text-right h-12 w-32">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-slate-50">
                {loading ? (
                  <TableRow><TableCell colSpan={3} className="py-20"><div className="flex justify-center"><LoadingSpinner text="Đang tải dữ liệu..." /></div></TableCell></TableRow>
                ) : roles.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="py-20 text-center">
                      <div className="flex flex-col items-center justify-center text-slate-400">
                        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                          <Shield className="w-8 h-8 text-slate-300" />
                        </div>
                        <p className="font-medium">Chưa có vai trò nào.</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  roles.map((role) => (
                    <TableRow key={role._id} className="hover:bg-slate-50/50 transition-colors">
                      <TableCell className="py-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-9 h-9 rounded-lg bg-purple-100 flex items-center justify-center shrink-0">
                            <ShieldCheck className="w-4 h-4 text-purple-600" />
                          </div>
                          <div>
                            <div className="font-bold text-slate-800 uppercase">{role.name}</div>
                            {role.description && <div className="text-xs text-slate-500 mt-0.5">{role.description}</div>}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex flex-wrap gap-1.5">
                          {role.permissions.slice(0, 6).map((p: string) => (
                            <span key={p} className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold border ${getPermColor(p)}`}>
                              {p.replace(/_/g, ' ')}
                            </span>
                          ))}
                          {role.permissions.length > 6 && (
                            <span className="inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                              +{role.permissions.length - 6} khác
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="py-4 text-right space-x-2">
                        <Button variant="outline" size="icon" className="h-8 w-8 rounded-lg text-blue-600 border-blue-200 hover:bg-blue-50 hover:border-blue-300" onClick={() => openEditModal(role)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="outline" size="icon" className="h-8 w-8 rounded-lg text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300" onClick={() => handleDelete(role._id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </PermissionProtect>
  );
}
