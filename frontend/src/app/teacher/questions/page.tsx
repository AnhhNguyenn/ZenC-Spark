'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/axios';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Upload, Trash2, Filter } from 'lucide-react';

export default function ManageQuestionsPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('all');
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  
  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [bulkJson, setBulkJson] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await api.get('/courses');
        setCourses(response.data.data);
      } catch (error) {
        toast.error('Failed to load courses');
      }
    };
    fetchCourses();
  }, []);

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const url = selectedCourseId !== 'all' ? `/questions?courseId=${selectedCourseId}` : '/questions';
      const response = await api.get(url);
      setQuestions(response.data.data || []);
    } catch (error) {
      toast.error('Failed to load questions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, [selectedCourseId]);

  const handleBulkUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedCourseId === 'all') {
      return toast.error('Please select a specific course for bulk upload');
    }
    setSubmitting(true);
    try {
      const parsedData = JSON.parse(bulkJson);
      if (!Array.isArray(parsedData)) throw new Error('Root JSON must be an array');
      
      const payload = parsedData.map(item => ({
        ...item,
        courseId: selectedCourseId
      }));

      await api.post('/questions/bulk', payload);
      toast.success(`${payload.length} questions uploaded successfully`);
      setIsBulkOpen(false);
      setBulkJson('');
      fetchQuestions();
    } catch (error: any) {
      toast.error(error.message || error.response?.data?.message || 'Invalid JSON format or server error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this question?')) return;
    try {
      await api.delete(`/questions/${id}`);
      toast.success('Question deleted');
      fetchQuestions();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete question');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Question Bank</h1>
          <p className="text-muted-foreground">Manage your exam questions. Use bulk upload for fast entry.</p>
        </div>
        
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="flex items-center gap-2 w-full md:w-64">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <Select value={selectedCourseId} onValueChange={(val) => setSelectedCourseId(val || 'all')}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by Course" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Courses</SelectItem>
                {courses.map(c => (
                  <SelectItem key={c._id} value={c._id}>{c.title}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Dialog open={isBulkOpen} onOpenChange={setIsBulkOpen}>
            {/* @ts-ignore */}
            <DialogTrigger asChild>
              <Button className="gap-2" disabled={selectedCourseId === 'all'}>
                <Upload className="w-4 h-4"/> Bulk JSON
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Bulk Upload JSON</DialogTitle>
                <DialogDescription>Paste your raw JSON array of questions. Ensure format matches the strict Question Schema.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleBulkUpload} className="space-y-4">
                <div className="space-y-2">
                  <Label>JSON Data</Label>
                  <Textarea 
                    value={bulkJson} 
                    onChange={e => setBulkJson(e.target.value)} 
                    placeholder={`[\n  {\n    "content": "What is 1+1?",\n    "options": [{ "label": "A", "text": "1" }, { "label": "B", "text": "2" }],\n    "correctAnswer": "B",\n    "difficulty": "easy"\n  }\n]`}
                    className="font-mono text-sm h-64"
                    required 
                  />
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsBulkOpen(false)}>Cancel</Button>
                  <Button type="submit" disabled={submitting}>{submitting ? 'Uploading...' : 'Upload Data'}</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="border rounded-md bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Content</TableHead>
              <TableHead>Difficulty</TableHead>
              <TableHead>Options</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={4} className="text-center py-8">Loading...</TableCell></TableRow>
            ) : questions.length === 0 ? (
              <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">No questions found for this selection.</TableCell></TableRow>
            ) : (
              questions.map((q) => (
                <TableRow key={q._id}>
                  <TableCell className="font-medium max-w-md truncate">{q.content}</TableCell>
                  <TableCell className="capitalize">{q.difficulty || 'Normal'}</TableCell>
                  <TableCell>{q.options?.length || 0} options</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-700 hover:bg-red-50" onClick={() => handleDelete(q._id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
