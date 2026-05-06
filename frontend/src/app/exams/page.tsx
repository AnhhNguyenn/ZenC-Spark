'use client';

import { useState, useEffect, useMemo } from 'react';
import { api } from '@/lib/axios';
import { PermissionProtect } from '@/components/auth/PermissionProtect';
import { Button } from '@/components/ui/button';
import { 
  BookOpen, 
  FlaskConical, 
  Calculator, 
  Atom, 
  FileText, 
  Beaker, 
  ArrowRight, 
  Clock, 
  HelpCircle,
  Search,
  Sparkles,
  ChevronRight,
  Info
} from 'lucide-react';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

export default function ExamsPage() {
  const router = useRouter();
  const [exams, setExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubject, setSelectedSubject] = useState('Tất cả');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchExams = async () => {
      try {
        const response = await api.get('/exams');
        if (Array.isArray(response.data.data)) {
          const formattedData = response.data.data.map((exam: any) => ({
            ...exam,
            subject: exam.subject || 'Khác',
            status: exam.status || 'pending',
            questionCount: exam.questionIds?.length || 0,
            duration: exam.duration || 0
          }));
          setExams(formattedData);
        } else {
          setExams([]);
        }
      } catch (err) {
        console.error('Failed to fetch exams:', err);
        setExams([]);
      } finally {
        setLoading(false);
      }
    };
    fetchExams();
  }, []);

  // Automatically extract subjects from exams
  const subjects = useMemo(() => {
    const uniqueSubjects = Array.from(new Set(exams.map(e => e.subject)));
    return ['Tất cả', ...uniqueSubjects];
  }, [exams]);

  const getSubjectIcon = (subject: string) => {
    const s = subject?.toLowerCase();
    if (s.includes('toán')) return { icon: Calculator, color: 'text-emerald-500', bg: 'bg-emerald-50' };
    if (s.includes('lý')) return { icon: Atom, color: 'text-orange-500', bg: 'bg-orange-50' };
    if (s.includes('hóa')) return { icon: FlaskConical, color: 'text-amber-500', bg: 'bg-amber-50' };
    if (s.includes('sinh')) return { icon: Beaker, color: 'text-green-500', bg: 'bg-green-50' };
    if (s.includes('anh')) return { icon: BookOpen, color: 'text-blue-500', bg: 'bg-blue-50' };
    return { icon: FileText, color: 'text-rose-500', bg: 'bg-rose-50' };
  };

  const filteredExams = exams.filter(exam => {
    const matchesSubject = selectedSubject === 'Tất cả' || exam.subject === selectedSubject;
    const matchesSearch = exam.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSubject && matchesSearch;
  });

  const handleStartExam = async (examId: string) => {
    try {
      await api.post(`/exams/${examId}/start`);
      router.push(`/exams/${examId}/live`);
    } catch (error: any) {
      const message = error.response?.data?.message || '';
      
      // If session exists, just redirect
      if (message.includes('session') || error.response?.status === 400) {
        router.push(`/exams/${examId}/live`);
        return;
      }

      // If max attempts reached, show error properly
      if (message.includes('attempts') || error.response?.status === 403) {
        toast.error('Bạn đã hết lượt làm bài cho đề thi này.');
        return;
      }

      toast.error(message || 'Không thể bắt đầu bài thi.');
    }
  };

  if (loading) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
      <LoadingSpinner />
      <p className="text-slate-400 font-black uppercase tracking-widest text-xs animate-pulse">Đang chuẩn bị kho đề thi...</p>
    </div>
  );

  return (
    <PermissionProtect fallback={<div className="p-8 text-center text-red-500">Access Denied</div>}>
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 space-y-12">
        
        {/* Hero Section */}
        <div className="relative p-10 md:p-16 rounded-[3rem] bg-slate-900 overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary/20 to-transparent"></div>
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/10 rounded-full blur-3xl"></div>
          
          <div className="relative z-10 space-y-6 max-w-2xl">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-white/5 border border-white/10 text-primary text-xs font-black uppercase tracking-[0.2em]">
               <Sparkles className="w-4 h-4 mr-2" /> Thách thức bản thân
            </div>
            <h1 className="text-4xl md:text-6xl font-black text-white leading-tight tracking-tighter uppercase">
              Hệ thống <span className="text-primary">Đề thi</span> <br/>Trắc nghiệm 2026
            </h1>
            <p className="text-slate-400 text-lg font-medium leading-relaxed">
              Khám phá kho đề thi phong phú, được cập nhật liên tục để giúp bạn chinh phục mọi đỉnh cao kiến thức.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
               <div className="relative flex-1 group">
                  <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-primary transition-colors" />
                  <input 
                    type="text" 
                    placeholder="Tìm tên đề thi..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-16 pl-14 pr-6 bg-white/5 border border-white/10 rounded-2xl text-white font-bold focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary/30 transition-all placeholder:text-slate-600"
                  />
               </div>
            </div>
          </div>
        </div>

        {/* Dynamic Subjects Tabs */}
        <div className="space-y-6">
          <div className="flex items-center justify-between px-4">
             <h2 className="text-xl font-black text-slate-900 uppercase tracking-widest">Phân loại môn học</h2>
             <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{subjects.length - 1} Môn học khả dụng</span>
          </div>
          
          <div className="flex overflow-x-auto pb-4 gap-3 px-4 no-scrollbar">
            {subjects.map((subject) => {
              const isActive = selectedSubject === subject;
              const { icon: Icon, color } = subject === 'Tất cả' ? { icon: Sparkles, color: 'text-primary' } : getSubjectIcon(subject);
              
              return (
                <button
                  key={subject}
                  onClick={() => setSelectedSubject(subject)}
                  className={`
                    flex items-center space-x-3 px-8 py-4 rounded-2xl font-black whitespace-nowrap transition-all duration-300 border-2
                    ${isActive 
                      ? 'bg-slate-900 border-slate-900 text-white shadow-xl shadow-slate-200' 
                      : 'bg-white border-slate-100 text-slate-500 hover:border-primary/20 hover:text-slate-800 shadow-sm'}
                  `}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-primary' : color}`} />
                  <span className="uppercase text-sm tracking-widest">{subject}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Exams Grid with Hover Effect */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-4">
           {filteredExams.length > 0 ? (
             filteredExams.map((exam) => {
               const { icon: Icon, color, bg } = getSubjectIcon(exam.subject);
               
               return (
                 <div key={exam._id} className="group relative">
                   {/* Tooltip/Hover Info - Pops up on hover */}
                   <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-64 bg-slate-900 text-white p-4 rounded-2xl shadow-2xl opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-300 translate-y-4 group-hover:translate-y-0 z-50">
                      <div className="flex items-center gap-2 text-primary font-black text-[10px] uppercase tracking-widest mb-2">
                         <Info className="w-3.5 h-3.5" /> Thông tin đề thi
                      </div>
                      <p className="text-xs text-slate-300 font-medium leading-relaxed mb-3">
                         {exam.description || 'Đề thi trắc nghiệm được biên soạn kỹ lưỡng để đánh giá đúng năng lực người học.'}
                      </p>
                      <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                         <span>Mức độ: Khó</span>
                         <span>Lượt làm: 1.2k</span>
                      </div>
                      <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-slate-900 rotate-45"></div>
                   </div>

                   <div className="h-full bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40 p-8 flex flex-col transition-all duration-500 hover:shadow-primary/10 hover:-translate-y-2 relative overflow-hidden">
                      <div className="flex justify-between items-start mb-8">
                         <div className={`w-16 h-16 rounded-3xl ${bg} ${color} flex items-center justify-center shadow-inner`}>
                            <Icon className="w-8 h-8" />
                         </div>
                         <div className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest 
                            ${exam.status === 'completed' ? 'bg-emerald-50 text-emerald-600' : 
                              exam.status === 'in_progress' ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-600'}`}>
                            {exam.status === 'completed' ? 'Đã hoàn thành' : 
                             exam.status === 'in_progress' ? 'Đang thực hiện' : 'Chưa thực hiện'}
                         </div>
                      </div>

                      <div className="flex-1 space-y-2">
                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{exam.subject}</div>
                        <h3 className="text-2xl font-black text-slate-900 tracking-tight leading-tight group-hover:text-primary transition-colors">
                          {exam.title}
                        </h3>
                        
                        <div className="flex items-center gap-6 pt-4 text-xs font-bold text-slate-400 uppercase tracking-widest">
                           <div className="flex items-center">
                              <Clock className="w-4 h-4 mr-2" /> {exam.duration} Phút
                           </div>
                           <div className="flex items-center">
                              <HelpCircle className="w-4 h-4 mr-2" /> {exam.questionCount} Câu
                           </div>
                        </div>
                      </div>

                      <div className="pt-8 mt-8 border-t border-slate-50 flex items-center justify-between">
                         {exam.status === 'completed' ? (
                           <Link href={`/results/${exam._id}`} className="w-full">
                             <Button variant="outline" className="w-full h-14 rounded-2xl font-black text-slate-600 border-slate-200 hover:bg-slate-50 uppercase tracking-widest group/btn transition-all">
                               XEM KẾT QUẢ <ChevronRight className="ml-2 w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                             </Button>
                           </Link>
                         ) : (
                          <Button 
                             onClick={() => handleStartExam(exam._id)}
                             className={`w-full h-14 rounded-2xl text-white font-black uppercase tracking-widest shadow-xl transition-all active:scale-95 group/btn
                               ${exam.status === 'in_progress' ? 'bg-amber-500 hover:bg-amber-600 shadow-amber-200' : 'bg-primary hover:bg-primary/90 shadow-primary/20'}
                             `}
                           >
                             {exam.status === 'in_progress' ? 'TIẾP TỤC LÀM BÀI' : 'BẮT ĐẦU THI'} 
                             <ArrowRight className="ml-2 w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
                           </Button>
                         )}
                      </div>
                   </div>
                 </div>
               );
             })
           ) : (
             <div className="col-span-full py-20 flex flex-col items-center justify-center text-center space-y-6 bg-white rounded-[3rem] border-4 border-dashed border-slate-100">
                <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center">
                   <Search className="w-12 h-12 text-slate-200" />
                </div>
                <div>
                   <h3 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Không tìm thấy bài thi</h3>
                   <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mt-2">Vui lòng thử tìm kiếm với từ khóa khác</p>
                </div>
                <Button 
                  onClick={() => {setSelectedSubject('Tất cả'); setSearchQuery('');}}
                  className="h-14 px-10 rounded-2xl bg-slate-900 font-black uppercase"
                >
                  XÓA BỘ LỌC
                </Button>
             </div>
           )}
        </div>

      </div>
    </PermissionProtect>
  );
}
