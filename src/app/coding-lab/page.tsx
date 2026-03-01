
"use client"

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Navbar } from '@/components/shared/navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  ArrowLeft,
  Loader2, 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  Brain,
  Send,
  Lock
} from 'lucide-react';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { codeAnalysisAndFeedback, CodeAnalysisAndFeedbackOutput } from '@/ai/flows/code-analysis-and-feedback-flow';
import { useToast } from '@/hooks/use-toast';

function CodingLabContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const jobId = searchParams.get('jobId');
  const appId = searchParams.get('appId');
  
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  
  const [code, setCode] = useState<string>(`// Write your solution here\nfunction solve() {\n  \n}`);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<CodeAnalysisAndFeedbackOutput | null>(null);

  const jobDocRef = useMemoFirebase(() => {
    if (!jobId || !db || !user) return null;
    return doc(db, 'jobs', jobId);
  }, [jobId, db, user]);

  const appDocRef = useMemoFirebase(() => {
    if (!appId || !db || !user) return null;
    return doc(db, 'interviews', appId);
  }, [appId, db, user]);

  const { data: jobData, isLoading: isJobLoading } = useDoc(jobDocRef);
  const { data: appData, isLoading: isAppLoading } = useDoc(appDocRef);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  const handleAnalyzeCode = async () => {
    if (!code.trim()) {
      toast({ variant: "destructive", title: "Empty Code", description: "Please write some code before analysis." });
      return;
    }

    setIsAnalyzing(true);
    setFeedback(null);
    
    try {
      let taskDescription = "General algorithmic evaluation.";
      if (jobData?.aiQuestions?.coding && jobData.aiQuestions.coding.length > 0) {
        taskDescription = jobData.aiQuestions.coding[0].text;
      }

      const result = await codeAnalysisAndFeedback({ 
        code, 
        taskDescription 
      });
      setFeedback(result);
      toast({ title: "Analysis Complete", description: "HireSense AI has reviewed your solution. You can now submit your assessment." });
    } catch (error) {
      toast({ variant: "destructive", title: "Analysis Failed", description: "The AI engine encountered an error." });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmitAssessment = async () => {
    if (!user || !appData || !feedback || !appId || !db) return;

    setIsSubmitting(true);
    try {
      await updateDoc(doc(db, 'interviews', appId), {
        status: 'COMPLETED',
        updatedAt: new Date().toISOString(),
        scores: {
          technical: 0,
          coding: feedback.correctnessScore,
          communication: 0,
          confidence: feedback.readabilityScore * 10,
          aptitude: 0
        },
        codeSubmission: code,
        aiFeedback: feedback
      });

      toast({ title: 'Assessment Submitted!', description: `Your test for ${appData.title} is now complete and under review.` });
      router.push('/dashboard/candidate');
    } catch (e) {
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to submit assessment.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isUserLoading || isJobLoading || isAppLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    );
  }

  // Permission check: Must have an app and it must be SCHEDULED
  if (!appData || appData.status !== 'SCHEDULED') {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center space-y-6">
        <div className="p-6 rounded-full bg-destructive/10">
          <Lock className="w-16 h-16 text-destructive" />
        </div>
        <div className="max-w-md space-y-2">
          <h1 className="text-2xl font-headline font-bold">Access Restricted</h1>
          <p className="text-muted-foreground">
            You must have an allotted time slot to access this assessment. 
            Please check your application status in the dashboard.
          </p>
        </div>
        <Button onClick={() => router.push('/dashboard/candidate')} variant="outline">Back to Dashboard</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 pt-24 pb-12">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => router.back()}
                className="rounded-full hover:bg-white/5"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-2xl font-headline font-bold">
                  {jobData ? `Assessment: ${jobData.title}` : 'Technical Lab'}
                </h1>
                <p className="text-sm text-muted-foreground">
                  Task for {appData.company || 'Tech Company'} • Status: {appData.status}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button 
                onClick={handleAnalyzeCode}
                disabled={isAnalyzing || isSubmitting}
                className="btn-glow bg-primary/20 text-primary border border-primary/30 font-bold gap-2"
              >
                {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                Run AI Review
              </Button>
              {feedback && (
                <Button 
                  onClick={handleSubmitAssessment}
                  disabled={isSubmitting}
                  className="btn-glow bg-gradient-to-r from-primary to-accent text-background font-bold gap-2 px-8"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  Submit Final Assessment
                </Button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 space-y-4">
              <Card className="glass border-primary/20 bg-primary/5 h-full overflow-y-auto max-h-[calc(100vh-280px)]">
                <CardHeader className="pb-2 border-b border-primary/10">
                  <div className="flex items-center gap-2 text-primary">
                    <Brain className="w-5 h-5" />
                    <CardTitle className="text-sm font-bold uppercase tracking-wider">HackerRank Task</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="pt-4 space-y-4">
                  {isJobLoading ? (
                    <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
                  ) : jobData?.aiQuestions?.coding?.[0] ? (
                    <div className="prose prose-invert prose-sm">
                      <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">
                        {jobData.aiQuestions.coding[0].text}
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">Analyze the code for general algorithmic efficiency and best practices.</p>
                  )}
                  
                  <div className="pt-6 border-t border-primary/10">
                    <h5 className="text-[10px] font-bold text-primary uppercase mb-2">Technical Constraints</h5>
                    <ul className="space-y-2">
                      <li className="flex items-center gap-2 text-xs text-muted-foreground">
                        <CheckCircle2 className="w-3 h-3 text-primary" /> Algorithmic Correctness
                      </li>
                      <li className="flex items-center gap-2 text-xs text-muted-foreground">
                        <CheckCircle2 className="w-3 h-3 text-primary" /> O(N) Complexity Preferred
                      </li>
                      <li className="flex items-center gap-2 text-xs text-muted-foreground">
                        <CheckCircle2 className="w-3 h-3 text-primary" /> Edge Case Handling
                      </li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-2 space-y-6">
              <Card className="glass border-white/5 flex flex-col overflow-hidden shadow-2xl h-[450px]">
                <div className="p-3 border-b border-white/5 bg-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-red-500/50" />
                      <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50" />
                      <div className="w-2.5 h-2.5 rounded-full bg-green-500/50" />
                    </div>
                    <span className="text-[10px] font-mono text-muted-foreground ml-4">solution.js</span>
                  </div>
                  <Badge variant="outline" className="text-[9px] uppercase tracking-widest border-white/10 opacity-50">
                    Javascript
                  </Badge>
                </div>
                <div className="flex-1 relative">
                  <Textarea 
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    spellCheck={false}
                    className="w-full h-full bg-transparent border-none resize-none p-6 font-mono text-sm leading-relaxed focus-visible:ring-0"
                    placeholder="// Paste your code here..."
                  />
                </div>
              </Card>

              {feedback && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <Card className="glass border-white/5 bg-primary/5">
                    <CardHeader className="pb-4">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-primary">Readability Score</h4>
                        <span className="text-xs font-bold">{feedback.readabilityScore}/10</span>
                      </div>
                      <Progress value={feedback.readabilityScore * 10} className="h-1.5" />
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded bg-accent/20 text-accent">
                          <Clock className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-[9px] text-muted-foreground uppercase font-bold">Complexity</p>
                          <p className="text-xs font-mono font-bold">{feedback.timeComplexity}</p>
                        </div>
                      </div>
                      <div className="pt-2 border-t border-white/5">
                        <h5 className="text-[10px] font-bold text-green-400 mb-1">Strengths</h5>
                        <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">{feedback.strengths}</p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="glass border-white/5 bg-destructive/5">
                    <CardHeader className="pb-4">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-accent">Correctness</h4>
                        <span className="text-xs font-bold">{feedback.correctnessScore}%</span>
                      </div>
                      <Progress value={feedback.correctnessScore} className="h-1.5 bg-white/5" />
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded bg-primary/20 text-primary">
                          <CheckCircle2 className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-[9px] text-muted-foreground uppercase font-bold">Task Match</p>
                          <p className="text-xs font-bold">{feedback.correctnessScore >= 80 ? 'High' : 'Needs Work'}</p>
                        </div>
                      </div>
                      <div className="pt-2 border-t border-white/5">
                        <h5 className="text-[10px] font-bold text-destructive mb-1">Areas for Improvement</h5>
                        <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">{feedback.weaknesses}</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function CodingLabPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    }>
      <CodingLabContent />
    </Suspense>
  );
}
