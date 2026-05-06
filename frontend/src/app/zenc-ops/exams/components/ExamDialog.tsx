'use client';

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface ExamDialogProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  editingId: string | null;
  formData: { title: string; description: string; courseId: string; timeLimit: number; status: string };
  setFormData: (data: any) => void;
  courses: any[];
  onSave: (e: React.FormEvent) => void;
  submitting: boolean;
}

export function ExamDialog({
  isOpen,
  setIsOpen,
  editingId,
  formData,
  setFormData,
  courses,
  onSave,
  submitting,
}: ExamDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="rounded-2xl max-w-md bg-white border-slate-100 shadow-xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-slate-800">
            {editingId ? 'Chỉnh sửa Bài thi' : 'Tạo Bài thi mới'}
          </DialogTitle>
          <DialogDescription className="text-slate-500">
            Nhập thông tin bài thi và cài đặt thời gian.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSave} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="title" className="font-semibold text-slate-700">Tên bài thi</Label>
            <Input 
              id="title" 
              className="h-11 rounded-xl bg-slate-50/50 focus:bg-white border-slate-200" 
              value={formData.title} 
              onChange={e => setFormData({ ...formData, title: e.target.value })} 
              required 
              placeholder="Vd: Đề thi thử THPT Quốc Gia" 
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="courseId" className="font-semibold text-slate-700">Môn học</Label>
            <Select 
              value={formData.courseId} 
              onValueChange={(val) => setFormData({ ...formData, courseId: val || '' })} 
              required
            >
              <SelectTrigger className="h-11 rounded-xl bg-slate-50/50 focus:bg-white border-slate-200">
                <SelectValue placeholder="Chọn môn học" />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                {courses.map(c => (
                  <SelectItem key={c._id} value={c._id} className="rounded-lg">{c.title}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="timeLimit" className="font-semibold text-slate-700">Thời gian (Phút)</Label>
              <Input 
                id="timeLimit" 
                type="number" 
                min={1} 
                className="h-11 rounded-xl bg-slate-50/50 focus:bg-white border-slate-200" 
                value={formData.timeLimit} 
                onChange={e => setFormData({ ...formData, timeLimit: parseInt(e.target.value) || 0 })} 
                required 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="totalScore" className="font-semibold text-slate-700">Tổng điểm bài thi</Label>
              <Input 
                id="totalScore" 
                type="number" 
                min={1} 
                className="h-11 rounded-xl bg-slate-50/50 focus:bg-white border-slate-200" 
                value={formData.totalScore || 10} 
                onChange={e => setFormData({ ...formData, totalScore: parseInt(e.target.value) || 0 })} 
                required 
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label className="font-semibold text-slate-700">Trạng thái</Label>
            <Select 
              value={formData.status} 
              onValueChange={(val) => setFormData({ ...formData, status: val || 'draft' })}
            >
              <SelectTrigger className="h-11 rounded-xl bg-slate-50/50 focus:bg-white border-slate-200">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                <SelectItem value="draft" className="rounded-lg">Bản nháp</SelectItem>
                <SelectItem value="published" className="rounded-lg">Xuất bản</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <DialogFooter className="pt-4 flex sm:justify-end gap-2">
            <Button 
              type="button" 
              variant="ghost" 
              className="rounded-xl border border-slate-200" 
              onClick={() => setIsOpen(false)}
            >
              Hủy
            </Button>
            <Button 
              type="submit" 
              className="rounded-xl bg-purple-600 hover:bg-purple-700 text-white shadow-md shadow-purple-600/20" 
              disabled={submitting}
            >
              {submitting ? 'Đang lưu...' : 'Lưu bài thi'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
