'use client';

import { useEffect, useState, useRef } from 'react';
import { api } from '@/lib/axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Plus, Trash2, FileText, UploadCloud, FileIcon, Presentation, File } from 'lucide-react';
import { PermissionProtect } from '@/components/auth/PermissionProtect';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

export default function AdminDocumentsPage() {
  const [documents, setDocuments] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [courseId, setCourseId] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [docsRes, coursesRes] = await Promise.all([
        api.get('/documents'),
        api.get('/courses')
      ]);
      setDocuments(docsRes.data.data || []);
      setCourses(coursesRes.data.data || []);
    } catch (error) {
      toast.error('Lỗi khi tải dữ liệu tài liệu');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateModal = () => {
    setTitle('');
    setCourseId('');
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setIsModalOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      toast.error('Vui lòng chọn file để tải lên');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('courseId', courseId);
      formData.append('file', file);

      await api.post('/documents', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      toast.success('Tải tài liệu lên thành công');
      setIsModalOpen(false);
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Lỗi khi tải tài liệu lên');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bạn có chắc chắn muốn xóa tài liệu này? Không thể khôi phục sau khi xóa.')) return;
    try {
      await api.delete(`/documents/${id}`);
      toast.success('Đã xóa tài liệu');
      fetchData();
    } catch (error: any) {
      toast.error('Lỗi khi xóa tài liệu');
    }
  };

  const getFileIcon = (type: string) => {
    switch (type?.toLowerCase()) {
      case 'pdf': return <FileText className="w-6 h-6 text-red-500" />;
      case 'doc': 
      case 'docx': return <FileIcon className="w-6 h-6 text-blue-500" />;
      case 'ppt': 
      case 'pptx': return <Presentation className="w-6 h-6 text-orange-500" />;
      default: return <File className="w-6 h-6 text-slate-500" />;
    }
  };

  const formatSize = (bytes: number) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <PermissionProtect allowedPermissions={['DOCUMENT_CREATE', 'DOCUMENT_DELETE', 'DOCUMENT_READ']} fallback={<div className="p-8 text-center text-red-500 font-semibold">Access Denied.</div>}>
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800 uppercase">Quản lý Tài Liệu</h1>
            <p className="text-muted-foreground mt-1 text-sm">Upload và quản lý giáo trình, đề cương môn học.</p>
          </div>

          <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <Button className="gap-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl shadow-md shadow-purple-600/20" onClick={openCreateModal}>
              <UploadCloud className="w-4 h-4"/> Upload Tài Liệu
            </Button>
            <DialogContent className="rounded-2xl max-w-md">
              <DialogHeader>
                <DialogTitle className="text-xl">Upload Tài Liệu Mới</DialogTitle>
                <DialogDescription>Chọn file PDF, Word hoặc PowerPoint để tải lên hệ thống.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleUpload} className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="title" className="font-semibold text-slate-700">Tên tài liệu</Label>
                  <Input id="title" className="h-11 rounded-xl bg-slate-50 focus:bg-white" value={title} onChange={e => setTitle(e.target.value)} required placeholder="Vd: Đề cương Toán 12" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="courseId" className="font-semibold text-slate-700">Thuộc môn học</Label>
                  <Select value={courseId} onValueChange={(val) => setCourseId(val || '')} required>
                    <SelectTrigger className="h-11 rounded-xl bg-slate-50 focus:bg-white">
                      <SelectValue placeholder="Chọn môn học" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      {courses.map(c => (
                        <SelectItem key={c._id} value={c._id} className="rounded-lg">{c.title}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="file" className="font-semibold text-slate-700">File tài liệu đính kèm</Label>
                  <div className="relative">
                    <Input id="file" type="file" ref={fileInputRef} onChange={handleFileChange} className="h-11 rounded-xl bg-slate-50 focus:bg-white pt-2.5 cursor-pointer" required />
                  </div>
                  <p className="text-xs text-slate-400 mt-1">Hỗ trợ .pdf, .doc, .docx, .ppt. Tối đa 10MB.</p>
                </div>
                <DialogFooter className="pt-4">
                  <Button type="button" variant="outline" className="rounded-xl" onClick={() => setIsModalOpen(false)}>Hủy</Button>
                  <Button type="submit" className="rounded-xl bg-purple-600 hover:bg-purple-700 text-white" disabled={submitting || !file}>
                    {submitting ? 'Đang tải lên...' : 'Bắt đầu Upload'}
                  </Button>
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
                  <TableHead className="font-semibold text-slate-600 h-12">Tên tài liệu</TableHead>
                  <TableHead className="font-semibold text-slate-600 h-12">Môn học</TableHead>
                  <TableHead className="font-semibold text-slate-600 h-12 text-center">Dung lượng</TableHead>
                  <TableHead className="font-semibold text-slate-600 text-right h-12">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-slate-50">
                {loading ? (
                  <TableRow><TableCell colSpan={5} className="py-20"><div className="flex justify-center"><LoadingSpinner text="Đang tải dữ liệu..." /></div></TableCell></TableRow>
                ) : documents.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="py-20 text-center">
                      <div className="flex flex-col items-center justify-center text-slate-400">
                        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                          <FileText className="w-8 h-8 text-slate-300" />
                        </div>
                        <p className="font-medium">Chưa có tài liệu nào.</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  documents.map((doc, index) => (
                    <TableRow key={doc._id} className="hover:bg-slate-50/50 transition-colors">
                      <TableCell className="py-4 text-center font-medium text-slate-500">{index + 1}</TableCell>
                      <TableCell className="py-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center shrink-0 border border-slate-100">
                            {getFileIcon(doc.fileType)}
                          </div>
                          <div>
                            <div className="font-bold text-slate-800 line-clamp-1">{doc.title}</div>
                            <div className="text-xs text-slate-500 font-medium uppercase">{doc.fileType}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="py-4 text-slate-600">
                        <span className="inline-flex px-2.5 py-1 rounded-md bg-slate-100 text-xs font-bold uppercase line-clamp-1 max-w-[200px]">
                          {doc.courseId?.title || 'Chưa phân loại'}
                        </span>
                      </TableCell>
                      <TableCell className="py-4 text-center text-slate-600 font-medium">
                        {formatSize(doc.fileSize)}
                      </TableCell>
                      <TableCell className="py-4 text-right space-x-2">
                        <Button variant="outline" size="icon" className="h-8 w-8 rounded-lg text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300" onClick={() => handleDelete(doc._id)}>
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
