
"use client"

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Navbar } from '@/components/shared/navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { 
  ArrowLeft,
  Loader2, 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  Brain,
  Code,
  Terminal,
  RotateCcw,
  Send
} from 'lucide-react';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { codeAnalysisAndFeedback, CodeAnalysisAndFeedbackOutput } from '@/ai/flows/code-analysis-and-feedback-flow';
import { generatePracticeChallenge, PracticeChallengeOutput } from '@/ai/flows/generate-practice-challenge';
import { useToast } from '@/hooks/use-toast';

function CodingLabContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  // URL Params for formal recruitment tests
  const jobId = searchParams.get('jobId');
  const appId = searchParams.get('appId');
  const isTestMode = !!(jobId && appId);

  const [step, setStep] = useState<'setup' | 'coding'>('setup');
  const [setup, setSetup] = useState({
    language: 'JavaScript',
    difficulty: 'Medium' as 'Easy' | 'Medium' | 'Hard',
    topic: 'Algorithms'
  });

  const [currentTask, setCurrentTask] = useState<PracticeChallengeOutput | null>(null);
  const [code, setCode] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<CodeAnalysisAndFeedbackOutput | null>(null);

  // Fetch Job and Interview data if in Test Mode
  const jobDocRef = useMemoFirebase(() => (isTestMode && firestore) ? doc(firestore, 'jobs', jobId!) : null, [firestore, jobId, isTestMode]);
  const appDocRef = useMemoFirebase(() => (isTestMode && firestore) ? doc(firestore, 'interviews', appId!) : null, [firestore, appId, isTestMode]);
  
  const { data: jobData, isLoading: isJobLoading } = useDoc(jobDocRef);
  const { data: appData, isLoading: isAppLoading } = useDoc(appDocRef);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  // If in test mode, skip setup and load the specific recruitment question
  useEffect(() => {
    if (isTestMode && jobData && appData) {
      if (appData.status !== 'SCHEDULED') {
        toast({ variant: "destructive", title: "Access Denied", description: "You cannot access this test yet." });
        router.push('/dashboard/candidate');
        return;
      }

      // Extract the coding question selected by HR
      const codingQuestions = jobData.aiQuestions?.coding || [];
      const selectedIds = jobData.selectedQuestionIds || [];
      const targetQuestion = codingQuestions.find((q: any) => selectedIds.includes(q.id));

      if (targetQuestion) {
        setCurrentTask({
          title: targetQuestion.text.slice(0, 40) + '...',
          problemStatement: targetQuestion.text,
          starterCode: "// Enter your solution here..."
        });
        setCode("// Enter your solution here...");
        setStep('coding');
      } else {
        toast({ variant: "destructive", title: "Config Error", description: "No coding challenge found for this role." });
      }
    }
  }, [isTestMode, jobData, appData, router, toast]);

  const handleGenerateChallenge = async () => {
    setIsGenerating(true);
    setFeedback(null);
    try {
      const challenge = await generatePracticeChallenge(setup);
      setCurrentTask(challenge);
      setCode(challenge.starterCode);
      setStep('coding');
      toast({ title: "Challenge Generated", description: `Try solving this ${setup.difficulty} level ${setup.topic} problem.` });
    } catch (error) {
      toast({ variant: "destructive", title: "Generation Failed", description: "The AI engine encountered an error." });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmitTest = async () => {
    if (!code.trim() || code === "// Enter your solution here...") {
      toast({ variant: "destructive", title: "Empty Submission", description: "Please write some code before submitting." });
      return;
    }

    setIsSubmitting(true);
    
    try {
      // 1. Analyze the code
      const result = await codeAnalysisAndFeedback({ 
        code, 
        taskDescription: currentTask?.problemStatement || "General code review."
      });
      
      setFeedback(result);

      if (isTestMode && appDocRef) {
        // 2. Update the interview document with detailed scores
        await updateDoc(appDocRef, {
          status: 'COMPLETED',
          codingResult: result,
          scores: {
            technical: result.readabilityScore * 10,
            coding: result.correctnessScore,
            aptitude: 75, // Default for now, could be updated by Soft Skills Lab
            communication: 80 // Default for now
          },
          updatedAt: new Date().toISOString()
        });
        
        toast({ title: "Test Submitted", description: "Your final code and AI analysis have been sent to HR." });
        router.push('/dashboard/candidate');
      } else {
        toast({ title: "Analysis Complete", description: "HireSense AI has reviewed your practice code." });
      }
    } catch (error) {
      toast({ variant: "destructive", title: "Submission Failed", description: "The AI evaluation engine encountered an error." });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isUserLoading || (isTestMode && (isJobLoading || isAppLoading)) || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
          <p className="text-sm text-muted-foreground animate-pulse">Syncing Test Environment...</p>
        </div>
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
                onClick={() => step === 'coding' && !isTestMode ? setStep('setup') : router.back()}
                className="rounded-full hover:bg-white/5"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-2xl font-headline font-bold">
                  {isTestMode ? `Recruitment Test: ${jobData?.title}` : 'Coding Lab: Practice Hub'}
                </h1>
                <p className="text-sm text-muted-foreground uppercase tracking-widest font-bold">
                  {isTestMode ? `Phase: Technical Assessment • ${jobData?.company}` : (step === 'setup' ? 'Configure Your Session' : `Level: ${setup.difficulty} • ${setup.language}`)}
                </p>
              </div>
            </div>
            {step === 'coding' && (
              <div className="flex items-center gap-3">
                {!isTestMode && (
                  <Button 
                    variant="outline" 
                    onClick={() => setStep('setup')}
                    className="border-white/10 text-muted-foreground hover:text-foreground"
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    New Session
                  </Button>
                )}
                <Button 
                  onClick={handleSubmitTest}
                  disabled={isSubmitting}
                  className="btn-glow bg-primary text-background font-bold gap-2 px-6"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  {isTestMode ? 'Submit Final Answer' : 'Review My Code'}
                </Button>
              </div>
            )}
          </div>

          {step === 'setup' && !isTestMode ? (
            <div className="max-w-2xl mx-auto py-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <Card className="glass border-primary/20 bg-primary/5">
                <CardHeader className="text-center pb-8 border-b border-white/5">
                  <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center mx-auto mb-4">
                    <Terminal className="w-8 h-8 text-primary" />
                  </div>
                  <CardTitle className="text-2xl font-bold">Configure Practice Lab</CardTitle>
                  <p className="text-sm text-muted-foreground">Select your preferences and HireSense AI will generate a tailored challenge.</p>
                </CardHeader>
                <CardContent className="pt-8 space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label className="text-xs uppercase font-bold tracking-widest opacity-70">Programming Language</Label>
                      <Select value={setup.language} onValueChange={(v) => setSetup({...setup, language: v})}>
                        <SelectTrigger className="bg-card/50 border-white/10 h-12">
                          <SelectValue placeholder="Language" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="JavaScript">JavaScript</SelectItem>
                          <SelectItem value="Python">Python</SelectItem>
                          <SelectItem value="Java">Java</SelectItem>
                          <SelectItem value="C++">C++</SelectItem>
                          <SelectItem value="TypeScript">TypeScript</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs uppercase font-bold tracking-widest opacity-70">Difficulty Level</Label>
                      <Select value={setup.difficulty} onValueChange={(v: any) => setSetup({...setup, difficulty: v})}>
                        <SelectTrigger className="bg-card/50 border-white/10 h-12">
                          <SelectValue placeholder="Difficulty" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Easy">Beginner (Easy)</SelectItem>
                          <SelectItem value="Medium">Intermediate (Medium)</SelectItem>
                          <SelectItem value="Hard">Advanced (Hard)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs uppercase font-bold tracking-widest opacity-70">Focus Topic</Label>
                    <Select value={setup.topic} onValueChange={(v) => setSetup({...setup, topic: v})}>
                      <SelectTrigger className="bg-card/50 border-white/10 h-12">
                        <SelectValue placeholder="Topic" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Algorithms">General Algorithms</SelectItem>
                        <SelectItem value="Data Structures">Data Structures</SelectItem>
                        <SelectItem value="Strings">String Manipulation</SelectItem>
                        <SelectItem value="Dynamic Programming">Dynamic Programming</SelectItem>
                        <SelectItem value="Recursion">Recursion & Logic</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button 
                    onClick={handleGenerateChallenge}
                    disabled={isGenerating}
                    className="w-full btn-glow bg-gradient-to-r from-primary to-accent text-background font-bold h-14 rounded-xl text-lg mt-4"
                  >
                    {isGenerating ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Sparkles className="w-5 h-5 mr-2" />}
                    Generate My Challenge
                  </Button>
                </CardContent>
              </Card>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-500">
              <div className="lg:col-span-1 space-y-4">
                <Card className="glass border-primary/20 bg-primary/5 h-full overflow-y-auto max-h-[calc(100vh-280px)] shadow-2xl">
                  <CardHeader className="pb-2 border-b border-primary/10">
                    <div className="flex items-center gap-2 text-primary">
                      <Brain className="w-5 h-5" />
                      <CardTitle className="text-sm font-bold uppercase tracking-wider">
                        {isTestMode ? 'Recruitment Task' : 'Practice Challenge'}
                      </CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-4 space-y-4">
                    {currentTask ? (
                      <div className="prose prose-invert prose-sm">
                        <h4 className="text-lg font-bold mb-2">{currentTask.title}</h4>
                        <div className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">
                          {currentTask.problemStatement}
                        </div>
                      </div>
                    ) : (
                      <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
                    )}
                  </CardContent>
                </Card>
              </div>

              <div className="lg:col-span-2 space-y-6">
                <Card className="glass border-white/5 flex flex-col overflow-hidden shadow-2xl h-[500px]">
                  <div className="p-3 border-b border-white/5 bg-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-red-500/50" />
                        <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50" />
                        <div className="w-2.5 h-2.5 rounded-full bg-green-500/50" />
                      </div>
                      <span className="text-[10px] font-mono text-muted-foreground ml-4">solution.{setup.language.toLowerCase() === 'javascript' ? 'js' : setup.language.toLowerCase() === 'python' ? 'py' : 'txt'}</span>
                    </div>
                    <Badge variant="outline" className="text-[9px] uppercase tracking-widest border-white/10 opacity-50">
                      {setup.language}
                    </Badge>
                  </div>
                  <div className="flex-1 relative">
                    <Textarea 
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      spellCheck={false}
                      className="w-full h-full bg-transparent border-none resize-none p-6 font-mono text-sm leading-relaxed focus-visible:ring-0"
                      placeholder="// Write your solution here..."
                    />
                  </div>
                </Card>

                {feedback && !isTestMode && (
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
          )}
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
