'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Plus, Edit, Trash2, HelpCircle } from 'lucide-react';
import { PermissionProtect } from '@/components/auth/PermissionProtect';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

export default function AdminQuestionsPage() {
  const [questions, setQuestions] = useState<any[]>([]);
  const [exams, setExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const initialFormData = {
    examId: '',
    content: '',
    options: ['', '', '', ''],
    correctOption: 0,
    explanation: ''
  };
  const [formData, setFormData] = useState(initialFormData);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [questionsRes, examsRes] = await Promise.all([
        api.get('/questions'),
        api.get('/exams?limit=1000')
      ]);
      setQuestions(questionsRes.data.data || []);
      setExams(examsRes.data.data || []);
    } catch (error) {
      toast.error('Lỗi khi tải dữ liệu câu hỏi');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setFormData(initialFormData);
    setIsModalOpen(true);
  };

  const openEditModal = (q: any) => {
    setEditingId(q._id);
    const labels = ['A', 'B', 'C', 'D', 'E', 'F'];
    const correctIdx = labels.indexOf(q.correctAnswer);
    
    setFormData({
      examId: q.examId?._id || q.examId || '',
      content: q.content,
      options: q.options?.map((o: any) => o.text) || ['', '', '', ''],
      correctOption: correctIdx !== -1 ? correctIdx : 0,
      explanation: q.explanation || ''
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      // 1. Find the selected exam to get its courseId
      const selectedExam = exams.find(e => e._id === formData.examId);
      if (!selectedExam) {
        toast.error('Vui lòng chọn bài thi hợp lệ');
        setSubmitting(false);
        return;
      }

      // 2. Map options to { label, text } format
      const labels = ['A', 'B', 'C', 'D', 'E', 'F'];
      const formattedOptions = formData.options
        .filter(opt => opt.trim() !== '')
        .map((text, index) => ({
          label: labels[index],
          text: text
        }));

      // 3. Prepare payload
      const payload = {
        courseId: selectedExam.courseId?._id || selectedExam.courseId,
        examId: formData.examId,
        content: formData.content,
        options: formattedOptions,
        correctAnswer: labels[formData.correctOption],
        explanation: formData.explanation
      };

      if (editingId) {
        await api.patch(`/questions/${editingId}`, payload);
        toast.success('Cập nhật câu hỏi thành công');
      } else {
        await api.post('/questions', payload);
        toast.success('Tạo câu hỏi thành công');
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Lỗi khi lưu câu hỏi');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bạn có chắc chắn muốn xóa câu hỏi này?')) return;
    try {
      await api.delete(`/questions/${id}`);
      toast.success('Đã xóa câu hỏi');
      fetchData();
    } catch (error: any) {
      toast.error('Lỗi khi xóa câu hỏi');
    }
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData({ ...formData, options: newOptions });
  };

  return (
    <PermissionProtect allowedPermissions={['QUESTION_CREATE', 'QUESTION_UPDATE', 'QUESTION_READ']} fallback={<div className="p-8 text-center text-red-500 font-semibold">Access Denied.</div>}>
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800 uppercase">Ngân hàng Câu Hỏi</h1>
            <p className="text-muted-foreground mt-1 text-sm">Quản lý nội dung câu hỏi trắc nghiệm và đáp án.</p>
          </div>

          <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <Button className="gap-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl shadow-md shadow-purple-600/20" onClick={openCreateModal}>
              <Plus className="w-4 h-4"/> Thêm Câu Hỏi
            </Button>
            <DialogContent className="rounded-2xl max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-xl">{editingId ? 'Chỉnh sửa Câu hỏi' : 'Tạo Câu hỏi mới'}</DialogTitle>
                <DialogDescription>Nhập nội dung, đáp án và giải thích.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSave} className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label className="font-semibold text-slate-700">Thuộc bài thi</Label>
                  <Select value={formData.examId} onValueChange={(val) => setFormData({...formData, examId: val || ''})} required>
                    <SelectTrigger className="h-11 rounded-xl bg-slate-50 focus:bg-white">
                      <SelectValue placeholder="Chọn bài thi" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      {exams.map(e => (
                        <SelectItem key={e._id} value={e._id} className="rounded-lg">{e.title}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="content" className="font-semibold text-slate-700">Nội dung câu hỏi</Label>
                  <Input id="content" className="h-11 rounded-xl bg-slate-50 focus:bg-white" value={formData.content} onChange={e => setFormData({...formData, content: e.target.value})} required />
                </div>
                
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between">
                    <Label className="font-semibold text-slate-700">Các đáp án</Label>
                    <span className="text-[10px] font-bold text-purple-600 uppercase tracking-wider bg-purple-50 px-2 py-0.5 rounded">Chọn 1 đáp án đúng</span>
                  </div>
                  {formData.options.map((opt, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <div className="flex flex-col items-center justify-center shrink-0 space-y-1">
                        <span className="text-[9px] font-bold text-slate-400 uppercase">Đúng</span>
                        <input 
                          type="radio" 
                          name="correctOption" 
                          checked={formData.correctOption === index}
                          onChange={() => setFormData({...formData, correctOption: index})}
                          className="w-5 h-5 text-purple-600 border-slate-300 focus:ring-purple-600 cursor-pointer"
                          required
                        />
                      </div>
                      <Input 
                        placeholder={`Đáp án ${String.fromCharCode(65 + index)}`}
                        className={`h-11 rounded-xl bg-slate-50 focus:bg-white ${formData.correctOption === index ? 'border-purple-300 bg-purple-50/30' : ''}`}
                        value={opt} 
                        onChange={e => handleOptionChange(index, e.target.value)} 
                        required 
                      />
                    </div>
                  ))}
                </div>

                <div className="space-y-2 pt-2">
                  <Label htmlFor="explanation" className="font-semibold text-slate-700">Giải thích (Tùy chọn)</Label>
                  <Input id="explanation" className="h-11 rounded-xl bg-slate-50 focus:bg-white" value={formData.explanation} onChange={e => setFormData({...formData, explanation: e.target.value})} placeholder="Vd: Công thức..." />
                </div>
                <DialogFooter className="pt-4">
                  <Button type="button" variant="outline" className="rounded-xl" onClick={() => setIsModalOpen(false)}>Hủy</Button>
                  <Button type="submit" className="rounded-xl bg-purple-600 hover:bg-purple-700 text-white" disabled={submitting}>{submitting ? 'Đang lưu...' : 'Lưu câu hỏi'}</Button>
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
                  <TableHead className="font-semibold text-slate-600 h-12 w-16 text-center">STT</TableHead>
                  <TableHead className="font-semibold text-slate-600 h-12">Nội dung</TableHead>
                  <TableHead className="font-semibold text-slate-600 h-12">Bài thi</TableHead>
                  <TableHead className="font-semibold text-slate-600 text-center h-12">Số đáp án</TableHead>
                  <TableHead className="font-semibold text-slate-600 text-right h-12">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-slate-50">
                {loading ? (
                  <TableRow><TableCell colSpan={5} className="py-20"><div className="flex justify-center"><LoadingSpinner text="Đang tải dữ liệu..." /></div></TableCell></TableRow>
                ) : questions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="py-20 text-center">
                      <div className="flex flex-col items-center justify-center text-slate-400">
                        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                          <HelpCircle className="w-8 h-8 text-slate-300" />
                        </div>
                        <p className="font-medium">Chưa có câu hỏi nào.</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  questions.map((q, index) => (
                    <TableRow key={q._id} className="hover:bg-slate-50/50 transition-colors">
                      <TableCell className="py-4 text-center font-medium text-slate-500">{index + 1}</TableCell>
                      <TableCell className="py-4">
                        <div className="font-medium text-slate-800 line-clamp-2">{q.content}</div>
                      </TableCell>
                      <TableCell className="py-4 text-slate-600">
                        <span className="inline-flex px-2.5 py-1 rounded-md bg-slate-100 text-xs font-bold uppercase line-clamp-1 max-w-[200px]">
                          {q.examId?.title || 'Chưa phân loại'}
                        </span>
                      </TableCell>
                      <TableCell className="py-4 text-center text-slate-600 font-medium">
                        {q.options?.length || 0}
                      </TableCell>
                      <TableCell className="py-4 text-right space-x-2">
                        <Button variant="outline" size="icon" className="h-8 w-8 rounded-lg text-blue-600 border-blue-200 hover:bg-blue-50 hover:border-blue-300" onClick={() => openEditModal(q)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="outline" size="icon" className="h-8 w-8 rounded-lg text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300" onClick={() => handleDelete(q._id)}>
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
