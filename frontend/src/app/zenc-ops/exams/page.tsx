'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/axios';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';
import { PermissionProtect } from '@/components/auth/PermissionProtect';

import { ExamTable } from './components/ExamTable';
import { ExamDialog } from './components/ExamDialog';

export default function AdminExamsPage() {
  const [exams, setExams] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ 
    title: '', 
    description: '', 
    courseId: '', 
    timeLimit: 60, 
    totalScore: 10,
    status: 'draft',
    questionIds: [] as string[]
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [examsRes, coursesRes] = await Promise.all([
        api.get('/exams?limit=1000'),
        api.get('/courses?limit=1000')
      ]);
      setExams(examsRes.data.data || []);
      setCourses(coursesRes.data.data || []);
    } catch (error) {
      toast.error('Lỗi khi tải dữ liệu bài thi');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setFormData({ title: '', description: '', courseId: '', timeLimit: 60, totalScore: 10, status: 'draft', questionIds: [] });
    setIsModalOpen(true);
  };

  const openEditModal = (exam: any) => {
    setEditingId(exam._id);
    setFormData({ 
      title: exam.title, 
      description: exam.description || '', 
      courseId: typeof exam.courseId === 'object' ? exam.courseId?._id : (exam.courseId || ''), 
      timeLimit: exam.timeLimit || exam.duration || 60, 
      totalScore: exam.totalScore || 10,
      status: exam.status || (exam.isPublished ? 'published' : 'draft'),
      questionIds: exam.questionIds || []
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        title: formData.title,
        courseId: formData.courseId,
        duration: Number(formData.timeLimit),
        isPublished: formData.status === 'published',
        questionIds: formData.questionIds || []
      };

      if (editingId) {
        await api.patch(`/exams/${editingId}`, payload);
        toast.success('Cập nhật bài thi thành công');
      } else {
        await api.post('/exams', payload);
        toast.success('Tạo bài thi thành công');
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Lỗi khi lưu bài thi');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id: string, isPublished: boolean) => {
    try {
      await api.patch(`/exams/${id}`, { isPublished });
      setExams(exams.map(e => e._id === id ? { ...e, isPublished } : e));
      toast.success(isPublished ? 'Đã xuất bản bài thi' : 'Đã ẩn bài thi');
    } catch (error: any) {
      toast.error('Lỗi khi thay đổi trạng thái');
    }
  };

  return (
    <PermissionProtect 
      allowedPermissions={['COURSE_CREATE', 'COURSE_UPDATE', 'COURSE_READ']} 
      fallback={<div className="p-8 text-center text-red-500 font-semibold">Access Denied.</div>}
    >
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800 uppercase">Quản lý Bài Thi</h1>
            <p className="text-muted-foreground mt-1 text-sm">Tạo, sửa bài thi và thiết lập thời gian làm bài.</p>
          </div>

          <Button 
            className="gap-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl shadow-md shadow-purple-600/20" 
            onClick={openCreateModal}
          >
            <Plus className="w-4 h-4"/> 
            Thêm Bài Thi
          </Button>
        </div>

        <ExamTable 
          loading={loading} 
          exams={exams} 
          onStatusChange={handleStatusChange} 
          onEdit={openEditModal} 
        />

        <ExamDialog 
          isOpen={isModalOpen} 
          setIsOpen={setIsModalOpen} 
          editingId={editingId} 
          formData={formData} 
          setFormData={setFormData} 
          courses={courses} 
          onSave={handleSave} 
          submitting={submitting} 
        />
      </div>
    </PermissionProtect>
  );
}
