'use client';

import { Badge } from '@/components/ui/badge';
import { Clock, FileText, CheckCircle2 } from 'lucide-react';

interface ExamPreviewProps {
  title: string;
  duration: number;
  questionCount: number;
  inlineQuestions: any[];
}

export function ExamPreview({ title, duration, questionCount, inlineQuestions }: ExamPreviewProps) {
  return (
    <div className="h-full flex flex-col bg-slate-900 rounded-[2.5rem] p-4 shadow-2xl relative overflow-hidden group">
      {/* Phone Notch/Top */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-800 rounded-b-2xl z-20"></div>
      
      <div className="flex-1 bg-white rounded-[2rem] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 bg-blue-600 text-white space-y-3 pt-10">
          <Badge className="bg-white/20 text-white border-none text-[8px] font-black tracking-widest px-2">LIVE PREVIEW</Badge>
          <h3 className="text-lg font-black uppercase tracking-tight line-clamp-1">{title || 'Tên đề thi chưa đặt'}</h3>
          <div className="flex items-center gap-4 text-[10px] font-bold opacity-80">
            <span className="flex items-center gap-1.5"><Clock className="w-3 h-3" /> {duration}m</span>
            <span className="flex items-center gap-1.5"><FileText className="w-3 h-3" /> {questionCount + inlineQuestions.length} câu</span>
          </div>
        </div>

        {/* Question Mock */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Câu hỏi 1 / {questionCount + inlineQuestions.length || 1}</span>
               <div className="w-20 h-1 bg-slate-100 rounded-full overflow-hidden">
                  <div className="w-1/4 h-full bg-blue-600"></div>
               </div>
            </div>

            <p className="font-bold text-slate-800 text-sm leading-relaxed">
              {inlineQuestions[0]?.content || 'Nội dung câu hỏi sẽ hiển thị tại đây khi bạn bắt đầu soạn thảo hoặc chọn từ ngân hàng...'}
            </p>

            <div className="space-y-2">
              {(inlineQuestions[0]?.options || [
                { label: 'A', text: 'Phương án trả lời 1' },
                { label: 'B', text: 'Phương án trả lời 2' },
                { label: 'C', text: 'Phương án trả lời 3' },
                { label: 'D', text: 'Phương án trả lời 4' },
              ]).map((opt: any) => (
                <div key={opt.label} className={`p-3 rounded-xl border-2 text-xs font-bold transition-all ${inlineQuestions[0]?.correctAnswer === opt.label ? 'border-blue-600 bg-blue-50 text-blue-600' : 'border-slate-50 bg-slate-50 text-slate-400'}`}>
                  <span className="mr-3 opacity-40">{opt.label}</span> {opt.text}
                </div>
              ))}
            </div>
          </div>
          
          <div className="pt-4 border-t border-slate-50 mt-4 flex gap-2">
             <div className="w-full h-10 rounded-xl bg-slate-100 animate-pulse"></div>
             <div className="w-full h-10 rounded-xl bg-blue-600 shadow-lg shadow-blue-200"></div>
          </div>
        </div>
      </div>

      {/* Decorative reflection */}
      <div className="absolute inset-0 bg-gradient-to-tr from-white/5 to-transparent pointer-events-none"></div>
    </div>
  );
}
