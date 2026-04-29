'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/axios';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PermissionProtect } from '@/components/auth/PermissionProtect';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Clock, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

export default function ExamWaitingRoom() {
  const params = useParams();
  const router = useRouter();
  const [exam, setExam] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    const fetchExam = async () => {
      try {
        const response = await api.get(`/exams/${params.id}`);
        setExam(response.data);
      } catch (error) {
        toast.error('Failed to load exam details');
        router.push('/dashboard');
      } finally {
        setLoading(false);
      }
    };
    if (params.id) fetchExam();
  }, [params.id, router]);

  const handleStartExam = async () => {
    setStarting(true);
    try {
      // Calls start exam, backend creates in_progress Result
      const response = await api.post(`/exams/${params.id}/start`);
      // If success or already in_progress, redirect to live exam
      router.push(`/exams/${params.id}/live`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Cannot start exam. Max attempts reached?');
      setStarting(false);
    }
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (!exam) return null;

  return (
    <PermissionProtect fallback={<div className="p-8 text-center text-red-500">Access Denied</div>}>
      <div className="container mx-auto p-6 max-w-3xl flex flex-col items-center justify-center min-h-[80vh]">
        <Card className="w-full">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl">{exam.title}</CardTitle>
            <CardDescription>Pre-Exam Waiting Room</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="p-4 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground">Duration</p>
                <p className="text-2xl font-bold flex items-center justify-center gap-2">
                  <Clock className="w-5 h-5" /> {exam.duration} mins
                </p>
              </div>
              <div className="p-4 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground">Total Questions</p>
                <p className="text-2xl font-bold">{exam.questionIds?.length || 0}</p>
              </div>
            </div>

            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Important Rules</AlertTitle>
              <AlertDescription className="text-sm space-y-2 mt-2">
                <ul className="list-disc pl-4 space-y-1">
                  <li>Once you start, the timer cannot be paused.</li>
                  <li>Your answers will be auto-saved every 30 seconds.</li>
                  <li>If you close the browser, your session will be auto-submitted when the time runs out.</li>
                  <li>Ensure you have a stable internet connection.</li>
                </ul>
              </AlertDescription>
            </Alert>
          </CardContent>
          <CardFooter className="flex justify-center pb-8">
            <Button size="lg" className="w-full md:w-auto px-12 text-lg" onClick={handleStartExam} disabled={starting}>
              {starting ? 'Starting...' : 'Start Exam Now'}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </PermissionProtect>
  );
}
