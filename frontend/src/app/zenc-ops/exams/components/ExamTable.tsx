'use client';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { FileText, CheckCircle2, XCircle, Edit } from 'lucide-react';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

interface ExamTableProps {
  loading: boolean;
  exams: any[];
  onStatusChange: (id: string, checked: boolean) => void;
  onEdit: (exam: any) => void;
}

export function ExamTable({ loading, exams, onStatusChange, onEdit }: ExamTableProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-slate-50/80 border-b border-slate-100">
            <TableRow className="hover:bg-transparent">
              <TableHead className="font-semibold text-slate-600 h-12">Tên bài thi</TableHead>
              <TableHead className="font-semibold text-slate-600 h-12">Môn học</TableHead>
              <TableHead className="font-semibold text-slate-600 h-12">Thời gian</TableHead>
              <TableHead className="font-semibold text-slate-600 text-center h-12">Xuất bản</TableHead>
              <TableHead className="font-semibold text-slate-600 text-right h-12">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-slate-50">
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} className="py-20">
                  <div className="flex justify-center">
                    <LoadingSpinner className="text-purple-600" />
                  </div>
                </TableCell>
              </TableRow>
            ) : exams.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-20 text-center">
                  <div className="flex flex-col items-center justify-center text-slate-400">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                      <FileText className="w-8 h-8 text-slate-300" />
                    </div>
                    <p className="font-medium">Chưa có bài thi nào.</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              exams.map((exam) => (
                <TableRow key={exam._id} className="hover:bg-slate-50/50 transition-colors">
                  <TableCell className="py-4">
                    <div className="font-bold text-slate-800">{exam.title}</div>
                    <div className="text-xs text-slate-500 mt-1">{exam.totalQuestions || 0} câu hỏi</div>
                  </TableCell>
                  <TableCell className="py-4 text-slate-600">
                    <span className="inline-flex px-2.5 py-1 rounded-md bg-slate-100 text-xs font-bold uppercase">
                      {exam.courseId?.title || 'Chưa phân loại'}
                    </span>
                  </TableCell>
                  <TableCell className="py-4 text-slate-600 font-medium">
                    {exam.timeLimit || exam.duration} phút
                  </TableCell>
                  <TableCell className="py-4 text-center">
                    <div className="flex justify-center items-center gap-2">
                      {exam.status === 'published' || exam.isPublished ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <XCircle className="w-4 h-4 text-slate-300" />
                      )}
                      <Switch 
                        checked={exam.status === 'published' || exam.isPublished === true} 
                        onCheckedChange={(checked) => onStatusChange(exam._id, checked)}
                        className="data-[state=checked]:bg-emerald-500"
                      />
                    </div>
                  </TableCell>
                  <TableCell className="py-4 text-right space-x-2 pr-4">
                    <Button 
                      variant="outline" 
                      size="icon" 
                      className="h-8 w-8 rounded-lg text-blue-600 border-blue-200 hover:bg-blue-50 hover:border-blue-300" 
                      onClick={() => onEdit(exam)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
