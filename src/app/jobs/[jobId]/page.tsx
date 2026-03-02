
"use client"

import { useParams, useRouter } from 'next/navigation';
import { Navbar } from '@/components/shared/navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, ArrowLeft, MapPin, Briefcase, DollarSign, CheckCircle2, Code, Zap, Send, Check, Upload, FileText } from 'lucide-react';
import { useUser, useFirestore, useDoc, useMemoFirebase, useCollection } from '@/firebase';
import { doc, collection, query, where, setDoc } from 'firebase/firestore';
import { useState, useRef } from 'react';
import { useToast } from '@/hooks/use-toast';
import { parseResume } from '@/ai/flows/automated-resume-parsing';

export default function JobDetailPage() {
  const { jobId } = useParams() as { jobId: string };
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isApplying, setIsApplying] = useState(false);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [isParsing, setIsParsing] = useState(false);

  const jobRef = useMemoFirebase(() => {
    if (!db || !jobId) return null;
    return doc(db, 'jobs', jobId);
  }, [db, jobId]);

  const existingAppQuery = useMemoFirebase(() => {
    if (!db || !user || !jobId) return null;
    return query(
      collection(db, 'interviews'),
      where('candidateId', '==', user.uid),
      where('jobId', '==', jobId)
    );
  }, [db, user, jobId]);

  const { data: job, isLoading: isJobLoading } = useDoc(jobRef);
  const { data: applications, isLoading: isCheckingApp } = useCollection(existingAppQuery);

  const hasApplied = applications && applications.length > 0;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setResumeFile(file);
  };

  const handleApply = async () => {
    if (!user || !job || !db) {
      router.push('/login');
      return;
    }

    if (!resumeFile) {
      toast({ variant: "destructive", title: "Resume Required", description: "Please upload your resume to apply." });
      return;
    }

    setIsApplying(true);
    setIsParsing(true);

    try {
      // 1. Read file and parse with AI
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve) => {
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.readAsDataURL(resumeFile);
      });

      const base64 = await base64Promise;
      const parsedData = await parseResume({ resumeDataUri: base64 });

      // 2. Create Application
      const appRef = doc(collection(db, 'interviews'));
      await setDoc(appRef, {
        id: appRef.id,
        candidateId: user.uid,
        hrId: job.hrId,
        jobId: job.id,
        company: job.company,
        title: job.title,
        status: 'PENDING_REVIEW', // Initial status after upload
        resumeData: base64,
        parsedSkills: parsedData.skills || [],
        createdAt: new Date().toISOString(),
        date: null,
      });

      toast({ 
        title: "Application Sent!", 
        description: "Your resume is now being reviewed by the HR team. We'll notify you once approved." 
      });
    } catch (error) {
      toast({ 
        variant: "destructive", 
        title: "Application Failed", 
        description: "Could not submit your application at this time." 
      });
    } finally {
      setIsApplying(false);
      setIsParsing(false);
    }
  };

  if (isJobLoading || isUserLoading || isCheckingApp) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="animate-spin text-primary w-10 h-10" />
      </div>
    );
  }

  if (!job) return <div className="min-h-screen flex items-center justify-center text-muted-foreground bg-background">Job not found.</div>;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 pt-24 pb-12">
        <div className="max-w-4xl mx-auto space-y-8">
          <Button variant="ghost" onClick={() => router.back()} className="gap-2 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-4 h-4" /> Back to Explore
          </Button>

          <div className="flex flex-col md:flex-row justify-between items-start gap-6">
            <div className="space-y-2 flex-1">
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
            
            <div className="w-full md:w-auto min-w-[300px]">
              {hasApplied ? (
                <div className="space-y-3">
                  <Button disabled className="w-full bg-green-500/20 text-green-400 border border-green-500/30 font-bold h-14 px-10 rounded-xl cursor-not-allowed">
                    <Check className="mr-2 w-4 h-4" />
                    Status: {applications[0].status?.replace('_', ' ')}
                  </Button>
                  <Button variant="outline" className="w-full border-white/10" onClick={() => router.push('/dashboard/candidate')}>
                    Return to Dashboard
                  </Button>
                </div>
              ) : (
                <Card className="glass border-white/10 bg-card/50 overflow-hidden">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-sm font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                      <Upload className="w-4 h-4" /> Apply Now
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      className="border-2 border-dashed border-white/10 rounded-xl p-6 flex flex-col items-center justify-center gap-3 cursor-pointer hover:bg-white/5 transition-all group"
                    >
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleFileChange} 
                        className="hidden" 
                        accept=".pdf,.doc,.docx" 
                      />
                      {resumeFile ? (
                        <>
                          <FileText className="w-8 h-8 text-primary" />
                          <p className="text-xs font-medium truncate max-w-full">{resumeFile.name}</p>
                        </>
                      ) : (
                        <>
                          <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                            <Upload className="w-5 h-5 text-muted-foreground" />
                          </div>
                          <div className="text-center">
                            <p className="text-xs font-bold">Upload Resume</p>
                            <p className="text-[10px] text-muted-foreground">PDF, DOC, DOCX up to 5MB</p>
                          </div>
                        </>
                      )}
                    </div>
                    <Button 
                      size="lg" 
                      onClick={handleApply} 
                      disabled={isApplying || isParsing || !resumeFile}
                      className="w-full btn-glow bg-primary text-background font-bold h-12 rounded-xl"
                    >
                      {isParsing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Send className="mr-2 w-4 h-4" />}
                      Submit Application
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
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
                    <Code className="w-4 h-4" /> Hiring Workflow
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-xs text-muted-foreground">Follow these steps to complete your application.</p>
                  <div className="pt-4 border-t border-white/10">
                    <h5 className="text-[10px] font-bold uppercase mb-2">Hiring Stages</h5>
                    <ol className="space-y-3">
                      <li className="flex items-start gap-2 text-xs">
                        <span className={`w-4 h-4 rounded-full flex items-center justify-center font-bold ${hasApplied ? 'bg-green-500 text-background' : 'bg-primary text-background'}`}>
                          {hasApplied ? <Check className="w-3 h-3" /> : '1'}
                        </span>
                        <div className="flex flex-col">
                          <span className={hasApplied ? 'text-green-400 font-bold' : 'font-bold'}>Resume Submission</span>
                          <span className="text-[10px] opacity-60">Upload your PDF resume</span>
                        </div>
                      </li>
                      <li className="flex items-start gap-2 text-xs">
                        <span className={`w-4 h-4 rounded-full flex items-center justify-center font-bold ${(applications?.[0]?.status === 'PENDING_SCHEDULE' || applications?.[0]?.status === 'SCHEDULED') ? 'bg-green-500 text-background' : 'bg-white/10'}`}>
                          {(applications?.[0]?.status === 'PENDING_SCHEDULE' || applications?.[0]?.status === 'SCHEDULED') ? <Check className="w-3 h-3" /> : '2'}
                        </span>
                        <div className="flex flex-col">
                          <span className={(applications?.[0]?.status === 'PENDING_SCHEDULE' || applications?.[0]?.status === 'SCHEDULED') ? 'text-green-400 font-bold' : 'text-muted-foreground'}>HR Review & Approval</span>
                          <span className="text-[10px] opacity-60">Manual resume screening</span>
                        </div>
                      </li>
                      <li className="flex items-start gap-2 text-xs">
                        <span className={`w-4 h-4 rounded-full flex items-center justify-center font-bold ${applications?.[0]?.status === 'SCHEDULED' ? 'bg-green-500 text-background' : 'bg-white/10'}`}>
                          {applications?.[0]?.status === 'SCHEDULED' ? <Check className="w-3 h-3" /> : '3'}
                        </span>
                        <div className="flex flex-col">
                          <span className={applications?.[0]?.status === 'SCHEDULED' ? 'text-green-400 font-bold' : 'text-muted-foreground'}>Technical Round</span>
                          <span className="text-[10px] opacity-60">HackerRank-style coding round</span>
                        </div>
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
