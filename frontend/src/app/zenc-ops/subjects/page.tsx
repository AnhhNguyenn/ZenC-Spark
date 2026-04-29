'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/axios';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';
import { PermissionProtect } from '@/components/auth/PermissionProtect';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

import { SubjectTable } from './components/SubjectTable';
import { SubjectDialog } from './components/SubjectDialog';

export default function AdminSubjectsPage() {
  const [subjects, setSubjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ title: '', description: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/courses');
      setSubjects(res.data.data || []);
    } catch (error) {
      toast.error('Lỗi khi tải danh sách môn học');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setFormData({ title: '', description: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (subject: any) => {
    setEditingId(subject._id);
    setFormData({ title: subject.title, description: subject.description || '' });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingId) {
        await api.patch(`/courses/${editingId}`, formData);
        toast.success('Cập nhật môn học thành công');
      } else {
        await api.post('/courses', formData);
        toast.success('Thêm môn học thành công');
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Lỗi khi lưu môn học');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bạn có chắc chắn muốn xóa môn học này? Tất cả các bài thi thuộc môn học này có thể bị ảnh hưởng.')) return;
    try {
      await api.delete(`/courses/${id}`);
      toast.success('Đã xóa môn học');
      fetchData();
    } catch (error: any) {
      toast.error('Lỗi khi xóa môn học');
    }
  };

  return (
    <PermissionProtect 
      allowedPermissions={['COURSE_CREATE', 'COURSE_UPDATE', 'COURSE_DELETE', 'COURSE_READ']} 
      fallback={<div className="p-8 text-center text-red-500 font-semibold">Access Denied. Teacher/Admin Privileges Required.</div>}
    >
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800 uppercase">Quản lý Môn Học</h1>
            <p className="text-muted-foreground mt-1 text-sm">Quản lý các môn học và chủ đề bài thi.</p>
          </div>

          <Button 
            className="gap-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl shadow-md shadow-purple-600/20" 
            onClick={openCreateModal}
          >
            <Plus className="w-4 h-4"/> 
            Thêm Môn Học
          </Button>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-24">
            <LoadingSpinner className="text-purple-600" />
          </div>
        ) : (
          <SubjectTable 
            subjects={subjects} 
            onEdit={openEditModal} 
            onDelete={handleDelete} 
          />
        )}

        <SubjectDialog 
          isOpen={isModalOpen} 
          setIsOpen={setIsModalOpen} 
          editingId={editingId} 
          formData={formData} 
          setFormData={setFormData} 
          onSave={handleSave} 
          submitting={submitting} 
        />
      </div>
    </PermissionProtect>
  );
}
