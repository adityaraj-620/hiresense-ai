
"use client"

import { useParams, useRouter } from 'next/navigation';
import { Navbar } from '@/components/shared/navbar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, ArrowLeft, MapPin, Briefcase, DollarSign, CheckCircle2, Send, Code, Zap } from 'lucide-react';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc, setDoc, collection } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';

export default function JobDetailPage() {
  const { jobId } = useParams() as { jobId: string };
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [isApplying, setIsApplying] = useState(false);

  const jobRef = useMemoFirebase(() => {
    if (!db || !jobId) return null;
    return doc(db, 'jobs', jobId);
  }, [db, jobId]);

  const { data: job, isLoading: isJobLoading } = useDoc(jobRef);

  const handleApply = async () => {
    if (!user) {
      router.push('/login');
      return;
    }

    setIsApplying(true);
    try {
      const appRef = doc(collection(db, 'interviews'));
      const appData = {
        id: appRef.id,
        candidateId: user.uid,
        hrId: job?.hrId,
        jobId: job?.id,
        company: job?.company,
        title: job?.title,
        status: 'APPLIED',
        createdAt: new Date().toISOString()
      };

      await setDoc(appRef, appData);
      toast({ title: 'Application Sent!', description: `You've applied for ${job?.title}. Track status in your hub.` });
      router.push('/dashboard/candidate');
    } catch (e) {
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to submit application.' });
    } finally {
      setIsApplying(false);
    }
  };

  if (isJobLoading || isUserLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;
  if (!job) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Job not found.</div>;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 pt-24 pb-12">
        <div className="max-w-4xl mx-auto space-y-8">
          <Button variant="ghost" onClick={() => router.back()} className="gap-2 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-4 h-4" /> Back to Explore
          </Button>

          <div className="flex flex-col md:flex-row justify-between items-start gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <Badge className="bg-primary/20 text-primary border-primary/30 uppercase text-[10px]">{job.employmentType}</Badge>
                <span className="text-xs text-muted-foreground">Posted {new Date(job.createdAt).toLocaleDateString()}</span>
              </div>
              <h1 className="text-4xl font-headline font-bold">{job.title}</h1>
              <div className="flex items-center gap-2 text-xl font-medium text-accent">
                {job.company}
              </div>
              <div className="flex flex-wrap gap-6 pt-4">
                <div className="flex items-center gap-2 text-muted-foreground"><MapPin className="w-4 h-4" /> {job.location}</div>
                <div className="flex items-center gap-2 text-muted-foreground"><Briefcase className="w-4 h-4" /> {job.experienceRequired}+ years exp</div>
                <div className="flex items-center gap-2 text-muted-foreground"><DollarSign className="w-4 h-4" /> {job.salaryRange}</div>
              </div>
            </div>
            <Button size="lg" onClick={handleApply} disabled={isApplying} className="btn-glow bg-primary text-background font-bold h-14 px-10 rounded-xl">
              {isApplying ? <Loader2 className="animate-spin mr-2" /> : <Send className="mr-2" />}
              Apply for this Role
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <section className="space-y-4">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <Zap className="w-5 h-5 text-primary" /> Role Description
                </h3>
                <div className="prose prose-invert max-w-none text-muted-foreground leading-relaxed whitespace-pre-wrap">
                  {job.description}
                </div>
              </section>

              <section className="space-y-4">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-accent" /> Required Skills
                </h3>
                <div className="flex flex-wrap gap-2">
                  {job.requiredSkills?.map((skill: string) => (
                    <Badge key={skill} variant="outline" className="border-white/10 py-1.5 px-4 text-sm">{skill}</Badge>
                  ))}
                </div>
              </section>
            </div>

            <div className="lg:col-span-1">
              <Card className="glass border-primary/20 bg-primary/5 sticky top-24">
                <CardHeader>
                  <CardTitle className="text-sm font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                    <Code className="w-4 h-4" /> AI Preview
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-xs text-muted-foreground">This company uses HireSense AI. You will be asked {job.selectedQuestionIds?.length || 0} technical questions if your resume is shortlisted.</p>
                  <div className="pt-4 border-t border-white/10">
                    <h5 className="text-[10px] font-bold uppercase mb-2">Hiring Process</h5>
                    <ol className="space-y-3">
                      <li className="flex items-start gap-2 text-xs">
                        <span className="w-4 h-4 rounded-full bg-primary text-background flex items-center justify-center font-bold">1</span>
                        <span>AI Resume Screening</span>
                      </li>
                      <li className="flex items-start gap-2 text-xs">
                        <span className="w-4 h-4 rounded-full bg-primary text-background flex items-center justify-center font-bold">2</span>
                        <span>Coding Lab Submission</span>
                      </li>
                      <li className="flex items-start gap-2 text-xs">
                        <span className="w-4 h-4 rounded-full bg-primary text-background flex items-center justify-center font-bold">3</span>
                        <span>Live AI Interview</span>
                      </li>
                    </ol>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
