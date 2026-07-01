'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Sparkles, Send, X, Bot, User, Loader2 } from 'lucide-react';
import { api } from '@/lib/axios';

interface Message {
  role: 'user' | 'model';
  parts: string;
}

interface DocumentChatProps {
  documentTitle: string;
  context: string;
  onClose: () => void;
}

export function DocumentChat({ documentTitle, context, onClose }: DocumentChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg: Message = { role: 'user', parts: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      // History format for Gemini
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.parts }]
      }));

      const res = await api.post('/ai/chat', {
        context,
        userMessage: input,
        history: history.slice(-6) // Only send last 3 turns
      });

      setMessages(prev => [...prev, { role: 'model', parts: res.data }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', parts: 'Rất tiếc, tôi đang gặp chút sự cố kỹ thuật. Bạn hãy thử lại sau nhé!' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="fixed bottom-6 right-6 w-[400px] h-[600px] shadow-2xl flex flex-col rounded-[2.5rem] border-slate-100 overflow-hidden animate-in slide-in-from-bottom duration-300 z-50">
      <CardHeader className="bg-slate-900 text-white p-6 flex flex-row items-center justify-between space-y-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <CardTitle className="text-sm font-black uppercase tracking-tight">AI Trợ lý học tập</CardTitle>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5 line-clamp-1">{documentTitle}</p>
          </div>
        </div>
        <Button variant="ghost" size="icon" className="text-white hover:bg-white/10 rounded-xl" onClick={onClose}>
          <X className="w-5 h-5" />
        </Button>
      </CardHeader>

      <CardContent className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50" ref={scrollRef}>
        <div className="flex gap-3">
          <div className="w-8 h-8 rounded-xl bg-blue-100 flex items-center justify-center shrink-0">
            <Bot className="w-4 h-4 text-blue-600" />
          </div>
          <div className="bg-white p-3 rounded-2xl rounded-tl-none shadow-sm text-sm text-slate-700 font-medium border border-slate-100">
            Chào bạn! Tôi đã đọc tài liệu này. Bạn cần tôi giải đáp điều gì không?
          </div>
        </div>

        {messages.map((m, idx) => (
          <div key={idx} className={`flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${m.role === 'user' ? 'bg-slate-200' : 'bg-blue-100'}`}>
              {m.role === 'user' ? <User className="w-4 h-4 text-slate-600" /> : <Bot className="w-4 h-4 text-blue-600" />}
            </div>
            <div className={`p-3 rounded-2xl shadow-sm text-sm font-medium border ${m.role === 'user' ? 'bg-blue-600 text-white border-blue-500 rounded-tr-none' : 'bg-white text-slate-700 border-slate-100 rounded-tl-none'}`}>
              {m.parts}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-xl bg-blue-100 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 text-blue-600" />
            </div>
            <div className="bg-white p-3 rounded-2xl rounded-tl-none shadow-sm text-sm text-slate-400 font-medium italic flex items-center gap-2">
              <Loader2 className="w-3 h-3 animate-spin" /> AI đang suy nghĩ...
            </div>
          </div>
        )}
      </CardContent>

      <CardFooter className="p-4 bg-white border-t border-slate-50">
        <form 
          className="flex gap-2 w-full" 
          onSubmit={e => {
            e.preventDefault();
            handleSend();
          }}
        >
          <Input 
            placeholder="Đặt câu hỏi về tài liệu..." 
            className="flex-1 h-12 rounded-2xl border-slate-100 bg-slate-50 focus-visible:ring-blue-600 font-medium text-sm"
            value={input}
            onChange={e => setInput(e.target.value)}
          />
          <Button 
            size="icon" 
            className="w-12 h-12 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-200"
            disabled={!input.trim() || loading}
          >
            <Send className="w-5 h-5" />
          </Button>
        </form>
      </CardFooter>
    </Card>
  );
}
