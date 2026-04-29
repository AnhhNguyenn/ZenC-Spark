'use client';

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface SubjectDialogProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  editingId: string | null;
  formData: { title: string; description: string };
  setFormData: (data: any) => void;
  onSave: (e: React.FormEvent) => void;
  submitting: boolean;
}

export function SubjectDialog({
  isOpen,
  setIsOpen,
  editingId,
  formData,
  setFormData,
  onSave,
  submitting,
}: SubjectDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="rounded-2xl bg-white sm:max-w-md border-slate-100 shadow-xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-slate-800">
            {editingId ? 'Chỉnh sửa Môn học' : 'Thêm Môn học mới'}
          </DialogTitle>
          <DialogDescription className="text-slate-500">
            Điền thông tin chi tiết về môn học.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSave} className="space-y-5 pt-4">
          <div className="space-y-2">
            <Label htmlFor="title" className="font-semibold text-slate-700">Tên môn học</Label>
            <Input 
              id="title" 
              className="h-11 rounded-xl bg-slate-50/50 focus:bg-white border-slate-200" 
              value={formData.title} 
              onChange={e => setFormData({ ...formData, title: e.target.value })} 
              required 
              placeholder="Vd: Toán học 12" 
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description" className="font-semibold text-slate-700">Mô tả chi tiết</Label>
            <Input 
              id="description" 
              className="h-11 rounded-xl bg-slate-50/50 focus:bg-white border-slate-200" 
              value={formData.description} 
              onChange={e => setFormData({ ...formData, description: e.target.value })} 
              placeholder="Mô tả về chương trình học..." 
            />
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
              className="bg-purple-600 hover:bg-purple-700 text-white rounded-xl shadow-md shadow-purple-600/20" 
              disabled={submitting}
            >
              {submitting ? 'Đang lưu...' : 'Lưu môn học'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
