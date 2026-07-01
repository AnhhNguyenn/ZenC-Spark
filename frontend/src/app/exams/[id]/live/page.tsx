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
      <div className="min-h-screen bg-[#fcfdfe] selection:bg-primary/10">
        {/* Futuristic Immersive Header */}
        <header className="w-full border-b border-slate-100 bg-white/70 backdrop-blur-3xl py-6 px-6 md:px-16 flex justify-center sticky top-0 z-50 transition-all duration-500">
          <div className="w-full max-w-7xl flex items-center justify-between">
            <div className="flex items-center gap-6 group">
              <div className="w-14 h-14 rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-2xl shadow-slate-200 group-hover:rotate-6 transition-transform duration-500">
                <FileText className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tighter uppercase leading-none">{exam.title}</h1>
                <div className="flex items-center gap-4">
                   <div className="flex items-center text-[10px] font-black text-primary uppercase tracking-[0.2em] bg-primary/5 px-3 py-1 rounded-full border border-primary/10">
                      LIVE EXAM • {questions.length} CÂU HỎI
                   </div>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
               <div className={`flex items-center px-8 py-4 rounded-[1.5rem] border-2 shadow-2xl transition-all duration-700
                 ${timeLeft < 300 
                   ? 'bg-rose-50 border-rose-200 shadow-rose-100/50 animate-pulse' 
                   : 'bg-white border-slate-100 shadow-slate-100/50'}
               `}>
                 <Clock className={`w-6 h-6 mr-4 ${timeLeft < 300 ? 'text-rose-500' : 'text-primary'}`} />
                 <span className={`font-mono font-black text-2xl md:text-3xl tracking-tighter ${timeLeft < 300 ? 'text-rose-600' : 'text-slate-900'}`}>
                   {formatTime(timeLeft)}
                 </span>
               </div>
            </div>
          </div>
        </header>

        <main className="w-full max-w-7xl mx-auto px-6 md:px-16 py-10 md:py-16 flex flex-col lg:flex-row gap-12 items-start">
          
          {/* High-Fidelity Question Card */}
          <div className="flex-1 w-full space-y-10 glass-card p-10 md:p-16 rounded-[4rem] border-white/50 relative overflow-hidden shadow-[0_40px_100px_-20px_rgba(0,0,0,0.05)]">
            <div className="absolute top-0 left-0 w-full h-3 premium-gradient opacity-80"></div>
            <div className="absolute top-0 right-0 w-64 h-64 premium-gradient blur-[120px] opacity-5"></div>
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-50 pb-10 relative z-10">
              <div className="space-y-2">
                <span className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-1 block">Question Phase</span>
                <h2 className="text-4xl font-black text-slate-900 tracking-tighter">
                   CÂU {currentIndex + 1} <span className="text-slate-200 mx-2 font-light">/</span> {questions.length}
                </h2>
              </div>
              <div className="flex flex-col items-start md:items-end gap-3">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Overall Completion</span>
                <div className="w-48 h-3 bg-slate-50 rounded-full overflow-hidden border border-slate-100 p-0.5">
                  <div 
                    className="h-full premium-gradient rounded-full shadow-[0_0_10px_rgba(79,70,229,0.4)] transition-all duration-1000 ease-out"
                    style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>

            <div className="space-y-12 py-6 animate-in slide-in-from-bottom-8 fade-in duration-700 relative z-10">
              <h3 className="text-2xl md:text-3xl font-black text-slate-800 leading-[1.2] tracking-tight">
                {currentQ.content}
              </h3>
              
              {currentQ.imageUrl && (
                <div className="relative group overflow-hidden rounded-[3rem] border-8 border-slate-50/50 shadow-2xl transition-transform duration-700 hover:scale-[1.01]">
                   <div className="absolute inset-0 bg-gradient-to-t from-slate-900/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                   <img src={currentQ.imageUrl} alt="Exam context" className="max-h-[450px] w-full object-contain bg-white" />
                </div>
              )}
              
              <RadioGroup 
                value={answers[currentQ._id] || ''} 
                onValueChange={(val) => handleAnswerSelect(currentQ._id, val)}
                className="grid grid-cols-1 gap-6"
              >
                {currentQ.options.map((opt: any) => {
                  const isSelected = answers[currentQ._id] === opt.label;
                  return (
                    <div 
                      key={opt.label} 
                      className={cn(
                        "group flex items-center space-x-6 p-6 md:p-8 rounded-[2.5rem] border-4 transition-all duration-500 cursor-pointer relative overflow-hidden",
                        isSelected 
                          ? "border-primary bg-primary/5 shadow-[0_20px_50px_-15px_rgba(79,70,229,0.2)] -translate-y-2" 
                          : "border-slate-50 bg-slate-50/30 hover:border-primary/20 hover:bg-white hover:-translate-y-1"
                      )}
                      onClick={() => handleAnswerSelect(currentQ._id, opt.label)}
                    >
                      <div className={cn(
                        "w-14 h-14 rounded-2xl flex items-center justify-center font-black text-2xl transition-all duration-500 shadow-sm",
                        isSelected ? "bg-slate-900 text-white scale-110 rotate-6" : "bg-white text-slate-400 group-hover:bg-primary/10 group-hover:text-primary"
                      )}>
                        {opt.label}
                      </div>
                      
                      <RadioGroupItem value={opt.label} id={`${currentQ._id}-${opt.label}`} className="hidden" />
                      
                      <Label htmlFor={`${currentQ._id}-${opt.label}`} className="font-black cursor-pointer flex-1 text-lg md:text-xl text-slate-700 transition-colors group-hover:text-slate-900 leading-tight">
                        {opt.text}
                      </Label>

                      {isSelected && (
                         <div className="w-10 h-10 rounded-full premium-gradient flex items-center justify-center animate-in zoom-in spin-in-90 duration-500 shadow-xl shadow-primary/40">
                            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M5 13l4 4L19 7" />
                            </svg>
                         </div>
                      )}
                    </div>
                  );
                })}
              </RadioGroup>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-center gap-8 pt-16 border-t border-slate-50 mt-16 relative z-10">
              <div className="flex gap-6 w-full sm:w-auto">
                <Button 
                  variant="ghost" 
                  onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
                  disabled={currentIndex === 0}
                  className="flex-1 sm:flex-none h-20 px-12 rounded-3xl font-black text-slate-400 hover:bg-slate-50 hover:text-slate-900 transition-all active:scale-90 disabled:opacity-20 uppercase tracking-widest text-[10px]"
                >
                  <ChevronLeft className="w-6 h-6 mr-3"/> Previous
                </Button>
                <Button 
                  onClick={() => setCurrentIndex(prev => Math.min(questions.length - 1, prev + 1))}
                  disabled={currentIndex === questions.length - 1}
                  className="flex-1 sm:flex-none h-20 px-12 rounded-3xl font-black text-primary bg-primary/5 hover:bg-primary/10 transition-all active:scale-95 disabled:opacity-20 uppercase tracking-widest text-[10px] border border-primary/10"
                >
                  Next Question <ChevronRight className="w-6 h-6 ml-3"/>
                </Button>
              </div>
              
              <Button 
                className="w-full sm:w-auto h-20 px-16 rounded-[1.5rem] bg-slate-900 hover:bg-emerald-600 text-white font-black text-sm uppercase tracking-[0.3em] shadow-[0_30px_60px_-15px_rgba(15,23,42,0.3)] hover:shadow-emerald-200 transition-all duration-500 active:scale-95 flex items-center justify-center gap-4"
                onClick={() => handleSubmit('manual')}
                disabled={submitting}
              >
                {submitting ? (
                  <div className="flex items-center gap-4">
                    <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
                    PROCESSING...
                  </div>
                ) : (
                  <>FINISH EXAM <Trophy className="w-5 h-5" /></>
                )}
              </Button>
            </div>
          </div>

          {/* Premium Question Navigator */}
          <aside className="w-full lg:w-[400px] shrink-0 space-y-8 sticky top-40">
            <div className="glass-card p-10 rounded-[3rem] border-white/50 shadow-2xl shadow-slate-100">
              <div className="flex items-center justify-between mb-10 pb-6 border-b border-slate-50">
                 <h3 className="font-black text-slate-900 text-lg uppercase tracking-[0.2em]">Navigator</h3>
                 <Badge className="bg-slate-100 text-slate-400 font-black text-[9px] px-3">{questions.length} TOTAL</Badge>
              </div>
              
              <div className="grid grid-cols-4 gap-4">
                {questions.map((q, i) => {
                  const hasAnswered = !!answers[q._id];
                  const isActive = currentIndex === i;
                  return (
                    <button
                      key={q._id}
                      onClick={() => setCurrentIndex(i)}
                      className={cn(
                        "w-full aspect-square rounded-2xl flex items-center justify-center font-black text-base transition-all duration-500 relative group/nav",
                        isActive 
                          ? "bg-slate-900 text-white shadow-2xl shadow-slate-300 scale-110 z-10" 
                          : hasAnswered 
                            ? "bg-primary/5 text-primary border-2 border-primary/20 hover:bg-primary/10" 
                            : "bg-slate-50 border-2 border-slate-100 text-slate-300 hover:border-slate-300 hover:text-slate-600"
                      )}
                    >
                      {i + 1}
                      {hasAnswered && !isActive && <div className="absolute top-1 right-1 w-2 h-2 rounded-full bg-primary animate-pulse"></div>}
                    </button>
                  );
                })}
              </div>
              
              <div className="mt-12 pt-10 border-t border-slate-50 space-y-6">
                <div className="flex items-center gap-4 text-[10px] font-black text-slate-400 uppercase tracking-widest group">
                  <div className="w-6 h-6 rounded-lg bg-primary/20 border-2 border-primary/30 group-hover:scale-125 transition-transform"></div>
                  Answered
                </div>
                <div className="flex items-center gap-4 text-[10px] font-black text-slate-400 uppercase tracking-widest group">
                  <div className="w-6 h-6 rounded-lg bg-slate-50 border-2 border-slate-100 group-hover:scale-125 transition-transform"></div>
                  Remaining
                </div>
                <div className="flex items-center gap-4 text-[10px] font-black text-slate-400 uppercase tracking-widest group">
                  <div className="w-6 h-6 rounded-lg bg-slate-900 flex items-center justify-center group-hover:scale-125 transition-transform">
                    <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                  </div>
                  Current Focus
                </div>
              </div>
            </div>

            {/* Anti-Cheating Floating Badge */}
            <div className="p-8 bg-rose-50 rounded-[2.5rem] border border-rose-100 flex items-center gap-5 group hover:bg-rose-100 transition-colors">
               <div className="w-14 h-14 rounded-2xl bg-rose-500 text-white flex items-center justify-center shadow-lg shadow-rose-200 group-hover:animate-bounce">
                  <Shield className="w-6 h-6" />
               </div>
               <div>
                  <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest">Active Guard</p>
                  <p className="text-xs font-bold text-rose-900 leading-tight">Hệ thống chống gian lận đang giám sát</p>
               </div>
            </div>
          </aside>
        </main>

        {/* High-Tech Warning Modal */}
        {showWarningModal && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/90 backdrop-blur-3xl animate-in fade-in duration-500 px-6">
            <div className="glass-card bg-white/95 rounded-[4rem] p-12 md:p-20 max-w-2xl w-full shadow-[0_0_100px_rgba(244,63,94,0.3)] border-[16px] border-rose-50/50 text-center space-y-12 animate-in zoom-in-90 duration-700 relative overflow-hidden">
              <div className="absolute -top-20 -left-20 w-80 h-80 bg-rose-500/10 blur-[100px] rounded-full"></div>
              
              <div className="w-32 h-32 bg-rose-500 rounded-[2.5rem] flex items-center justify-center mx-auto shadow-2xl shadow-rose-200 animate-pulse relative z-10">
                <AlertTriangle className="w-16 h-16 text-white" />
              </div>
              
              <div className="space-y-6 relative z-10">
                <h2 className="text-5xl font-black text-rose-600 tracking-tighter uppercase leading-none">Security Alert</h2>
                <div className="h-2 w-32 bg-rose-600/20 mx-auto rounded-full overflow-hidden">
                   <div className="h-full bg-rose-600 w-1/2 animate-shimmer"></div>
                </div>
                <p className="text-2xl md:text-3xl font-black text-slate-900 leading-tight bg-rose-50/50 py-8 px-10 rounded-[2rem] border-2 border-rose-100 shadow-inner">{warningMessage}</p>
              </div>

              <div className="p-10 bg-slate-900 rounded-[3rem] space-y-6 relative z-10">
                <div className="flex justify-between items-center px-4">
                   <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Violation Severity</span>
                   <span className="text-3xl font-black text-rose-500">{warningCount}<span className="text-slate-700"> / </span>3</span>
                </div>
                <div className="w-full bg-slate-800 h-5 rounded-full overflow-hidden p-1">
                  <div 
                    className="bg-rose-500 h-full rounded-full transition-all duration-1000 ease-out shadow-[0_0_20px_rgba(244,63,94,0.5)]" 
                    style={{ width: `${(warningCount / 3) * 100}%` }}
                  ></div>
                </div>
                <p className="text-[10px] font-black text-rose-400 uppercase tracking-[0.2em] pt-2 italic">
                  {warningCount >= 3 ? 'TERMINATING SESSION IMMEDIATELY...' : '3 VIOLATIONS WILL RESULT IN AUTOMATIC DISQUALIFICATION'}
                </p>
              </div>

              <Button 
                className="w-full h-24 text-2xl font-black rounded-[2rem] bg-rose-600 hover:bg-rose-700 text-white shadow-2xl shadow-rose-200 transition-all active:scale-95 relative z-10"
                onClick={() => { if (warningCount < 3) setShowWarningModal(false); }}
                disabled={warningCount >= 3}
              >
                {warningCount >= 3 ? 'SYSTEM LOCK' : 'I UNDERSTAND & ACKNOWLEDGE'}
              </Button>
            </div>
          </div>
        )}

        {/* Grand Finale Result Modal */}
        {showResultModal && examResult && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-950/95 backdrop-blur-3xl animate-in fade-in duration-1000">
            <div className="bg-white rounded-[5rem] w-full max-w-2xl overflow-hidden shadow-[0_0_120px_rgba(0,0,0,0.5)] animate-in zoom-in-90 duration-1000 flex flex-col items-center p-16 md:p-24 text-center relative">
              <div className="absolute top-0 left-0 w-full h-[500px] premium-gradient opacity-10 blur-[150px]"></div>
              
              <div className="w-40 h-40 rounded-[3rem] premium-gradient flex items-center justify-center mb-10 relative z-10 shadow-[0_40px_80px_-15px_rgba(79,70,229,0.5)] rotate-12 hover:rotate-0 transition-transform duration-700">
                <Trophy className="w-20 h-20 text-white" />
              </div>

              <div className="space-y-4 relative z-10 mb-16">
                 <h2 className="text-6xl md:text-7xl font-black text-slate-900 tracking-tighter leading-none uppercase">Excellent!</h2>
                 <p className="text-slate-400 font-black text-sm uppercase tracking-[0.4em]">MISSION ACCOMPLISHED</p>
              </div>

              <div className="glass-card rounded-[4rem] p-12 w-full mb-16 border-slate-100 shadow-2xl relative overflow-hidden group/res">
                <div className="absolute inset-0 premium-gradient opacity-0 group-hover/res:opacity-[0.03] transition-opacity"></div>
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-6">Mastery Score</div>
                <div className="text-9xl font-black text-slate-900 tracking-tighter leading-none drop-shadow-2xl">
                  {((examResult.percentage / 100) * (examResult.totalScore || 10)).toFixed(1)}
                </div>
                <div className="text-[10px] font-black text-slate-300 mt-4 uppercase tracking-[0.2em]">Based on 10.0 scale system</div>
                
                <div className="mt-16 grid grid-cols-2 gap-8 w-full">
                   <div className="bg-slate-50 rounded-[2.5rem] p-8 border border-white shadow-inner group/stat2 hover:bg-emerald-50 transition-colors">
                      <div className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-2">Accuracy</div>
                      <div className="text-3xl font-black text-slate-900">{examResult.correctCount}<span className="text-slate-300 font-light mx-2">/</span>{examResult.totalQuestions}</div>
                   </div>
                   <div className="bg-slate-50 rounded-[2.5rem] p-8 border border-white shadow-inner group/stat2 hover:bg-indigo-50 transition-colors">
                      <div className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mb-2">Time Expended</div>
                      <div className="text-3xl font-black text-slate-900">
                        {Math.floor(examResult.timeTaken / 60)}:{(examResult.timeTaken % 60).toString().padStart(2, '0')}
                      </div>
                   </div>
                </div>
              </div>

              <div className="flex flex-col gap-6 w-full relative z-10">
                <Button 
                  className="w-full h-24 text-2xl font-black rounded-[2.5rem] bg-slate-900 hover:bg-primary text-white shadow-[0_40px_80px_-20px_rgba(15,23,42,0.4)] transition-all duration-500 active:scale-95 group"
                  onClick={() => router.push(`/results/${examResult._id}?type=result`)}
                >
                  REVIEW INSIGHTS <ArrowRight className="ml-4 w-8 h-8 group-hover:translate-x-3 transition-transform" />
                </Button>
                <Button 
                  variant="ghost"
                  className="w-full h-16 text-slate-300 font-black hover:text-slate-900 hover:bg-slate-50 rounded-[2rem] uppercase tracking-[0.3em] text-[10px]"
                  onClick={() => router.push('/dashboard')}
                >
                  Return to Command Center
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
  );
}
