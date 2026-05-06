'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/axios';
import { PermissionProtect } from '@/components/auth/PermissionProtect';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { 
  ArrowLeft, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Trophy, 
  Target, 
  BarChart3, 
  ChevronRight,
  FileText,
  AlertCircle
} from 'lucide-react';
import Link from 'next/link';

export default function ResultPage() {
  const params = useParams();
  const router = useRouter();
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const searchParams = new URLSearchParams(window.location.search);
        const isSpecificResult = searchParams.get('type') === 'result';
        
        const endpoint = isSpecificResult 
          ? `/exams/results/${params.id}` 
          : `/exams/${params.id}/result`;
          
        const response = await api.get(endpoint);
        setResult(response.data);
      } catch (error) {
        console.error('Failed to fetch result');
        setResult(null);
      } finally {
        setLoading(false);
      }
    };
    if (params.id) fetchResult();
  }, [params.id]);

  const formatTime = (seconds: number) => {
    if (!seconds) return '00:00';
    const totalSec = Math.floor(seconds);
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60).toString().padStart(2, '0');
    const s = (totalSec % 60).toString().padStart(2, '0');
    return h > 0 ? `${h}:${m}:${s}` : `${m}:${s}`;
  };

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 space-y-4">
      <LoadingSpinner />
      <p className="text-slate-400 font-black uppercase tracking-[0.2em] animate-pulse">Đang chuẩn bị kết quả...</p>
    </div>
  );

  if (!result) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-6 text-center">
      <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mb-6">
        <AlertCircle className="w-12 h-12 text-red-500" />
      </div>
      <h2 className="text-3xl font-black text-slate-900 mb-2 uppercase tracking-tight">Không tìm thấy kết quả</h2>
      <p className="text-slate-500 font-bold mb-8 uppercase tracking-widest">Vui lòng kiểm tra lại đường dẫn hoặc hoàn thành bài thi trước.</p>
      <Link href="/exams">
        <Button className="h-14 px-10 rounded-2xl bg-primary shadow-xl shadow-primary/20 font-black">XEM DANH SÁCH BÀI THI</Button>
      </Link>
    </div>
  );

  const score10 = ((result.percentage / 100) * (result.totalScore || 10)).toFixed(1);
  const isPass = parseFloat(score10) >= 5.0;

  return (
    <PermissionProtect fallback={<div className="p-8 text-center text-red-500">Access Denied</div>}>
      <div className="min-h-screen bg-[#F8FAFC]">
        {/* Header - Fixed & Premium */}
        <div className="w-full border-b border-slate-100 bg-white/80 backdrop-blur-xl py-5 px-6 md:px-12 flex justify-center sticky top-0 z-50 shadow-sm">
          <div className="w-full max-w-7xl flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <Link href="/results" className="w-12 h-12 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 hover:text-primary hover:border-primary/20 transition-all shadow-sm group">
                <ArrowLeft className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
              </Link>
              <div>
                <h1 className="text-lg md:text-xl font-black text-slate-900 tracking-tight leading-none mb-1 uppercase">Chi tiết kết quả</h1>
                <div className="flex items-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                   {result.examId?.title || 'Bài thi trắc nghiệm'}
                </div>
              </div>
            </div>
            
            <Link href="/dashboard">
              <Button variant="outline" className="hidden md:flex h-12 px-6 rounded-xl font-black text-primary border-primary/10 hover:bg-primary/5 transition-all active:scale-95">
                VỀ TRANG CHỦ
              </Button>
            </Link>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 md:px-12 py-8 md:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Stats Sidebar */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-200/50 flex flex-col items-center text-center relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-primary/5 to-transparent"></div>
                
                <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mb-6 relative z-10">
                   <Trophy className="w-12 h-12 text-primary" />
                </div>

                <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.3em] mb-4 relative z-10">Điểm số tổng kết</h3>
                <div className="text-8xl font-black text-primary tracking-tighter mb-2 relative z-10 drop-shadow-sm">
                  {score10}
                </div>
                <div className="text-xs font-black text-slate-300 mb-8 uppercase tracking-widest relative z-10">Thang điểm 10</div>

                <div className="w-full grid grid-cols-2 gap-4 relative z-10">
                  <div className="bg-slate-50 p-5 rounded-[2rem] border border-slate-100">
                    <Target className="w-5 h-5 text-emerald-500 mx-auto mb-2" />
                    <div className="text-[10px] font-black text-slate-400 uppercase mb-1">Đúng</div>
                    <div className="text-xl font-black text-slate-800">{result.correctCount}/{result.totalQuestions}</div>
                  </div>
                  <div className="bg-slate-50 p-5 rounded-[2rem] border border-slate-100">
                    <Clock className="w-5 h-5 text-primary mx-auto mb-2" />
                    <div className="text-[10px] font-black text-slate-400 uppercase mb-1">Thời gian</div>
                    <div className="text-xl font-black text-slate-800">{formatTime(result.timeTaken)}</div>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900 p-8 rounded-[3rem] shadow-2xl relative overflow-hidden group">
                <div className="absolute -right-4 -bottom-4 w-32 h-32 bg-white/5 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700"></div>
                <h4 className="text-white font-black text-lg mb-6 uppercase tracking-widest flex items-center">
                  <BarChart3 className="w-5 h-5 mr-3 text-primary" />
                  Đánh giá năng lực
                </h4>
                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between text-xs font-black text-slate-400 uppercase tracking-widest mb-3">
                      <span>Tỉ lệ chính xác</span>
                      <span className="text-primary">{result.percentage}%</span>
                    </div>
                    <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-primary shadow-[0_0_15px_rgba(var(--primary-rgb),0.5)] transition-all duration-1000"
                        style={{ width: `${result.percentage}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className={`p-5 rounded-2xl border ${isPass ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-red-500/10 border-red-500/20'}`}>
                    <p className={`text-sm font-black uppercase tracking-widest text-center ${isPass ? 'text-emerald-400' : 'text-red-400'}`}>
                      {isPass ? 'Bạn đã vượt qua bài thi!' : 'Bạn cần cố gắng thêm!'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Questions Detail Area */}
            <div className="lg:col-span-8 space-y-6">
              <div className="flex items-center justify-between mb-2 px-4">
                <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight flex items-center">
                   <FileText className="w-6 h-6 mr-3 text-primary" />
                   Phân tích chi tiết bài làm
                </h3>
                <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{result.totalQuestions} Câu hỏi</span>
              </div>

              <div className="space-y-6">
                {result.answers.map((answer: any, index: number) => {
                  const isCorrect = answer.isCorrect;
                  return (
                    <div key={index} className="group bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40 overflow-hidden hover:shadow-primary/5 transition-all duration-300">
                      <div className={`h-2 w-full ${isCorrect ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                      <div className="p-8 md:p-10">
                        <div className="flex items-start justify-between mb-6">
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xl shadow-sm
                            ${isCorrect ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}
                          `}>
                            {index + 1}
                          </div>
                          <div className={`flex items-center px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest
                            ${isCorrect ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-red-50 text-red-600 border border-red-100'}
                          `}>
                            {isCorrect ? (
                              <><CheckCircle2 className="w-3.5 h-3.5 mr-2" /> Trả lời đúng</>
                            ) : (
                              <><XCircle className="w-3.5 h-3.5 mr-2" /> Trả lời sai</>
                            )}
                          </div>
                        </div>

                        <h4 className="text-lg md:text-xl font-bold text-slate-800 mb-8 leading-snug">
                          {answer.questionId?.content || 'Nội dung câu hỏi không khả dụng'}
                        </h4>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className={`p-5 rounded-2xl border-2 flex items-center transition-all
                            ${isCorrect ? 'bg-emerald-50/50 border-emerald-100' : 'bg-red-50/50 border-red-100'}
                          `}>
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-black mr-4
                               ${isCorrect ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'}
                            `}>
                              {answer.selectedAnswer || 'N/A'}
                            </div>
                            <div>
                               <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Đáp án của bạn</div>
                               <div className="font-bold text-slate-700">Lựa chọn {answer.selectedAnswer}</div>
                            </div>
                          </div>

                          {!isCorrect && (
                             <div className="p-5 rounded-2xl border-2 border-emerald-100 bg-emerald-50/30 flex items-center">
                                <div className="w-8 h-8 rounded-lg bg-emerald-500 text-white flex items-center justify-center font-black mr-4">
                                   {answer.questionId?.correctAnswer || '?'}
                                </div>
                                <div>
                                   <div className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-0.5">Đáp án đúng</div>
                                   <div className="font-bold text-slate-700">Lựa chọn {answer.questionId?.correctAnswer}</div>
                                </div>
                             </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              
              <div className="py-12 flex flex-col items-center">
                 <div className="w-16 h-1 bg-slate-200 rounded-full mb-8"></div>
                 <Button 
                   onClick={() => router.push('/exams')}
                   className="h-16 px-12 rounded-[2rem] bg-slate-900 hover:bg-black text-white font-black text-lg shadow-2xl transition-all active:scale-95 uppercase tracking-widest"
                 >
                   Tiếp tục ôn tập
                 </Button>
              </div>
            </div>

          </div>
        </div>
      </div>
    </PermissionProtect>
  );
}
