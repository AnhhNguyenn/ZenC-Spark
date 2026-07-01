'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/axios';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Search, Loader2 } from 'lucide-react';

interface Question {
  _id: string;
  content: string;
  difficulty: string;
}

interface QuestionSelectorProps {
  courseId: string;
  selectedIds: string[];
  onChange: (ids: string[]) => void;
}

export function QuestionSelector({ courseId, selectedIds, onChange }: QuestionSelectorProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!courseId) return;
    
    const fetchQuestions = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/questions?courseId=${courseId}&limit=100`);
        setQuestions(res.data.data || []);
      } catch (error) {
        console.error('Failed to fetch questions:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [courseId]);

  const filteredQuestions = questions.filter(q => 
    q.content.toLowerCase().includes(search.toLowerCase())
  );

  const toggleQuestion = (id: string) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter(i => i !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  if (!courseId) return <div className="text-sm text-muted-foreground p-4 border rounded-xl bg-slate-50">Please select a course first to pick questions.</div>;

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input 
          placeholder="Search questions..." 
          className="pl-9 rounded-xl" 
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <ScrollArea className="h-[250px] border rounded-xl p-4 bg-slate-50/50">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
        ) : filteredQuestions.length === 0 ? (
          <div className="text-center text-sm text-muted-foreground py-8">No questions found for this course.</div>
        ) : (
          <div className="space-y-3">
            {filteredQuestions.map((q) => (
              <div key={q._id} className="flex items-start space-x-3 p-2 rounded-lg hover:bg-white transition-colors border border-transparent hover:border-slate-100">
                <Checkbox 
                  id={q._id} 
                  checked={selectedIds.includes(q._id)}
                  onCheckedChange={() => toggleQuestion(q._id)}
                />
                <div className="grid gap-1.5 leading-none">
                  <Label 
                    htmlFor={q._id}
                    className="text-sm font-medium leading-none cursor-pointer"
                  >
                    {q.content}
                  </Label>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Difficulty: {q.difficulty || 'Medium'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>
      <div className="text-[10px] font-bold text-primary uppercase tracking-widest px-1">
        Selected: {selectedIds.length} questions
      </div>
    </div>
  );
}
