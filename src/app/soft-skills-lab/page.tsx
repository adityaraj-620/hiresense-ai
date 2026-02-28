"use client"

import { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/shared/navbar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { 
  ArrowLeft, 
  Loader2, 
  Brain, 
  MessageSquare, 
  Sparkles, 
  CheckCircle2, 
  Trophy,
  Zap
} from 'lucide-react';
import { useUser } from '@/firebase';
import { generateSoftSkillsTest, evaluateSoftSkillsTest } from '@/ai/flows/soft-skills-assessment';
import { useToast } from '@/hooks/use-toast';

function SoftSkillsLabContent() {
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();
  
  const [step, setStep] = useState<'selection' | 'testing' | 'results'>('selection');
  const [testType, setTestType] = useState<'aptitude' | 'communication' | null>(null);
  const [testData, setTestData] = useState<any>(null);
  const [answers, setAnswers] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [results, setResults] = useState<any>(null);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  const startTest = async (type: 'aptitude' | 'communication') => {
    setTestType(type);
    setIsGenerating(true);
    try {
      const data = await generateSoftSkillsTest({ type });
      setTestData(data);
      setAnswers(new Array(data.questions.length).fill(''));
      setStep('testing');
    } catch (error) {
      toast({ variant: 'destructive', title: 'Generation Failed', description: 'Could not load test questions.' });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAnswerChange = (index: number, value: string) => {
    const newAnswers = [...answers];
    newAnswers[index] = value;
    setAnswers(newAnswers);
  };

  const submitTest = async () => {
    if (answers.some(a => !a)) {
      toast({ variant: 'destructive', title: 'Incomplete', description: 'Please answer all questions.' });
      return;
    }

    setIsEvaluating(true);
    try {
      const evaluation = await evaluateSoftSkillsTest({
        type: testType!,
        questions: testData.questions.map((q: any) => q.question),
        answers: answers
      });
      setResults(evaluation);
      setStep('results');
      toast({ title: 'Test Completed', description: 'Your performance has been evaluated by AI.' });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Evaluation Failed', description: 'Could not process your answers.' });
    } finally {
      setIsEvaluating(false);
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
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-headline font-bold">Soft Skills Lab</h1>
              <p className="text-muted-foreground">Train your aptitude and communication with HireSense AI</p>
            </div>
          </div>

          {step === 'selection' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <Card 
                className="glass border-primary/20 hover:border-primary transition-all cursor-pointer group bg-primary/5"
                onClick={() => startTest('aptitude')}
              >
                <CardHeader className="text-center p-8">
                  <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                    {isGenerating && testType === 'aptitude' ? <Loader2 className="w-8 h-8 animate-spin" /> : <Brain className="w-8 h-8 text-primary" />}
                  </div>
                  <CardTitle className="text-2xl font-bold">Aptitude Training</CardTitle>
                  <CardDescription className="pt-2">Test your logic, pattern recognition, and quantitative reasoning.</CardDescription>
                </CardHeader>
              </Card>

              <Card 
                className="glass border-accent/20 hover:border-accent transition-all cursor-pointer group bg-accent/5"
                onClick={() => startTest('communication')}
              >
                <CardHeader className="text-center p-8">
                  <div className="w-16 h-16 rounded-2xl bg-accent/20 flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                    {isGenerating && testType === 'communication' ? <Loader2 className="w-8 h-8 animate-spin" /> : <MessageSquare className="w-8 h-8 text-accent" />}
                  </div>
                  <CardTitle className="text-2xl font-bold">Communication Mastery</CardTitle>
                  <CardDescription className="pt-2">Improve professional messaging, conflict resolution, and soft skills.</CardDescription>
                </CardHeader>
              </Card>
            </div>
          )}

          {step === 'testing' && testData && (
            <div className="space-y-8 animate-in fade-in duration-500">
              <Card className="glass border-white/10">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-xl font-bold">{testData.title}</CardTitle>
                    <span className="text-xs font-bold uppercase tracking-widest text-primary">{testType} test</span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-12">
                  {testData.questions.map((q: any, idx: number) => (
                    <div key={q.id} className="space-y-4">
                      <div className="flex gap-4">
                        <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-sm font-bold">
                          {idx + 1}
                        </span>
                        <p className="text-lg font-medium pt-0.5">{q.question}</p>
                      </div>
                      
                      {q.options ? (
                        <RadioGroup 
                          onValueChange={(val) => handleAnswerChange(idx, val)}
                          className="grid grid-cols-1 gap-3 ml-12"
                        >
                          {q.options.map((option: string) => (
                            <div key={option} className="flex items-center space-x-2">
                              <RadioGroupItem value={option} id={`q${idx}-${option}`} />
                              <Label htmlFor={`q${idx}-${option}`} className="text-sm cursor-pointer">{option}</Label>
                            </div>
                          ))}
                        </RadioGroup>
                      ) : (
                        <div className="ml-12">
                          <Textarea 
                            placeholder="Write your answer here..."
                            className="bg-white/5 border-white/10 min-h-[100px]"
                            onChange={(e) => handleAnswerChange(idx, e.target.value)}
                          />
                        </div>
                      )}
                    </div>
                  ))}

                  <div className="pt-8 border-t border-white/5">
                    <Button 
                      className="w-full btn-glow bg-gradient-to-r from-primary to-accent text-background font-bold h-12"
                      onClick={submitTest}
                      disabled={isEvaluating}
                    >
                      {isEvaluating ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Sparkles className="w-5 h-5 mr-2" />}
                      Finish & Get AI Evaluation
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {step === 'results' && results && (
            <div className="space-y-6 animate-in zoom-in-95 duration-500">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-1 glass border-primary/20 bg-primary/5 flex flex-col items-center justify-center p-8 text-center">
                  <div className="w-24 h-24 rounded-full border-4 border-primary/20 flex items-center justify-center mb-4">
                    <span className="text-4xl font-bold text-primary">{results.score}%</span>
                  </div>
                  <h3 className="text-xl font-bold mb-2">Platform Score</h3>
                  <p className="text-sm text-muted-foreground">{testType === 'aptitude' ? 'Cognitive Ability' : 'Soft Skill'} Rating</p>
                </Card>

                <Card className="lg:col-span-2 glass border-white/10 p-8">
                  <div className="flex items-center gap-2 mb-4 text-accent">
                    <Trophy className="w-5 h-5" />
                    <h3 className="font-bold">Performance Feedback</h3>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">{results.feedback}</p>
                </Card>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="glass border-green-500/20 bg-green-500/5 p-6">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-green-400 mb-4 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" /> Core Strengths
                  </h4>
                  <ul className="space-y-2">
                    {results.strengths.map((s: string, i: number) => (
                      <li key={i} className="text-sm flex gap-2">
                        <span className="text-green-400">•</span> {s}
                      </li>
                    ))}
                  </ul>
                </Card>
                <Card className="glass border-orange-500/20 bg-orange-500/5 p-6">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-orange-400 mb-4 flex items-center gap-2">
                    <Zap className="w-4 h-4" /> Improvement Areas
                  </h4>
                  <ul className="space-y-2">
                    {results.areasToImprove.map((a: string, i: number) => (
                      <li key={i} className="text-sm flex gap-2">
                        <span className="text-orange-400">•</span> {a}
                      </li>
                    ))}
                  </ul>
                </Card>
              </div>

              <Button 
                variant="outline" 
                className="w-full h-12 border-white/10"
                onClick={() => setStep('selection')}
              >
                Try Another Test
              </Button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default function SoftSkillsLabPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    }>
      <SoftSkillsLabContent />
    </Suspense>
  );
}
