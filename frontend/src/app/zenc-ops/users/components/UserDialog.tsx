'use client';

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface UserDialogProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  editingId: string | null;
  formData: { fullName: string; email: string; password?: string; roleId: string };
  setFormData: (data: any) => void;
  roles: any[];
  onSave: (e: React.FormEvent) => void;
  submitting: boolean;
}

export function UserDialog({
  isOpen,
  setIsOpen,
  editingId,
  formData,
  setFormData,
  roles,
  onSave,
  submitting,
}: UserDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="rounded-2xl bg-white max-w-md border-slate-100 shadow-xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-slate-800">
            {editingId ? 'Chỉnh sửa Người dùng' : 'Thêm Người dùng mới'}
          </DialogTitle>
          <DialogDescription className="text-slate-500">
            {editingId ? 'Thay đổi thông tin tài khoản' : 'Tạo tài khoản mới cho Học viên, Giáo viên hoặc Admin.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSave} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="fullName" className="font-semibold text-slate-700">Họ và tên</Label>
            <Input 
              id="fullName" 
              className="h-11 rounded-xl bg-slate-50/50 focus:bg-white border-slate-200" 
              value={formData.fullName} 
              onChange={e => setFormData({ ...formData, fullName: e.target.value })} 
              required 
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email" className="font-semibold text-slate-700">Email</Label>
            <Input 
              id="email" 
              type="email" 
              className="h-11 rounded-xl bg-slate-50/50 focus:bg-white border-slate-200" 
              value={formData.email} 
              onChange={e => setFormData({ ...formData, email: e.target.value })} 
              required 
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" className="font-semibold text-slate-700">Mật khẩu</Label>
            <Input 
              id="password" 
              type="password" 
              className="h-11 rounded-xl bg-slate-50/50 focus:bg-white border-slate-200" 
              value={formData.password || ''} 
              onChange={e => setFormData({ ...formData, password: e.target.value })} 
              required={!editingId} 
              placeholder={editingId ? 'Để trống nếu không muốn đổi' : ''} 
            />
          </div>
          <div className="space-y-2">
            <Label className="font-semibold text-slate-700">Vai trò</Label>
            <Select 
              value={formData.roleId} 
              onValueChange={(val) => setFormData({ ...formData, roleId: val || '' })} 
              required
            >
              <SelectTrigger className="h-11 rounded-xl bg-slate-50/50 focus:bg-white border-slate-200 text-sm font-bold uppercase">
                <SelectValue placeholder="Chọn vai trò" />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                {roles.map(r => (
                  <SelectItem key={r._id} value={r._id} className="rounded-lg text-sm uppercase font-bold">
                    {r.name}
                  </SelectItem>
                ))}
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
              {submitting ? 'Đang lưu...' : 'Lưu thông tin'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
