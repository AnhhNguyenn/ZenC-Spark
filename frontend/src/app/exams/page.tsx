'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/axios';
import { PermissionProtect } from '@/components/auth/PermissionProtect';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { BookOpen, FlaskConical, Calculator, Atom, FileText, Beaker } from 'lucide-react';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import Link from 'next/link';

export default function ExamsPage() {
  const [exams, setExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, pending, completed

  useEffect(() => {
    const fetchExams = async () => {
      try {
        const response = await api.get('/exams');
        // Add some mock subjects/colors if not present from API
        // Ensure data is array
        if (Array.isArray(response.data.data)) {
          const formattedData = response.data.data.map((exam: any) => ({
            ...exam,
            subject: exam.subject || 'Khác',
            status: exam.status || 'pending',
            questionCount: exam.questionIds?.length || 0,
            duration: exam.duration || 0
          }));
          setExams(formattedData);
        } else {
          setExams([]);
        }
      } catch (err) {
        console.error('Failed to fetch exams:', err);
        setExams([]); // Set empty array instead of hardcoded data
      } finally {
        setLoading(false);
      }
    };
    fetchExams();
  }, []);

  const getSubjectIcon = (subject: string) => {
    switch (subject?.toLowerCase()) {
      case 'toán học':
      case 'toán':
        return { icon: Calculator, color: 'text-emerald-600', bg: 'bg-emerald-100' };
      case 'vật lý':
        return { icon: Atom, color: 'text-orange-600', bg: 'bg-orange-100' };
      case 'hóa học':
        return { icon: FlaskConical, color: 'text-amber-600', bg: 'bg-amber-100' };
      case 'sinh học':
        return { icon: Beaker, color: 'text-green-600', bg: 'bg-green-100' };
      default:
        return { icon: FileText, color: 'text-rose-600', bg: 'bg-rose-100' };
    }
  };

  const filteredExams = exams.filter(exam => {
    if (filter === 'all') return true;
    return exam.status === filter;
  });

  return (
    <PermissionProtect fallback={<div className="p-8 text-center text-red-500">Access Denied. Please log in.</div>}>
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight uppercase border-b pb-4">Thi trắc nghiệm</h1>
        
        <div className="flex flex-col space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-800">Danh sách bài thi</h2>
            
            <div className="flex space-x-2 p-1 bg-slate-100 rounded-xl">
              <button 
                onClick={() => setFilter('all')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filter === 'all' ? 'bg-primary text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'}`}
              >
                Tất cả
              </button>
              <button 
                onClick={() => setFilter('pending')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filter === 'pending' ? 'bg-primary text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'}`}
              >
                Chưa làm
              </button>
              <button 
                onClick={() => setFilter('completed')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filter === 'completed' ? 'bg-primary text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'}`}
              >
                Đã làm
              </button>
            </div>
          </div>

          {loading ? (
            <div className="py-20 flex justify-center">
              <LoadingSpinner text="Đang tải danh sách bài thi..." />
            </div>
          ) : filteredExams.length === 0 ? (
            <div className="text-center p-16 border border-dashed rounded-2xl bg-white">
              <FileText className="mx-auto h-12 w-12 text-slate-300 mb-4" />
              <p className="text-slate-500 font-medium">Không có bài thi nào trong mục này.</p>
            </div>
          ) : (
            <Card className="rounded-2xl border-slate-100 shadow-sm overflow-hidden bg-white">
              <CardContent className="p-0">
                <div className="divide-y divide-slate-100">
                  {filteredExams.map((exam) => {
                    const { icon: Icon, color, bg } = getSubjectIcon(exam.subject);
                    
                    return (
                      <div key={exam._id} className="p-5 px-6 hover:bg-slate-50 transition-colors flex items-center justify-between group">
                        <div className="flex items-center space-x-5">
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${bg} ${color}`}>
                            <Icon className="h-6 w-6" />
                          </div>
                          <div>
                            <h3 className="text-base font-bold text-slate-800 group-hover:text-primary transition-colors mb-1">{exam.title}</h3>
                            <div className="flex items-center text-sm text-slate-500 space-x-3 font-medium">
                              <span className="flex items-center">
                                <span className="w-1.5 h-1.5 rounded-full bg-slate-300 mr-2"></span>
                                {exam.duration} phút
                              </span>
                              <span className="flex items-center">
                                <span className="w-1.5 h-1.5 rounded-full bg-slate-300 mr-2"></span>
                                {exam.questionCount} câu
                              </span>
                            </div>
                          </div>
                        </div>
                        
                        <div>
                          {exam.status === 'completed' ? (
                            <Link href={`/results/${exam._id}`}>
                              <Button variant="outline" className="h-10 px-6 rounded-xl font-semibold border-slate-200 text-slate-600 hover:bg-slate-100">Xem kết quả</Button>
                            </Link>
                          ) : (
                            <Link href={`/exams/${exam._id}/take`}>
                              <Button className="h-10 px-8 rounded-xl font-semibold bg-primary hover:bg-primary/90 shadow-md shadow-primary/20">Làm bài</Button>
                            </Link>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </PermissionProtect>
  );
}
