'use client';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { BookOpen, Edit, Trash2 } from 'lucide-react';

interface SubjectTableProps {
  subjects: any[];
  onEdit: (subject: any) => void;
  onDelete: (id: string) => void;
}

export function SubjectTable({ subjects, onEdit, onDelete }: SubjectTableProps) {
  if (subjects.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400">
        <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mb-4 border border-slate-100">
          <BookOpen className="w-8 h-8 text-slate-300" />
        </div>
        <p className="font-semibold text-slate-700">Chưa có môn học nào</p>
        <p className="text-xs mt-1 text-slate-400">Nhấp vào 'Thêm Môn Học' để bắt đầu.</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden">
      <Table>
        <TableHeader className="bg-slate-50/50">
          <TableRow className="border-slate-100">
            <TableHead className="font-bold text-slate-700 w-[40%]">Tên Môn Học</TableHead>
            <TableHead className="font-bold text-slate-700 w-[40%]">Mô tả</TableHead>
            <TableHead className="font-bold text-slate-700 text-right w-[20%]">Thao tác</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {subjects.map((subject) => (
            <TableRow key={subject._id} className="hover:bg-slate-50/30 border-slate-100/80">
              <TableCell className="font-bold text-slate-800 py-4 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600 border border-purple-100 font-bold text-sm">
                  {subject.title.charAt(0).toUpperCase()}
                </div>
                {subject.title}
              </TableCell>
              <TableCell className="text-slate-500 text-sm max-w-sm truncate py-4">
                {subject.description || 'Không có mô tả'}
              </TableCell>
              <TableCell className="text-right py-4 pr-4">
                <div className="flex justify-end gap-2">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-slate-500 hover:text-purple-600 hover:bg-purple-50 rounded-lg" 
                    onClick={() => onEdit(subject)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg" 
                    onClick={() => onDelete(subject._id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
