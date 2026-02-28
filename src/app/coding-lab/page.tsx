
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
  AlertCircle, 
  Clock, 
  Brain,
  Code2
} from 'lucide-react';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { codeAnalysisAndFeedback, CodeAnalysisAndFeedbackOutput } from '@/ai/flows/code-analysis-and-feedback-flow';
import { useToast } from '@/hooks/use-toast';

function CodingLabContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const jobId = searchParams.get('jobId');
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  
  const [code, setCode] = useState<string>(`// Write your solution here\nfunction solve() {\n  \n}`);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [feedback, setFeedback] = useState<CodeAnalysisAndFeedbackOutput | null>(null);

  const jobDocRef = useMemoFirebase(() => {
    if (!jobId || !db || !user) return null;
    return doc(db, 'jobs', jobId);
  }, [jobId, db, user]);

  const { data: jobData, isLoading: isJobLoading } = useDoc(jobDocRef);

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
      const result = await codeAnalysisAndFeedback({ 
        code, 
        taskDescription: jobData?.codingQuestion 
      });
      setFeedback(result);
      toast({ title: "Analysis Complete", description: "HireSense AI has reviewed your solution against the requirements." });
    } catch (error) {
      console.error(error);
      toast({ variant: "destructive", title: "Analysis Failed", description: "The AI engine encountered an error." });
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (isUserLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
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
                  {jobData ? `Task: ${jobData.codingQuestionTitle || 'Job Assignment'}` : 'Technical Assessment'}
                </h1>
                <p className="text-sm text-muted-foreground">
                  {jobData ? `For ${jobData.title}` : 'Complete the task for AI evaluation.'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button 
                variant="outline" 
                className="border-white/10 gap-2"
                onClick={() => setCode('')}
              >
                Clear
              </Button>
              <Button 
                onClick={handleAnalyzeCode}
                disabled={isAnalyzing}
                className="btn-glow bg-gradient-to-r from-primary to-accent text-background font-bold gap-2"
              >
                {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                Submit & Analyze
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Task Description Side */}
            <div className="lg:col-span-1 space-y-4">
              <Card className="glass border-primary/20 bg-primary/5 h-full overflow-y-auto max-h-[calc(100vh-280px)]">
                <CardHeader className="pb-2 border-b border-primary/10">
                  <div className="flex items-center gap-2 text-primary">
                    <Brain className="w-5 h-5" />
                    <CardTitle className="text-sm font-bold uppercase tracking-wider">Requirements</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="pt-4 space-y-4">
                  {isJobLoading ? (
                    <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
                  ) : jobData?.codingQuestion ? (
                    <div className="prose prose-invert prose-sm">
                      <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">
                        {jobData.codingQuestion}
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">No specific task instructions found for this job.</p>
                  )}
                  
                  <div className="pt-6 border-t border-primary/10">
                    <h5 className="text-[10px] font-bold text-primary uppercase mb-2">Evaluation Criteria</h5>
                    <ul className="space-y-2">
                      <li className="flex items-center gap-2 text-xs text-muted-foreground">
                        <CheckCircle2 className="w-3 h-3 text-primary" /> Algorithmic Correctness
                      </li>
                      <li className="flex items-center gap-2 text-xs text-muted-foreground">
                        <CheckCircle2 className="w-3 h-3 text-primary" /> Time/Space Complexity
                      </li>
                      <li className="flex items-center gap-2 text-xs text-muted-foreground">
                        <CheckCircle2 className="w-3 h-3 text-primary" /> Readability & Documentation
                      </li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Editor & Results Side */}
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
                    Javascript (Node.js)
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

              {/* Feedback Area */}
              {isAnalyzing && (
                <div className="flex flex-col items-center justify-center py-12 space-y-4">
                  <Loader2 className="w-8 h-8 text-primary animate-spin" />
                  <p className="text-xs text-primary animate-pulse font-bold uppercase tracking-widest">AI Interviewer is reviewing your code...</p>
                </div>
              )}

              {feedback && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <Card className="glass border-white/5 bg-primary/5">
                    <CardHeader className="pb-4">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-primary">Readability</h4>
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
                        <h5 className="text-[10px] font-bold text-green-400 mb-1">Key Strengths</h5>
                        <p className="text-xs text-muted-foreground leading-relaxed">{feedback.strengths}</p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="glass border-white/5 bg-destructive/5">
                    <CardHeader className="pb-4">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-accent">Requirement Match</h4>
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
                          <p className="text-[9px] text-muted-foreground uppercase font-bold">Task Completion</p>
                          <p className="text-xs font-bold">{feedback.correctnessScore >= 80 ? 'High' : 'Needs Work'}</p>
                        </div>
                      </div>
                      <div className="pt-2 border-t border-white/5">
                        <h5 className="text-[10px] font-bold text-destructive mb-1">Feedback & Improvements</h5>
                        <p className="text-xs text-muted-foreground leading-relaxed">{feedback.weaknesses}</p>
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
