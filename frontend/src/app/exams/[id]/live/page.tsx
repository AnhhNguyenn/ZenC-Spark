'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/axios';
import { PermissionProtect } from '@/components/auth/PermissionProtect';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { ChevronLeft, ChevronRight, AlertTriangle, Trophy, Clock, FileText } from 'lucide-react';

export default function LiveExamPage() {
  const params = useParams();
  const router = useRouter();

  const [exam, setExam] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [warningCount, setWarningCount] = useState(0);
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [warningMessage, setWarningMessage] = useState('');
  const [showResultModal, setShowResultModal] = useState(false);
  const [examResult, setExamResult] = useState<any>(null);

  const answersRef = useRef(answers);
  const warningCountRef = useRef(0);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  const lastWarningTimeRef = useRef(0);

  // Anti-cheating: Detection logic
  useEffect(() => {
    if (loading || submitting) return;

    const handleAntiCheating = (message: string) => {
      const now = Date.now();
      if (now - lastWarningTimeRef.current < 2000) return; // Debounce 2 seconds
      lastWarningTimeRef.current = now;
      handleWarning(message);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        handleAntiCheating('BẠN VỪA RỜI KHỎI TRÌNH DUYỆT!');
      }
    };

    const handleBlur = () => {
      handleAntiCheating('BẠN VỪA RỜI KHỎI CỬA SỔ LÀM BÀI!');
    };

    const handleContextMenu = (e: MouseEvent) => e.preventDefault();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey && (e.key === 'c' || e.key === 'v' || e.key === 'u')) || 
        e.key === 'F12' || 
        (e.metaKey && e.key === 'c')
      ) {
        e.preventDefault();
        setWarningMessage('HÀNH ĐỘNG BỊ CHẶN ĐỂ ĐẢM BẢO CÔNG BẰNG!');
        setShowWarningModal(true);
      }
    };

    const handleResize = () => {
      if (window.innerWidth < 800 || window.innerHeight < 600) {
        handleAntiCheating('VUI LÒNG KHÔNG THU NHỎ CỬA SỔ!');
      }
    };

    window.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [loading, submitting]);

  const handleWarning = (message: string) => {
    if (submitting) return;

    const newCount = warningCountRef.current + 1;
    warningCountRef.current = newCount;
    setWarningCount(newCount);
    
    setWarningMessage(message);
    setShowWarningModal(true);

    if (newCount >= 3) {
      setTimeout(() => {
        handleSubmit('cheating_detected');
      }, 2000);
    }
  };

  const fetchLiveExam = async () => {
    try {
      const response = await api.get(`/exams/${params.id}/live`);
      const data = response.data;
      
      if (!data.questions || data.questions.length === 0) {
        toast.error('Bài thi này chưa có câu hỏi. Vui lòng quay lại sau.');
        router.push('/exams');
        return;
      }

      setExam(data.exam);
      setQuestions(data.questions);
      
      const initialAnswers: Record<string, string> = {};
      if (data.draftAnswers) {
        data.draftAnswers.forEach((a: any) => {
          initialAnswers[a.questionId] = a.selectedAnswer;
        });
      }
      setAnswers(initialAnswers);

      const startedAt = new Date(data.startedAt).getTime();
      const durationMs = data.exam.duration * 60 * 1000;
      const elapsed = Date.now() - startedAt;
      const remaining = Math.max(0, Math.floor((durationMs - elapsed) / 1000));
      setTimeLeft(remaining);

      if (remaining === 0) {
        handleSubmit('system_forced');
      }

      // Try to enter full screen
      try {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(() => {
            toast.info('Vui lòng nhấn F11 để bật toàn màn hình khi làm bài.');
          });
        }
      } catch (e) {}

    } catch (error: any) {
      const msg = error.response?.data?.message || 'Không thể tải phiên làm bài. Có thể bạn đã hoàn thành bài thi này.';
      toast.error(msg);
      router.push('/exams');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (params.id) fetchLiveExam();
  }, [params.id]);

  useEffect(() => {
    if (loading || timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit('auto_timeout');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [loading, timeLeft]);

  useEffect(() => {
    if (loading || timeLeft <= 0) return;
    const autosave = setInterval(async () => {
      try {
        const currentAnswersArray = Object.entries(answersRef.current).map(([qId, val]) => ({
          questionId: qId,
          selectedAnswer: val,
        }));
        if (currentAnswersArray.length > 0) {
          await api.post(`/exams/${params.id}/draft`, { answers: currentAnswersArray });
        }
      } catch (e) {
        console.error('Failed to auto-save');
      }
    }, 30000);
    return () => clearInterval(autosave);
  }, [loading, timeLeft, params.id]);

  const handleSubmit = useCallback(async (submitType: string = 'manual') => {
    if (submitting) return;
    setSubmitting(true);
    
    // Exit full screen on submit
    try {
      if (document.fullscreenElement) document.exitFullscreen();
    } catch (e) {}

    try {
      const answersArray = Object.entries(answersRef.current).map(([qId, val]) => ({
        questionId: qId,
        selectedAnswer: val,
      }));
      const response = await api.post(`/exams/${params.id}/submit`, {
        answers: answersArray,
        submitType,
      });
      
      setExamResult(response.data);
      setShowResultModal(true);
      
      if (submitType === 'cheating_detected') {
        toast.error('Bài thi bị đình chỉ và tự động nộp do phát hiện gian lận!');
      } else {
        toast.success('Bài thi đã được nộp thành công!');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Lỗi khi nộp bài');
      setSubmitting(false);
    }
  }, [params.id, router, submitting]);

  const handleAnswerSelect = (questionId: string, value: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const formatTime = (seconds: number) => {
    const totalSec = Math.floor(seconds);
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60).toString().padStart(2, '0');
    const s = (totalSec % 60).toString().padStart(2, '0');
    return h > 0 ? `${h}:${m}:${s}` : `${m}:${s}`;
  };

  if (loading) return <div className="p-8 text-center text-slate-500 font-medium animate-pulse">Đang tải nội dung bài thi...</div>;
  if (!exam || questions.length === 0) return null;

  const currentQ = questions[currentIndex];

  return (
    <PermissionProtect fallback={<div className="p-8 text-center text-red-500">Access Denied</div>}>
      <div className="min-h-screen bg-slate-50/30">
        {/* Header - Fixed & Premium */}
        <div className="w-full border-b border-slate-100 bg-white/80 backdrop-blur-xl py-5 px-6 md:px-12 flex justify-center sticky top-0 z-50 shadow-sm">
          <div className="w-full max-w-7xl flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/20">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-lg md:text-xl font-black text-slate-900 tracking-tight leading-none mb-1">{exam.title}</h1>
                <div className="flex items-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                   Đang làm bài • {questions.length} Câu hỏi
                </div>
              </div>
            </div>
            
            <div className={`flex items-center px-6 py-3 rounded-2xl border-2 transition-all duration-300
              ${timeLeft < 300 ? 'bg-red-50 border-red-200 animate-pulse' : 'bg-slate-50 border-slate-100'}
            `}>
              <Clock className={`w-5 h-5 mr-3 ${timeLeft < 300 ? 'text-red-500' : 'text-slate-400'}`} />
              <span className={`font-mono font-black text-xl tracking-tighter ${timeLeft < 300 ? 'text-red-600' : 'text-slate-800'}`}>
                {formatTime(timeLeft)}
              </span>
            </div>
          </div>
        </div>

        <div className="w-full max-w-7xl mx-auto px-4 md:px-12 py-6 md:py-10 flex flex-col lg:flex-row gap-8 items-start">
          
          {/* Main Question Area */}
          <div className="flex-1 w-full space-y-6 bg-white p-6 md:p-10 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary/20 via-primary to-primary/20"></div>
            
            <div className="flex justify-between items-center border-b border-slate-50 pb-6 mb-2">
              <div>
                <span className="text-xs font-black text-primary uppercase tracking-[0.2em] mb-1 block">Đang thực hiện</span>
                <h2 className="text-2xl font-black text-slate-900">Câu {currentIndex + 1} <span className="text-slate-300 mx-2 font-light">/</span> {questions.length}</h2>
              </div>
              <div className="hidden md:flex flex-col items-end">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Tiến độ</span>
                <div className="w-32 h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-primary transition-all duration-700 ease-out"
                    style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>

            <div className="space-y-8 py-4 animate-in slide-in-from-right-8 fade-in duration-500">
              <h3 className="text-xl md:text-2xl font-bold text-slate-800 leading-snug">
                {currentQ.content}
              </h3>
              
              {currentQ.imageUrl && (
                <div className="relative group overflow-hidden rounded-3xl border-4 border-slate-50 shadow-inner">
                  <img src={currentQ.imageUrl} alt="Question media" className="max-h-80 w-full object-contain bg-slate-50 transition-transform duration-700 group-hover:scale-105" />
                </div>
              )}
              
              <RadioGroup 
                value={answers[currentQ._id] || ''} 
                onValueChange={(val) => handleAnswerSelect(currentQ._id, val)}
                className="grid grid-cols-1 gap-4"
              >
                {currentQ.options.map((opt: any) => {
                  const isSelected = answers[currentQ._id] === opt.label;
                  return (
                    <div 
                      key={opt.label} 
                      className={`group flex items-center space-x-4 p-5 md:p-6 rounded-2xl border-2 transition-all duration-300 cursor-pointer relative overflow-hidden
                        ${isSelected 
                          ? 'border-primary bg-primary/[0.03] shadow-lg shadow-primary/5 -translate-y-1' 
                          : 'border-slate-100 hover:border-primary/30 hover:bg-slate-50 hover:-translate-y-0.5'}
                      `}
                      onClick={() => handleAnswerSelect(currentQ._id, opt.label)}
                    >
                      {isSelected && (
                        <div className="absolute left-0 top-0 h-full w-1.5 bg-primary animate-in slide-in-from-left duration-300"></div>
                      )}
                      
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg transition-all duration-300
                        ${isSelected ? 'bg-primary text-white scale-110' : 'bg-slate-100 text-slate-500 group-hover:bg-primary/10 group-hover:text-primary'}
                      `}>
                        {opt.label}
                      </div>
                      
                      <RadioGroupItem 
                        value={opt.label} 
                        id={`${currentQ._id}-${opt.label}`} 
                        className="hidden" 
                      />
                      
                      <Label htmlFor={`${currentQ._id}-${opt.label}`} className="font-bold cursor-pointer flex-1 text-base md:text-lg text-slate-700 transition-colors group-hover:text-slate-900">
                        {opt.text}
                      </Label>

                      {isSelected && (
                         <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center animate-in zoom-in duration-300">
                            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M5 13l4 4L19 7" />
                            </svg>
                         </div>
                      )}
                    </div>
                  );
                })}
              </RadioGroup>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-10 border-t border-slate-50 mt-10">
              <div className="flex gap-4 w-full sm:w-auto">
                <Button 
                  variant="outline" 
                  onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
                  disabled={currentIndex === 0}
                  className="flex-1 sm:flex-none h-14 px-8 rounded-2xl font-black text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300 transition-all active:scale-95 disabled:opacity-30"
                >
                  <ChevronLeft className="w-5 h-5 mr-2"/> QUAY LẠI
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => setCurrentIndex(prev => Math.min(questions.length - 1, prev + 1))}
                  disabled={currentIndex === questions.length - 1}
                  className="flex-1 sm:flex-none h-14 px-8 rounded-2xl font-black text-primary border-primary/20 hover:bg-primary/5 transition-all active:scale-95 disabled:opacity-30"
                >
                  TIẾP THEO <ChevronRight className="w-5 h-5 ml-2"/>
                </Button>
              </div>
              
              <Button 
                className="w-full sm:w-auto h-14 px-12 rounded-2xl bg-slate-900 hover:bg-black text-white font-black text-lg shadow-xl shadow-slate-200 transition-all active:scale-95 flex items-center justify-center gap-2"
                onClick={() => handleSubmit('manual')}
                disabled={submitting}
              >
                {submitting ? (
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    ĐANG NỘP...
                  </div>
                ) : (
                  <>HOÀN THÀNH BÀI THI</>
                )}
              </Button>
            </div>
          </div>

          {/* Sidebar Area */}
          <div className="w-full lg:w-[360px] shrink-0 space-y-6">
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50 sticky top-32">
              <h3 className="font-black text-slate-900 text-lg mb-8 border-b border-slate-50 pb-6 uppercase tracking-widest">Bảng câu hỏi</h3>
              <div className="grid grid-cols-5 gap-3">
                {questions.map((q, i) => {
                  const hasAnswered = !!answers[q._id];
                  const isActive = currentIndex === i;
                  return (
                    <button
                      key={q._id}
                      onClick={() => setCurrentIndex(i)}
                      className={`
                        w-full aspect-square rounded-xl flex items-center justify-center font-black text-sm transition-all duration-300 active:scale-90
                        ${isActive 
                          ? 'bg-primary text-white shadow-lg shadow-primary/30 ring-4 ring-primary/10' 
                          : hasAnswered 
                            ? 'bg-primary/10 text-primary border-2 border-primary/20' 
                            : 'bg-slate-50 border-2 border-slate-100 text-slate-400 hover:border-primary/30 hover:bg-slate-100 hover:text-slate-600'}
                      `}
                    >
                      {i + 1}
                    </button>
                  );
                })}
              </div>
              
              <div className="mt-10 pt-8 border-t border-slate-50 space-y-4">
                <div className="flex items-center text-sm font-bold text-slate-500">
                  <div className="w-4 h-4 rounded-md bg-primary/20 border-2 border-primary/30 mr-3"></div>
                  Đã hoàn thành
                </div>
                <div className="flex items-center text-sm font-bold text-slate-500">
                  <div className="w-4 h-4 rounded-md bg-slate-50 border-2 border-slate-100 mr-3"></div>
                  Chưa thực hiện
                </div>
                <div className="flex items-center text-sm font-bold text-slate-500">
                  <div className="w-4 h-4 rounded-md bg-primary mr-3 shadow-md shadow-primary/20 flex items-center justify-center">
                    <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                  </div>
                  Đang xem câu này
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Warning Modal Overlay - Anti Cheating */}
        {showWarningModal && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/90 backdrop-blur-md animate-in fade-in duration-300 px-4">
            <div className="bg-white rounded-[3rem] p-8 md:p-12 max-w-xl w-full shadow-2xl border-[10px] border-red-50 text-center space-y-8 animate-in zoom-in-95 duration-500 relative">
              <div className="w-28 h-28 bg-red-50 rounded-full flex items-center justify-center mx-auto ring-8 ring-red-50/50">
                <AlertTriangle className="w-16 h-16 text-red-500 animate-bounce" />
              </div>
              
              <div className="space-y-4">
                <h2 className="text-4xl font-black text-red-600 tracking-tight leading-none uppercase">Cảnh báo vi phạm</h2>
                <div className="h-1.5 w-24 bg-red-500 mx-auto rounded-full"></div>
                <p className="text-xl md:text-2xl font-black text-slate-900 leading-tight bg-red-50 py-4 px-6 rounded-2xl border border-red-100">{warningMessage}</p>
              </div>

              <div className="p-8 bg-slate-50 rounded-[2rem] border-2 border-slate-100 space-y-4">
                <div className="flex justify-between items-center px-4">
                   <span className="text-sm font-black text-slate-400 uppercase tracking-widest">Mức độ vi phạm</span>
                   <span className="text-2xl font-black text-red-600">{warningCount}<span className="text-slate-300">/</span>3</span>
                </div>
                <div className="w-full bg-slate-200 h-4 rounded-full overflow-hidden">
                  <div 
                    className="bg-red-500 h-full transition-all duration-1000 ease-out shadow-lg shadow-red-500/50" 
                    style={{ width: `${(warningCount / 3) * 100}%` }}
                  ></div>
                </div>
                <p className="text-[10px] font-black text-red-500 uppercase tracking-[0.2em] pt-2">
                  {warningCount >= 3 ? 'ĐANG TỰ ĐỘNG NỘP BÀI VÀ ĐÌNH CHỈ THI...' : 'NẾU VI PHẠM 3 LẦN, BÀI THI SẼ TỰ ĐỘNG NỘP!'}
                </p>
              </div>

              <Button 
                className="w-full h-20 text-xl font-black rounded-3xl bg-slate-900 hover:bg-black text-white shadow-2xl shadow-slate-900/20 transition-all active:scale-95"
                onClick={() => {
                  if (warningCount < 3) setShowWarningModal(false);
                }}
                disabled={warningCount >= 3}
              >
                {warningCount >= 3 ? 'VUI LÒNG ĐỢI...' : 'TÔI ĐÃ HIỂU VÀ CAM KẾT'}
              </Button>
            </div>
          </div>
        )}

        {/* Result Modal - Immediate Score Feedback */}
        {showResultModal && examResult && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-md animate-in fade-in duration-300">
            <div className="bg-white rounded-[4rem] w-full max-w-lg overflow-hidden shadow-[0_0_80px_rgba(0,0,0,0.3)] animate-in zoom-in-95 duration-500 flex flex-col items-center p-12 text-center relative">
              <div className="absolute top-0 left-0 w-full h-40 bg-gradient-to-b from-primary/10 to-transparent"></div>
              
              <div className="w-32 h-32 rounded-full bg-primary/10 flex items-center justify-center mb-8 relative z-10 ring-8 ring-primary/5">
                <Trophy className="w-16 h-16 text-primary" />
              </div>

              <h2 className="text-4xl font-black text-slate-900 mb-2 relative z-10 tracking-tight leading-none uppercase">Chúc mừng!</h2>
              <p className="text-slate-500 font-bold mb-10 text-lg uppercase tracking-widest">Bạn đã hoàn tất bài thi</p>

              <div className="bg-slate-50/50 backdrop-blur-sm rounded-[3rem] p-10 w-full mb-10 border-2 border-white shadow-inner flex flex-col items-center relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4 relative z-10">Điểm số đạt được</div>
                <div className="text-8xl font-black text-primary tracking-tighter relative z-10 drop-shadow-sm">
                  {((examResult.percentage / 100) * (examResult.totalScore || 10)).toFixed(1)}
                </div>
                <div className="text-xs font-black text-slate-400 mt-2 relative z-10 uppercase tracking-widest">Trên thang điểm {examResult.totalScore || 10}</div>
                
                <div className="mt-10 grid grid-cols-2 gap-4 w-full relative z-10">
                   <div className="bg-white rounded-[2rem] p-5 border border-slate-100 shadow-sm">
                      <div className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-1">Số câu đúng</div>
                      <div className="text-2xl font-black text-slate-800">{examResult.correctCount} <span className="text-slate-300 font-light">/</span> {examResult.totalQuestions}</div>
                   </div>
                   <div className="bg-white rounded-[2rem] p-5 border border-slate-100 shadow-sm">
                      <div className="text-[10px] font-black text-primary uppercase tracking-widest mb-1">Thời gian</div>
                      <div className="text-2xl font-black text-slate-800">
                        {Math.floor(examResult.timeTaken / 60)}:{(examResult.timeTaken % 60).toString().padStart(2, '0')}
                      </div>
                   </div>
                </div>
              </div>

              <div className="flex flex-col gap-4 w-full relative z-10">
                <Button 
                  className="w-full h-20 text-xl font-black rounded-3xl bg-primary hover:bg-primary/90 text-white shadow-2xl shadow-primary/20 transition-all active:scale-95 group"
                  onClick={() => router.push(`/results/${examResult._id}?type=result`)}
                >
                  XEM CHI TIẾT KẾT QUẢ <ChevronRight className="ml-2 w-6 h-6 group-hover:translate-x-1 transition-transform" />
                </Button>
                <Button 
                  variant="ghost"
                  className="w-full h-14 text-slate-400 font-black hover:bg-slate-100 rounded-2xl uppercase tracking-widest"
                  onClick={() => router.push('/dashboard')}
                >
                  Quay lại trang chủ
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </PermissionProtect>
  );
}
