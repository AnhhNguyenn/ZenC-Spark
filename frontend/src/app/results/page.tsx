'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/axios';
import { PermissionProtect } from '@/components/auth/PermissionProtect';
import { Button } from '@/components/ui/button';
import { 
  History, 
  CheckCircle2, 
  XCircle, 
  Calendar, 
  FileText, 
  ChevronRight, 
  Award,
  Search,
  Filter,
  Clock,
  Target
} from 'lucide-react';
import Link from 'next/link';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

export default function ExamHistoryPage() {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get('/exams/history/me');
        setHistory(Array.isArray(res.data) ? res.data : (res.data?.data || []));
      } catch (error) {
        console.error('Failed to fetch history', error);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      year: 'numeric', month: 'long', day: '2-digit',
      hour: '2-digit', minute: '2-digit'
    });
  };

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 space-y-4">
      <LoadingSpinner />
      <p className="text-slate-400 font-black uppercase tracking-[0.2em] animate-pulse">Đang tải lịch sử bài thi...</p>
    </div>
  );

  return (
    <PermissionProtect fallback={<div className="p-8 text-center text-red-500">Access Denied</div>}>
      <div className="min-h-screen bg-[#F8FAFC] py-12 px-4 md:px-12">
        <div className="max-w-6xl mx-auto space-y-10">
          
          {/* Header Section */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
            <div className="space-y-2">
              <div className="flex items-center text-primary font-black text-xs uppercase tracking-[0.3em] mb-2">
                <History className="w-4 h-4 mr-2" /> Hồ sơ cá nhân
              </div>
              <h1 className="text-4xl font-black text-slate-900 tracking-tight uppercase leading-none">Nhật ký bài thi</h1>
              <p className="text-slate-500 font-bold uppercase tracking-widest text-sm">Theo dõi tiến trình và kết quả học tập của bạn</p>
            </div>
            
            <div className="flex gap-3 w-full md:w-auto">
              <div className="relative flex-1 md:w-64 group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                <input 
                  type="text" 
                  placeholder="Tìm kiếm bài thi..." 
                  className="w-full h-12 pl-12 pr-4 bg-white border border-slate-100 rounded-2xl text-sm font-bold focus:outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary/20 transition-all shadow-sm"
                />
              </div>
              <Button variant="outline" className="h-12 w-12 rounded-2xl p-0 border-slate-100 bg-white hover:bg-slate-50 shadow-sm">
                 <Filter className="w-4 h-4 text-slate-500" />
              </Button>
            </div>
          </div>

          {/* Stats Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
             <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/30 flex items-center space-x-5">
                <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 shadow-inner">
                   <FileText className="w-6 h-6" />
                </div>
                <div>
                   <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Tổng số bài thi</div>
                   <div className="text-2xl font-black text-slate-900">{history.length}</div>
                </div>
             </div>
             <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/30 flex items-center space-x-5">
                <div className="w-14 h-14 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 shadow-inner">
                   <Award className="w-6 h-6" />
                </div>
                <div>
                   <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Số bài đạt</div>
                   <div className="text-2xl font-black text-slate-900">
                     {history.filter(h => ((h.percentage || 0) / 10) >= 5).length}
                   </div>
                </div>
             </div>
             <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/30 flex items-center space-x-5">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                   <Target className="w-6 h-6" />
                </div>
                <div>
                   <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Điểm trung bình</div>
                   <div className="text-2xl font-black text-slate-900">
                     {history.length > 0 
                       ? (history.reduce((acc, curr) => acc + (curr.percentage || 0), 0) / history.length / 10).toFixed(1)
                       : '0.0'
                     }
                   </div>
                </div>
             </div>
          </div>

          {/* History List */}
          <div className="space-y-4">
            {history.length > 0 ? (
              history.map((record, index) => {
                const score10 = ((record.percentage || 0) / 10).toFixed(1);
                const isPass = parseFloat(score10) >= 5.0;

                return (
                  <div 
                    key={record._id} 
                    className="group bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/20 p-6 md:p-8 flex flex-col md:flex-row items-center gap-6 hover:shadow-primary/5 hover:border-primary/10 transition-all duration-300 relative overflow-hidden"
                  >
                    <div className={`absolute left-0 top-0 h-full w-1.5 ${isPass ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                    
                    <div className="w-16 h-16 rounded-3xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-primary group-hover:text-white transition-all duration-500 shadow-inner">
                       <FileText className="w-8 h-8" />
                    </div>

                    <div className="flex-1 text-center md:text-left space-y-1">
                      <h3 className="text-xl font-black text-slate-800 group-hover:text-primary transition-colors duration-300 uppercase tracking-tight">
                        {record.examId?.title || record.exam?.title || 'Bài thi trắc nghiệm'}
                      </h3>
                      <div className="flex flex-wrap justify-center md:justify-start items-center gap-4 text-xs font-bold text-slate-400">
                        <div className="flex items-center">
                          <Calendar className="w-3.5 h-3.5 mr-1.5" />
                          {formatDate(record.submittedAt || record.createdAt)}
                        </div>
                        <div className="w-1 h-1 bg-slate-200 rounded-full hidden md:block"></div>
                        <div className="flex items-center">
                          <Clock className="w-3.5 h-3.5 mr-1.5" />
                          {Math.floor(record.timeTaken / 60)} phút {(record.timeTaken % 60)} giây
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-8">
                       <div className="text-center">
                          <div className={`text-4xl font-black tracking-tighter ${isPass ? 'text-emerald-500' : 'text-red-500'}`}>
                            {score10}
                          </div>
                          <div className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Điểm / 10</div>
                       </div>

                       <div className="hidden sm:block">
                         {isPass ? (
                           <div className="flex items-center px-4 py-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 text-[10px] font-black uppercase tracking-widest">
                              <CheckCircle2 className="w-3.5 h-3.5 mr-2" /> Hoàn thành
                           </div>
                         ) : (
                           <div className="flex items-center px-4 py-2 rounded-xl bg-red-50 text-red-600 border border-red-100 text-[10px] font-black uppercase tracking-widest">
                              <XCircle className="w-3.5 h-3.5 mr-2" /> Chưa đạt
                           </div>
                         )}
                       </div>

                       <Link href={`/results/${record._id}?type=result`}>
                         <Button className="w-12 h-12 rounded-2xl bg-slate-900 hover:bg-black text-white p-0 shadow-lg shadow-slate-200 group-hover:scale-110 transition-all duration-300">
                            <ChevronRight className="w-6 h-6" />
                         </Button>
                       </Link>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="bg-white rounded-[3rem] p-20 border-4 border-dashed border-slate-100 flex flex-col items-center justify-center text-center space-y-6">
                <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center">
                   <History className="w-12 h-12 text-slate-200" />
                </div>
                <div>
                   <h3 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Chưa có nhật ký bài thi</h3>
                   <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mt-2">Bắt đầu bài thi đầu tiên của bạn ngay bây giờ</p>
                </div>
                <Link href="/exams">
                  <Button className="h-16 px-12 rounded-[2rem] bg-primary shadow-2xl shadow-primary/30 font-black text-lg uppercase tracking-widest">Khám phá ngay</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </PermissionProtect>
  );
}


