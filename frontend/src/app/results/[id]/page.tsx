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
      <div className="min-h-screen bg-[#fcfdfe]">
        {/* Futuristic Glass Header */}
        <header className="w-full border-b border-slate-100 bg-white/70 backdrop-blur-3xl py-6 px-6 md:px-16 flex justify-center sticky top-0 z-50">
          <div className="w-full max-w-7xl flex items-center justify-between">
            <div className="flex items-center gap-6 group">
              <Link href="/results" className="w-12 h-12 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 hover:bg-slate-900 hover:text-white transition-all shadow-sm">
                <ArrowLeft className="w-6 h-6" />
              </Link>
              <div className="space-y-1">
                <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tighter uppercase leading-none">Insight Analysis</h1>
                <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50 px-3 py-1 rounded-full border border-slate-100">
                   {result.examId?.title || 'EXAM PERFORMANCE'}
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
               <Link href="/dashboard">
                  <Button variant="ghost" className="h-14 px-8 rounded-2xl font-black text-primary hover:bg-primary/5 uppercase tracking-widest text-[10px] transition-all">
                    Command Center
                  </Button>
               </Link>
               <Button className="h-14 px-8 rounded-2xl bg-slate-900 hover:bg-primary text-white font-black uppercase tracking-widest text-[10px] shadow-xl shadow-slate-200 transition-all active:scale-95">
                 Share Result
               </Button>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-6 md:px-16 py-12 md:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            
            {/* Performance Overview Sidebar */}
            <div className="lg:col-span-4 space-y-8 sticky top-36">
              <div className="glass-card p-12 rounded-[4rem] border-white/50 shadow-2xl shadow-slate-100 flex flex-col items-center text-center relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-[300px] premium-gradient opacity-10 blur-[80px]"></div>
                
                <div className="w-32 h-32 rounded-[2.5rem] premium-gradient flex items-center justify-center mb-8 relative z-10 shadow-2xl shadow-primary/40 rotate-6 group-hover:rotate-0 transition-transform duration-700">
                   <Trophy className="w-16 h-16 text-white" />
                </div>

                <div className="space-y-2 relative z-10 mb-8">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Final Score</p>
                   <div className="text-9xl font-black text-slate-900 tracking-tighter leading-none drop-shadow-2xl">
                     {score10}
                   </div>
                   <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">Scale 10.0</p>
                </div>

                <div className="w-full grid grid-cols-2 gap-6 relative z-10 pt-8 border-t border-slate-50">
                  <div className="bg-slate-50/50 p-6 rounded-[2rem] border border-white hover:bg-white transition-colors">
                    <Target className="w-6 h-6 text-emerald-500 mx-auto mb-3" />
                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Accuracy</div>
                    <div className="text-2xl font-black text-slate-800">{result.correctCount}<span className="text-slate-200 font-light mx-1">/</span>{result.totalQuestions}</div>
                  </div>
                  <div className="bg-slate-50/50 p-6 rounded-[2rem] border border-white hover:bg-white transition-colors">
                    <Clock className="w-6 h-6 text-primary mx-auto mb-3" />
                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Time</div>
                    <div className="text-2xl font-black text-slate-800">{formatTime(result.timeTaken)}</div>
                  </div>
                </div>

                <div className={cn(
                   "mt-8 w-full p-6 rounded-[2rem] border-2 uppercase tracking-widest text-[10px] font-black relative z-10 transition-all duration-700",
                   isPass 
                     ? "bg-emerald-50 border-emerald-100 text-emerald-600 shadow-xl shadow-emerald-100/50" 
                     : "bg-rose-50 border-rose-100 text-rose-600 shadow-xl shadow-rose-100/50"
                )}>
                   {isPass ? "✓ MISSION SUCCESS" : "✗ REQUIRE MORE DRILLS"}
                </div>
              </div>

              {/* Data Visualization Summary */}
              <div className="bg-slate-900 p-10 rounded-[4rem] shadow-2xl relative overflow-hidden group">
                <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-primary/20 rounded-full blur-[100px] group-hover:scale-150 transition-transform duration-1000"></div>
                <div className="relative z-10 space-y-10">
                   <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-primary">
                         <BarChart3 className="w-6 h-6" />
                      </div>
                      <h4 className="text-white font-black text-xl uppercase tracking-tighter">Mastery Level</h4>
                   </div>
                   
                   <div className="space-y-8">
                      <div className="space-y-4">
                         <div className="flex justify-between items-end">
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Precision Rate</span>
                            <span className="text-4xl font-black text-white tracking-tighter">{result.percentage}<span className="text-slate-600 text-lg ml-1">%</span></span>
                         </div>
                         <div className="w-full h-4 bg-white/5 rounded-full overflow-hidden p-1 border border-white/5">
                            <div 
                              className="h-full premium-gradient rounded-full shadow-[0_0_20px_rgba(79,70,229,0.5)] transition-all duration-1500 ease-out"
                              style={{ width: `${result.percentage}%` }}
                            ></div>
                         </div>
                      </div>
                      
                      <div className="p-8 rounded-[2.5rem] bg-white/5 border border-white/10 backdrop-blur-sm">
                         <p className="text-xs font-bold text-slate-400 leading-relaxed italic">
                            "Dựa trên kết quả này, bạn đang thể hiện khả năng tư duy cực tốt ở các câu hỏi lý thuyết, nhưng cần rà soát lại phần bài tập tính toán."
                         </p>
                      </div>
                   </div>
                </div>
              </div>
            </div>

            {/* In-depth Review Area */}
            <div className="lg:col-span-8 space-y-10">
              <div className="flex items-center justify-between bg-white p-8 md:p-10 rounded-[3rem] border border-slate-50 shadow-xl shadow-slate-100/50">
                <div className="flex items-center gap-6">
                   <div className="w-14 h-14 rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-lg shadow-slate-200">
                      <FileText className="w-6 h-6" />
                   </div>
                   <div>
                      <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Review insights</h3>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Detailed answer analysis</p>
                   </div>
                </div>
                <div className="text-right">
                   <span className="text-5xl font-black text-slate-200 tracking-tighter leading-none">{result.totalQuestions}</span>
                   <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">TOTAL TASKS</p>
                </div>
              </div>

              <div className="space-y-8">
                {result.answers.map((answer: any, index: number) => {
                  const isCorrect = answer.isCorrect;
                  return (
                    <div key={index} className="group glass-card rounded-[3.5rem] border-white/50 shadow-2xl shadow-slate-200/40 overflow-hidden hover:shadow-primary/10 transition-all duration-500 relative">
                      <div className={cn(
                         "h-3 w-full absolute top-0 left-0 transition-all duration-500",
                         isCorrect ? "bg-emerald-500 group-hover:h-5" : "bg-rose-500 group-hover:h-5"
                      )}></div>
                      
                      <div className="p-10 md:p-14 space-y-10">
                        <div className="flex items-center justify-between">
                          <div className={cn(
                             "w-16 h-16 rounded-2xl flex items-center justify-center font-black text-2xl shadow-inner transition-transform group-hover:-rotate-6",
                             isCorrect ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
                          )}>
                            {index + 1}
                          </div>
                          <div className={cn(
                             "flex items-center px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-sm",
                             isCorrect ? "bg-emerald-500 text-white" : "bg-rose-500 text-white"
                          )}>
                            {isCorrect ? (
                              <><CheckCircle2 className="w-4 h-4 mr-3" /> Correct</>
                            ) : (
                              <><XCircle className="w-4 h-4 mr-3" /> Incorrect</>
                            )}
                          </div>
                        </div>

                        <h4 className="text-2xl md:text-3xl font-black text-slate-800 tracking-tight leading-[1.2]">
                          {answer.questionId?.content || 'Mission data corrupted'}
                        </h4>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
                          <div className={cn(
                             "p-8 rounded-[2.5rem] border-4 flex flex-col gap-4 relative overflow-hidden transition-all duration-500",
                             isCorrect ? "bg-emerald-50/30 border-emerald-100" : "bg-rose-50/30 border-rose-100"
                          )}>
                             <div className="flex items-center justify-between relative z-10">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Your Choice</span>
                                <div className={cn(
                                   "w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg shadow-sm",
                                   isCorrect ? "bg-emerald-500 text-white" : "bg-rose-500 text-white"
                                )}>
                                   {answer.selectedAnswer || '∅'}
                                </div>
                             </div>
                             <p className="text-lg font-black text-slate-700 relative z-10">Lựa chọn {answer.selectedAnswer}</p>
                             <div className="absolute -right-8 -bottom-8 w-24 h-24 bg-white/50 rounded-full blur-2xl"></div>
                          </div>

                          {!isCorrect && (
                             <div className="p-8 rounded-[2.5rem] border-4 border-emerald-100 bg-emerald-50/30 flex flex-col gap-4 relative overflow-hidden transition-all duration-500 group/ans">
                                <div className="flex items-center justify-between relative z-10">
                                   <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Correct Answer</span>
                                   <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-black text-lg shadow-sm group-hover/ans:rotate-12 transition-transform">
                                      {answer.questionId?.correctAnswer || '?'}
                                   </div>
                                </div>
                                <p className="text-lg font-black text-slate-700 relative z-10">Lựa chọn {answer.questionId?.correctAnswer}</p>
                                <div className="absolute -right-8 -bottom-8 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl"></div>
                             </div>
                          )}
                        </div>

                        {/* Analysis Insight Placeholder */}
                        <div className="p-8 rounded-[2.5rem] bg-slate-50 border border-slate-100 flex items-start gap-5">
                           <div className="w-12 h-12 rounded-2xl bg-white text-primary flex items-center justify-center shadow-sm shrink-0">
                              <Target className="w-6 h-6" />
                           </div>
                           <div className="space-y-1">
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mastery Tip</p>
                              <p className="text-sm font-bold text-slate-600 leading-relaxed italic">
                                 {isCorrect 
                                   ? "Tuyệt vời! Bạn đã nắm vững kiến thức này. Hãy tiếp tục duy trì phong độ." 
                                   : "Câu hỏi này kiểm tra về định luật bảo toàn. Bạn có vẻ đã nhầm lẫn giữa hai khái niệm then chốt."}
                              </p>
                           </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              
              <div className="py-20 flex flex-col items-center gap-10">
                 <div className="flex items-center gap-4">
                    <div className="w-2 h-2 rounded-full bg-slate-200"></div>
                    <div className="w-12 h-1 bg-slate-100 rounded-full"></div>
                    <div className="w-2 h-2 rounded-full bg-slate-200"></div>
                 </div>
                 <Button 
                   onClick={() => router.push('/learning')}
                   className="h-20 px-16 rounded-[2.5rem] bg-slate-900 hover:bg-primary text-white font-black text-xs uppercase tracking-[0.3em] shadow-[0_40px_80px_-20px_rgba(15,23,42,0.3)] transition-all duration-500 active:scale-95 group"
                 >
                   BACK TO LEARNING HUB <ArrowRight className="ml-4 w-6 h-6 group-hover:translate-x-2 transition-transform" />
                 </Button>
              </div>
            </div>

          </div>
        </main>
      </div>
    </PermissionProtect>
  );
}
