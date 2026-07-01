'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { api } from '@/lib/axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Plus, Trash2, Clock, FileText, CheckCircle2, MoreVertical, PlusCircle } from 'lucide-react';
import { QuestionSelector } from '@/components/teacher/QuestionSelector';
import { InlineQuestionModal } from '@/components/teacher/InlineQuestionModal';
import { ExamPreview } from '@/components/teacher/ExamPreview';
import { Badge } from '@/components/ui/badge';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';

const examSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  courseId: z.string().min(1, 'Please select a course'),
  duration: z.number().min(1, 'Duration must be at least 1 minute'),
  maxAttempts: z.number().min(1, 'Max attempts must be at least 1'),
  questionIds: z.array(z.string()).optional(),
  newQuestions: z.array(z.any()).optional(),
});

type ExamFormValues = z.infer<typeof examSchema>;

export default function ManageExamsPage() {
  const [exams, setExams] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isInlineModalOpen, setIsInlineModalOpen] = useState(false);
  const [inlineQuestions, setInlineQuestions] = useState<any[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<ExamFormValues>({
    resolver: zodResolver(examSchema),
    defaultValues: {
      title: '',
      courseId: '',
      duration: 30,
      maxAttempts: 1,
      questionIds: [],
      newQuestions: [],
    },
  });

  const courseId = form.watch('courseId');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [examRes, courseRes] = await Promise.all([
          api.get('/exams'),
          api.get('/courses')
        ]);
        setExams(examRes.data.data || []);
        setCourses(courseRes.data.data || []);
      } catch (error) {
        toast.error('Failed to load data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const onSubmit = async (values: ExamFormValues) => {
    setSubmitting(true);
    try {
      const payload = {
        ...values,
        newQuestions: inlineQuestions,
        isPublished: true,
      };

      await api.post('/exams', payload);
      toast.success('Đã xuất bản đề thi thành công!');
      setIsModalOpen(false);
      form.reset();
      setInlineQuestions([]);
      
      // Refresh
      const examRes = await api.get('/exams');
      setExams(examRes.data.data || []);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Lỗi khi tạo đề thi');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bạn có chắc chắn muốn xóa đề thi này?')) return;
    try {
      await api.delete(`/exams/${id}`);
      toast.success('Đã xóa đề thi');
      setExams(exams.filter(e => e._id !== id));
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Lỗi khi xóa đề thi');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 uppercase">Quản lý đề thi</h1>
          <p className="text-muted-foreground mt-1 font-medium">Tổ chức và xuất bản các bộ đề trắc nghiệm cho học sinh.</p>
        </div>
        
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogTrigger asChild>
            <Button className="h-12 px-8 rounded-2xl bg-slate-900 hover:bg-black text-white font-black gap-2 shadow-xl shadow-slate-200 transition-all active:scale-95">
              <Plus className="w-5 h-5"/> TẠO ĐỀ THI MỚI
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto rounded-[2.5rem] p-0 border-none shadow-2xl">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-0">
                <div className="p-8 md:p-12 space-y-8">
                  <DialogHeader>
                    <DialogTitle className="text-3xl font-black uppercase tracking-tight">Exam Builder</DialogTitle>
                    <DialogDescription className="text-slate-500 font-medium">Thiết lập quy tắc và lựa chọn nội dung cho bài thi.</DialogDescription>
                  </DialogHeader>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Left Column: Basic Info */}
                    <div className="space-y-6">
                      <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-xs font-black uppercase tracking-widest text-slate-400">Tiêu đề đề thi</FormLabel>
                            <FormControl>
                              <Input placeholder="Ví dụ: Kiểm tra cuối kỳ môn Lập trình" className="h-12 rounded-xl border-slate-200" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="courseId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-xs font-black uppercase tracking-widest text-slate-400">Khóa học</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger className="h-12 rounded-xl border-slate-200">
                                  <SelectValue placeholder="Chọn khóa học..." />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="rounded-xl">
                                {courses.map(c => (
                                  <SelectItem key={c._id} value={c._id}>{c.title}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="duration"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs font-black uppercase tracking-widest text-slate-400">Thời gian (phút)</FormLabel>
                              <FormControl>
                                <Input type="number" className="h-12 rounded-xl border-slate-200" {...field} onChange={e => field.onChange(parseInt(e.target.value))} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="maxAttempts"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs font-black uppercase tracking-widest text-slate-400">Số lần làm bài</FormLabel>
                              <FormControl>
                                <Input type="number" className="h-12 rounded-xl border-slate-200" {...field} onChange={e => field.onChange(parseInt(e.target.value))} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
                        <div className="flex justify-between items-center">
                          <Label className="text-xs font-black uppercase tracking-widest text-slate-900">Câu hỏi tạo mới</Label>
                          <Button 
                            type="button" 
                            variant="outline" 
                            size="sm" 
                            className="rounded-lg h-8 px-3 font-bold text-[10px] gap-1"
                            onClick={() => setIsInlineModalOpen(true)}
                          >
                            <PlusCircle className="w-3 h-3" /> THÊM MỚI
                          </Button>
                        </div>
                        {inlineQuestions.length === 0 ? (
                          <p className="text-xs text-slate-400 italic">Chưa có câu hỏi nào được tạo inline.</p>
                        ) : (
                          <div className="space-y-2">
                             {inlineQuestions.map((q, idx) => (
                               <div key={idx} className="flex justify-between items-center text-xs p-2 bg-white rounded-lg border border-slate-200">
                                  <span className="truncate font-medium">{q.content}</span>
                                  <Button 
                                    type="button" 
                                    variant="ghost" 
                                    size="icon" 
                                    className="h-6 w-6 text-red-400 hover:text-red-600"
                                    onClick={() => setInlineQuestions(inlineQuestions.filter((_, i) => i !== idx))}
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </Button>
                               </div>
                             ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Right Column: Question Picker & Live Preview */}
                    <div className="space-y-8 h-full flex flex-col">
                      <div className="space-y-4">
                        <Label className="text-xs font-black uppercase tracking-widest text-slate-400">Chọn câu hỏi từ ngân hàng</Label>
                        <FormField
                          control={form.control}
                          name="questionIds"
                          render={({ field }) => (
                            <FormItem>
                              <FormControl>
                                <QuestionSelector 
                                  courseId={courseId} 
                                  selectedIds={field.value || []} 
                                  onChange={field.onChange} 
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="flex-1 min-h-[400px]">
                        <Label className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4 block">Giao diện học sinh (Live Preview)</Label>
                        <ExamPreview 
                          title={form.watch('title')}
                          duration={form.watch('duration')}
                          questionCount={(form.watch('questionIds') || []).length}
                          inlineQuestions={inlineQuestions}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-8 py-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3 rounded-b-[2.5rem]">
                  <Button type="button" variant="ghost" className="rounded-xl font-bold h-12 px-6" onClick={() => setIsModalOpen(false)}>Hủy</Button>
                  <Button type="submit" disabled={submitting} className="h-12 px-10 rounded-xl bg-primary text-white font-black shadow-lg shadow-primary/20 transition-all active:scale-95">
                    {submitting ? 'ĐANG XỬ LÝ...' : 'XUẤT BẢN ĐỀ THI'}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50/50">
            <TableRow className="hover:bg-transparent border-slate-100">
              <TableHead className="py-6 px-8 font-black text-xs uppercase tracking-widest text-slate-400">Thông tin đề thi</TableHead>
              <TableHead className="py-6 font-black text-xs uppercase tracking-widest text-slate-400">Thời lượng</TableHead>
              <TableHead className="py-6 font-black text-xs uppercase tracking-widest text-slate-400">Câu hỏi</TableHead>
              <TableHead className="py-6 font-black text-xs uppercase tracking-widest text-slate-400">Trạng thái</TableHead>
              <TableHead className="py-6 px-8 text-right font-black text-xs uppercase tracking-widest text-slate-400">Hành động</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={5} className="text-center py-20 text-slate-400 font-bold animate-pulse">Đang tải danh sách...</TableCell></TableRow>
            ) : exams.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center py-20 text-slate-400 font-medium italic">Chưa có đề thi nào được tạo.</TableCell></TableRow>
            ) : (
              exams.map((exam) => (
                <TableRow key={exam._id} className="hover:bg-slate-50/50 transition-colors border-slate-50">
                  <TableCell className="py-6 px-8">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-600 shadow-sm">
                        <FileText className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="font-black text-slate-900 leading-none mb-1.5">{exam.title}</div>
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                          <CheckCircle2 className="w-3 h-3 text-emerald-500" /> {exam.courseId?.title || 'Unknown Course'}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="py-6">
                    <div className="flex items-center gap-2 font-black text-slate-700">
                      <Clock className="w-4 h-4 text-slate-300"/> {exam.duration} phút
                    </div>
                  </TableCell>
                  <TableCell className="py-6 font-black text-slate-700">
                     <Badge variant="secondary" className="rounded-lg bg-slate-100 text-slate-600 border-none font-bold">
                        {exam.questionIds?.length || 0} câu
                     </Badge>
                  </TableCell>
                  <TableCell className="py-6">
                    <Badge className="bg-emerald-50 text-emerald-600 border-none font-black text-[10px] uppercase tracking-widest px-3 py-1 rounded-full">
                      Đã xuất bản
                    </Badge>
                  </TableCell>
                  <TableCell className="py-6 px-8 text-right">
                    <div className="flex justify-end gap-2">
                       <Button variant="ghost" size="icon" className="rounded-xl hover:bg-slate-100 text-slate-400">
                          <MoreVertical className="w-4 h-4" />
                       </Button>
                       <Button 
                        variant="ghost" 
                        size="icon" 
                        className="rounded-xl text-red-400 hover:text-red-600 hover:bg-red-50" 
                        onClick={() => handleDelete(exam._id)}
                       >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <InlineQuestionModal 
        open={isInlineModalOpen} 
        onOpenChange={setIsInlineModalOpen} 
        onSave={(q) => setInlineQuestions([...inlineQuestions, q])} 
      />
    </div>
  );
}
