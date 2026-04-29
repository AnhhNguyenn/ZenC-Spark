'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/axios';
import { PermissionProtect } from '@/components/auth/PermissionProtect';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { ChevronLeft, ChevronRight } from 'lucide-react';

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

  const answersRef = useRef(answers);
  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  useEffect(() => {
    const fetchLiveExam = async () => {
      try {
        const response = await api.get(`/exams/${params.id}/live`);
        const data = response.data;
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
      } catch (error) {
        toast.error('Failed to load live exam session');
        router.push('/dashboard');
      } finally {
        setLoading(false);
      }
    };
    if (params.id) fetchLiveExam();
  }, [params.id, router]);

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
    try {
      const answersArray = Object.entries(answersRef.current).map(([qId, val]) => ({
        questionId: qId,
        selectedAnswer: val,
      }));
      await api.post(`/exams/${params.id}/submit`, {
        answers: answersArray,
        submitType,
      });
      toast.success('Exam submitted successfully!');
      router.push(`/results/${params.id}`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to submit exam');
      setSubmitting(false);
    }
  }, [params.id, router, submitting]);

  const handleAnswerSelect = (questionId: string, value: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return h > 0 ? `${h}:${m}:${s}` : `${m}:${s}`;
  };

  if (loading) return <div className="p-8 text-center text-slate-500 font-medium">Loading Live Exam...</div>;
  if (!exam || questions.length === 0) return null;

  const currentQ = questions[currentIndex];

  return (
    <PermissionProtect fallback={<div className="p-8 text-center text-red-500">Access Denied</div>}>
      <div className="min-h-screen bg-white">
        {/* Header matching mockup */}
        <div className="w-full border-b border-slate-100 bg-white py-4 px-6 md:px-12 flex justify-center sticky top-0 z-50">
          <div className="w-full max-w-6xl flex items-center justify-between">
            <h1 className="text-xl font-bold text-slate-800">{exam.title}</h1>
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium text-slate-500">Thời gian:</span>
              <span className={`font-mono font-bold text-lg ${timeLeft < 300 ? 'text-red-500' : 'text-slate-800'}`}>
                {formatTime(timeLeft)}
              </span>
            </div>
          </div>
        </div>

        <div className="w-full max-w-5xl mx-auto px-6 md:px-12 py-8 flex flex-col md:flex-row gap-12 items-start">
          
          {/* Main Question Area */}
          <div className="flex-1 w-full space-y-6 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-4 mb-4">Câu {currentIndex + 1}/{questions.length}</h2>
            </div>

            <div className="space-y-6">
              <h3 className="text-base font-semibold text-slate-800 leading-relaxed">
                Câu hỏi: {currentQ.content}
              </h3>
              {currentQ.imageUrl && (
                <img src={currentQ.imageUrl} alt="Question media" className="max-h-64 object-contain rounded-md border" />
              )}
              
              <RadioGroup 
                value={answers[currentQ._id] || ''} 
                onValueChange={(val) => handleAnswerSelect(currentQ._id, val)}
                className="space-y-3"
              >
                {currentQ.options.map((opt: any) => {
                  const isSelected = answers[currentQ._id] === opt.label;
                  return (
                    <div 
                      key={opt.label} 
                      className={`flex items-center space-x-3 space-y-0 p-4 rounded-xl border-2 transition-all cursor-pointer
                        ${isSelected ? 'border-blue-500 bg-blue-50' : 'border-slate-100 hover:border-blue-200'}
                      `}
                      onClick={() => handleAnswerSelect(currentQ._id, opt.label)}
                    >
                      <RadioGroupItem value={opt.label} id={`${currentQ._id}-${opt.label}`} className={isSelected ? 'text-blue-600 border-blue-600' : ''} />
                      <Label htmlFor={`${currentQ._id}-${opt.label}`} className={`font-medium cursor-pointer w-full text-base ${isSelected ? 'text-blue-700' : 'text-slate-700'}`}>
                        <span className="font-bold mr-2">{opt.label}.</span>
                        {opt.text}
                      </Label>
                    </div>
                  );
                })}
              </RadioGroup>
            </div>

            <div className="flex justify-between items-center pt-8 border-t border-slate-100 mt-8">
              <div className="flex space-x-3">
                <Button 
                  variant="outline" 
                  onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
                  disabled={currentIndex === 0}
                  className="font-semibold text-primary border-primary/20 hover:bg-primary/5 px-6 rounded-xl h-11"
                >
                  <ChevronLeft className="w-4 h-4 mr-1"/> Câu trước
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => setCurrentIndex(prev => Math.min(questions.length - 1, prev + 1))}
                  disabled={currentIndex === questions.length - 1}
                  className="font-semibold text-primary border-primary/20 hover:bg-primary/5 px-6 rounded-xl h-11"
                >
                  Câu sau <ChevronRight className="w-4 h-4 ml-1"/>
                </Button>
              </div>
              <Button 
                className="bg-primary hover:bg-primary/90 text-white font-semibold px-8 rounded-xl h-11 shadow-md shadow-primary/20"
                onClick={() => handleSubmit('manual')}
                disabled={submitting}
              >
                {submitting ? 'Đang nộp...' : 'Nộp bài'}
              </Button>
            </div>
          </div>

          {/* Sidebar Area */}
          <div className="w-full md:w-[320px] shrink-0 space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
              <h3 className="font-bold text-slate-800 mb-6 border-b border-slate-100 pb-4">Bảng câu hỏi</h3>
              <div className="grid grid-cols-5 gap-3">
                {questions.map((q, i) => {
                  const hasAnswered = !!answers[q._id];
                  const isActive = currentIndex === i;
                  return (
                    <button
                      key={q._id}
                      onClick={() => setCurrentIndex(i)}
                      className={`
                        w-11 h-11 rounded-lg flex items-center justify-center font-bold text-sm transition-all
                        ${isActive ? 'bg-primary text-white shadow-md shadow-primary/20 ring-2 ring-primary ring-offset-1' : 
                          hasAnswered ? 'bg-primary/10 text-primary border border-primary/20' : 
                          'bg-slate-50 border border-slate-200 text-slate-600 hover:border-primary/50 hover:bg-slate-100'}
                      `}
                    >
                      {i + 1}
                    </button>
                  );
                })}
              </div>
              
              <div className="mt-8 pt-6 border-t border-slate-100 space-y-3">
                <div className="flex items-center text-sm font-medium text-slate-600">
                  <div className="w-4 h-4 rounded-sm bg-primary/10 border border-primary/20 mr-3"></div>
                  Đã làm
                </div>
                <div className="flex items-center text-sm font-medium text-slate-600">
                  <div className="w-4 h-4 rounded-sm bg-slate-50 border border-slate-200 mr-3"></div>
                  Chưa làm
                </div>
                <div className="flex items-center text-sm font-medium text-slate-600">
                  <div className="w-4 h-4 rounded-sm bg-primary text-white mr-3 shadow-sm flex items-center justify-center text-[10px] font-bold">●</div>
                  Đang xem
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </PermissionProtect>
  );
}
