'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/axios';
import { PermissionProtect } from '@/components/auth/PermissionProtect';
import { Button } from '@/components/ui/button';
import { Trophy, AlertTriangle, ArrowLeft, CheckCircle2, XCircle, MinusCircle, Clock, BookOpen, Target } from 'lucide-react';
import Link from 'next/link';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function ResultPage() {
  const params = useParams();
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const response = await api.get(`/exams/${params.id}/result`);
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

  if (loading) return <div className="p-8 text-center text-slate-500 font-medium">Đang tải kết quả...</div>;
  
  if (!result || result.status !== 'graded') {
    return (
      <div className="p-12 text-center flex flex-col items-center gap-4 min-h-[60vh] justify-center">
        <AlertTriangle className="h-16 w-16 text-yellow-500" />
        <h2 className="text-2xl font-bold text-slate-800">Không tìm thấy hoặc chưa chấm điểm</h2>
        <Link href="/dashboard"><Button className="mt-4">Về trang chủ</Button></Link>
      </div>
    );
  }

  // Calculate stats based on out-of-10 scale
  const score10 = result.percentage !== undefined ? (result.percentage / 10).toFixed(1) : ((result.score / result.totalScore) * 10).toFixed(1) || '0.0';
  const isPass = parseFloat(score10) >= 5.0;
  
  const correct = result.correctCount || 0;
  const total = result.totalQuestions || 0;
  const wrongCount = result.wrongCount || (total - correct);
  const unansweredCount = result.unansweredCount || 0;

  const formatTime = (seconds: number) => {
    if (!seconds) return '00:00';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return h > 0 ? `${h}:${m}:${s}` : `${m}:${s}`;
  };

  const pieData = [
    { name: 'Đúng', value: correct, color: '#10b981' },
    { name: 'Sai', value: wrongCount, color: '#ef4444' },
    { name: 'Chưa làm', value: unansweredCount, color: '#94a3b8' }
  ].filter(d => d.value > 0);

  const answersList = result.answers || [];

  return (
    <PermissionProtect fallback={<div className="p-8 text-center text-red-500">Access Denied</div>}>
      <div className="min-h-screen bg-slate-50 pb-12 animate-in fade-in duration-500">
        
        {/* Header */}
        <div className="bg-white border-b border-slate-100 sticky top-0 z-40">
          <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/exams" className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors">
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <h1 className="text-xl font-bold text-slate-800">Kết quả: {result.exam?.title || 'Bài thi trắc nghiệm'}</h1>
            </div>
            <Link href="/dashboard">
              <Button variant="outline" className="font-semibold text-primary border-primary/20 hover:bg-primary/5 rounded-xl">
                Về trang chủ
              </Button>
            </Link>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-6 mt-8 flex flex-col lg:flex-row gap-8 items-start">
          
          {/* Left Column: Stats & Charts */}
          <div className="w-full lg:w-[400px] xl:w-[450px] shrink-0 space-y-6">
            <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center relative overflow-hidden">
              <div className="absolute top-0 right-0 p-6 opacity-5">
                <Trophy className="w-32 h-32 text-primary" />
              </div>
              
              <h2 className="text-xl font-bold text-slate-800 mb-8 relative z-10">Điểm số tổng quát</h2>
              
              <div className="relative w-48 h-48 mb-8">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={70}
                      outerRadius={90}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className={`text-4xl font-black ${isPass ? 'text-primary' : 'text-red-500'}`}>
                    {score10}
                  </span>
                  <span className="text-sm font-bold text-slate-400 uppercase tracking-widest mt-1">/ 10</span>
                </div>
              </div>

              <div className="w-full grid grid-cols-2 gap-4 relative z-10">
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 flex flex-col">
                  <div className="flex items-center text-slate-500 mb-2">
                    <Clock className="w-4 h-4 mr-2" />
                    <span className="text-xs font-bold uppercase">Thời gian</span>
                  </div>
                  <span className="text-lg font-bold text-slate-800">{formatTime(result.timeTaken)}</span>
                </div>
                
                <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-100 flex flex-col">
                  <div className="flex items-center text-emerald-600 mb-2">
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    <span className="text-xs font-bold uppercase">Câu đúng</span>
                  </div>
                  <span className="text-lg font-bold text-emerald-700">{correct} <span className="text-sm text-emerald-600/60 font-medium">/ {total}</span></span>
                </div>

                <div className="bg-red-50 rounded-2xl p-4 border border-red-100 flex flex-col">
                  <div className="flex items-center text-red-500 mb-2">
                    <XCircle className="w-4 h-4 mr-2" />
                    <span className="text-xs font-bold uppercase">Câu sai</span>
                  </div>
                  <span className="text-lg font-bold text-red-600">{wrongCount} <span className="text-sm text-red-500/60 font-medium">/ {total}</span></span>
                </div>

                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 flex flex-col">
                  <div className="flex items-center text-slate-500 mb-2">
                    <MinusCircle className="w-4 h-4 mr-2" />
                    <span className="text-xs font-bold uppercase">Bỏ qua</span>
                  </div>
                  <span className="text-lg font-bold text-slate-700">{unansweredCount} <span className="text-sm text-slate-400 font-medium">/ {total}</span></span>
                </div>
              </div>
            </div>

            {/* Optional Chart area for subject breakdown if data exists */}
            {result.subjectScores && result.subjectScores.length > 0 && (
              <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                <h3 className="font-bold text-slate-800 mb-6 flex items-center">
                  <BookOpen className="w-5 h-5 mr-2 text-primary" />
                  Phổ điểm theo môn
                </h3>
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={result.subjectScores} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                      <XAxis dataKey="name" tick={{fontSize: 12, fill: '#64748b'}} axisLine={false} tickLine={false} />
                      <YAxis tick={{fontSize: 12, fill: '#64748b'}} axisLine={false} tickLine={false} />
                      <Tooltip cursor={{fill: '#f1f5f9'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                      <Bar dataKey="score" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={32} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Question List Breakdown */}
          <div className="flex-1 w-full bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden flex flex-col h-[calc(100vh-8rem)]">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-white">
              <h3 className="font-bold text-slate-800 text-lg flex items-center">
                <Target className="w-5 h-5 mr-2 text-primary" />
                Chi tiết bài làm
              </h3>
            </div>
            
            <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
              {answersList.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 p-4">
                  {answersList.map((ans: any, index: number) => {
                    let statusColor = 'bg-slate-50 border-slate-200 text-slate-600';
                    let Icon = MinusCircle;
                    let statusText = 'Chưa làm';
                    let iconColor = 'text-slate-400';

                    if (ans.isCorrect) {
                      statusColor = 'bg-emerald-50 border-emerald-200 text-emerald-800';
                      Icon = CheckCircle2;
                      statusText = 'Đúng';
                      iconColor = 'text-emerald-500';
                    } else if (ans.selectedAnswer) {
                      statusColor = 'bg-red-50 border-red-200 text-red-800';
                      Icon = XCircle;
                      statusText = 'Sai';
                      iconColor = 'text-red-500';
                    }

                    return (
                      <div key={ans.questionId || index} className={`p-4 rounded-2xl border flex items-center justify-between ${statusColor}`}>
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center font-bold text-sm">
                            {index + 1}
                          </div>
                          <div>
                            <p className="font-bold text-sm">{statusText}</p>
                            <div className="flex items-center mt-1 text-xs font-medium space-x-2">
                              {ans.selectedAnswer ? (
                                <span className="px-2 py-0.5 bg-white/50 rounded-md border border-white">
                                  Chọn: {ans.selectedAnswer}
                                </span>
                              ) : (
                                <span className="opacity-70">Không chọn</span>
                              )}
                            </div>
                          </div>
                        </div>
                        <Icon className={`w-6 h-6 ${iconColor}`} />
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4">
                  <AlertTriangle className="w-12 h-12 text-slate-300" />
                  <p className="font-medium">Không có dữ liệu chi tiết từng câu.</p>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </PermissionProtect>
  );
}
