'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Plus, Trash2, PlusCircle, Sparkles, Loader2 } from 'lucide-react';
import { api } from '@/lib/axios';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';

interface InlineQuestionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (question: any) => void;
}

export function InlineQuestionModal({ open, onOpenChange, onSave }: InlineQuestionModalProps) {
  const [content, setContent] = useState('');
  const [options, setOptions] = useState([
    { label: 'A', text: '' },
    { label: 'B', text: '' },
    { label: 'C', text: '' },
    { label: 'D', text: '' },
  ]);
  const [correctAnswer, setCorrectAnswer] = useState('A');
  const [difficulty, setDifficulty] = useState('medium');
  const [aiContext, setAiContext] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleAIGenerate = async () => {
    if (!aiContext) {
      toast.error('Vui lòng nhập nội dung gợi ý cho AI');
      return;
    }
    setIsGenerating(true);
    try {
      const res = await api.post('/ai/generate-questions', { context: aiContext, count: 1 });
      const q = res.data[0];
      if (q) {
        setContent(q.content);
        setOptions(q.options);
        setCorrectAnswer(q.correctAnswer);
        setDifficulty(q.difficulty);
        toast.success('AI đã soạn câu hỏi thành công!');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Lỗi khi gọi AI');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = () => {
    if (!content || options.some(o => !o.text)) return;
    
    onSave({
      content,
      options,
      correctAnswer,
      difficulty,
    });
    
    // Reset
    setContent('');
    setOptions([
      { label: 'A', text: '' },
      { label: 'B', text: '' },
      { label: 'C', text: '' },
      { label: 'D', text: '' },
    ]);
    setCorrectAnswer('A');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl rounded-[2rem] p-8">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black uppercase tracking-tight">Thêm câu hỏi mới</DialogTitle>
          <DialogDescription className="text-slate-500 font-medium">Soạn thảo câu hỏi trực tiếp và gắn vào đề thi.</DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="p-6 bg-purple-50 rounded-[2rem] border border-purple-100 space-y-4 relative overflow-hidden group">
             <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <Sparkles className="w-20 h-20 text-purple-600" />
             </div>
             <div className="flex justify-between items-center relative z-10">
                <div className="flex items-center gap-2">
                   <Sparkles className="w-4 h-4 text-purple-600" />
                   <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-purple-600">AI Magic Generator</Label>
                </div>
                <Badge className="bg-purple-600 text-white text-[8px] font-black px-2 py-0.5 rounded-full">PREMIUM</Badge>
             </div>
             <div className="space-y-3 relative z-10">
                <Textarea 
                  placeholder="Dán nội dung bài giảng hoặc chủ đề để AI tự soạn câu hỏi chuyên sâu..." 
                  className="bg-white border-purple-100 rounded-xl min-h-[80px] text-xs resize-none focus-visible:ring-purple-400"
                  value={aiContext}
                  onChange={e => setAiContext(e.target.value)}
                />
                <Button 
                  type="button"
                  disabled={isGenerating}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white rounded-xl h-12 text-xs font-black gap-2 shadow-lg shadow-purple-200 transition-all active:scale-95"
                  onClick={handleAIGenerate}
                >
                  {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  {isGenerating ? 'ĐANG PHÂN TÍCH...' : 'TỰ ĐỘNG SOẠN CÂU HỎI BẰNG AI'}
                </Button>
             </div>
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-black uppercase tracking-widest text-slate-400">Nội dung câu hỏi</Label>
            <Input 
              placeholder="Nhập nội dung câu hỏi..." 
              className="h-12 rounded-xl border-slate-200 focus-visible:ring-primary"
              value={content}
              onChange={e => setContent(e.target.value)}
            />
          </div>

          <div className="space-y-4">
             <Label className="text-xs font-black uppercase tracking-widest text-slate-400">Các phương án trả lời</Label>
             <div className="grid gap-3">
                {options.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm border-2 ${correctAnswer === opt.label ? 'bg-primary text-white border-primary' : 'bg-slate-50 text-slate-400 border-slate-100'}`}>
                      {opt.label}
                    </div>
                    <Input 
                      placeholder={`Đáp án ${opt.label}...`} 
                      className="h-12 rounded-xl border-slate-200"
                      value={opt.text}
                      onChange={e => {
                        const newOpts = [...options];
                        newOpts[idx].text = e.target.value;
                        setOptions(newOpts);
                      }}
                    />
                  </div>
                ))}
             </div>
          </div>

          <div className="flex justify-between items-center bg-slate-50 p-6 rounded-[1.5rem] border border-slate-100">
            <div className="space-y-3">
               <Label className="text-xs font-black uppercase tracking-widest text-slate-400">Đáp án đúng</Label>
               <RadioGroup value={correctAnswer} onValueChange={setCorrectAnswer} className="flex gap-4">
                  {options.map(o => (
                    <div key={o.label} className="flex items-center space-x-2">
                      <RadioGroupItem value={o.label} id={`inline-${o.label}`} />
                      <Label htmlFor={`inline-${o.label}`} className="font-bold">{o.label}</Label>
                    </div>
                  ))}
               </RadioGroup>
            </div>

            <div className="space-y-3">
              <Label className="text-xs font-black uppercase tracking-widest text-slate-400">Độ khó</Label>
              <div className="flex gap-2">
                {['easy', 'medium', 'hard'].map(d => (
                  <Button
                    key={d}
                    type="button"
                    variant={difficulty === d ? 'default' : 'outline'}
                    size="sm"
                    className="rounded-lg capitalize font-bold text-[10px]"
                    onClick={() => setDifficulty(d)}
                  >
                    {d}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="pt-4 border-t border-slate-50 mt-2">
          <Button variant="ghost" className="rounded-xl font-bold" onClick={() => onOpenChange(false)}>Hủy bỏ</Button>
          <Button className="rounded-xl font-black bg-slate-900 px-8 gap-2" onClick={handleSave}>
            <PlusCircle className="w-4 h-4" /> LƯU CÂU HỎI
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
