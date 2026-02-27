"use client"

import { useState, useEffect } from 'react';
import { Navbar } from '@/components/shared/navbar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Code, 
  Play, 
  Sparkles, 
  Loader2, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  ArrowLeft,
  ChevronRight
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import { codeAnalysisAndFeedback, CodeAnalysisAndFeedbackOutput } from '@/ai/flows/code-analysis-and-feedback-flow';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function CodingLabPage() {
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();
  
  const [code, setCode] = useState<string>(`// Write your solution here\nfunction twoSum(nums, target) {\n  const map = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const complement = target - nums[i];\n    if (map.has(complement)) {\n      return [map.get(complement), i];\n    }\n    map.set(nums[i], i);\n  }\n  return [];\n}`);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [feedback, setFeedback] = useState<CodeAnalysisAndFeedbackOutput | null>(null);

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
      const result = await codeAnalysisAndFeedback({ code });
      setFeedback(result);
      toast({ title: "Analysis Complete", description: "HireSense AI has reviewed your code." });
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
                <h1 className="text-2xl font-headline font-bold">Coding Lab</h1>
                <p className="text-sm text-muted-foreground">Practice and get AI feedback on your algorithms.</p>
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
                Run AI Review
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-250px)]">
            {/* Editor Side */}
            <Card className="glass border-white/5 flex flex-col overflow-hidden shadow-2xl">
              <div className="p-4 border-b border-white/5 bg-white/5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-500/50" />
                    <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
                    <div className="w-3 h-3 rounded-full bg-green-500/50" />
                  </div>
                  <span className="text-xs font-mono text-muted-foreground ml-4">solution.js</span>
                </div>
                <Badge variant="outline" className="text-[10px] uppercase tracking-widest border-white/10 opacity-50">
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

            {/* Results Side */}
            <div className="space-y-6 overflow-y-auto pr-2 custom-scrollbar">
              {!feedback && !isAnalyzing && (
                <div className="h-full flex flex-col items-center justify-center text-center p-12 space-y-4 opacity-50">
                  <div className="p-6 rounded-full bg-white/5">
                    <Brain className="w-12 h-12 text-muted-foreground" />
                  </div>
                  <div>
                    <h3 className="text-lg font-headline font-bold">Waiting for Submission</h3>
                    <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                      Click "Run AI Review" to analyze your code for performance, readability, and best practices.
                    </p>
                  </div>
                </div>
              )}

              {isAnalyzing && (
                <div className="h-full flex flex-col items-center justify-center space-y-4">
                  <Loader2 className="w-8 h-8 text-primary animate-spin" />
                  <p className="text-sm text-primary animate-pulse font-bold uppercase tracking-widest">AI Engine Processing...</p>
                </div>
              )}

              {feedback && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <Card className="glass border-white/5 bg-primary/5">
                    <CardHeader className="pb-4">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-sm font-headline font-bold flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-primary" />
                          Analysis Score
                        </CardTitle>
                        <Badge variant="secondary" className="bg-primary/20 text-primary border-primary/20">
                          {feedback.readabilityScore}/10 Readability
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Readability & Structure</span>
                          <span>{feedback.readabilityScore * 10}%</span>
                        </div>
                        <Progress value={feedback.readabilityScore * 10} className="h-2 bg-white/5" />
                      </div>
                    </CardContent>
                  </Card>

                  <div className="grid grid-cols-2 gap-4">
                    <Card className="glass border-white/5">
                      <CardContent className="p-4 flex items-center gap-4">
                        <div className="p-2 rounded-lg bg-accent/20 text-accent">
                          <Clock className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-[10px] text-muted-foreground uppercase font-bold">Complexity</p>
                          <p className="text-sm font-mono font-bold">{feedback.timeComplexity}</p>
                        </div>
                      </CardContent>
                    </Card>
                    <Card className="glass border-white/5">
                      <CardContent className="p-4 flex items-center gap-4">
                        <div className="p-2 rounded-lg bg-purple-500/20 text-purple-400">
                          <Sparkles className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-[10px] text-muted-foreground uppercase font-bold">AI Status</p>
                          <p className="text-sm font-bold">Review Final</p>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  <Card className="glass border-white/5">
                    <CardHeader>
                      <CardTitle className="text-sm font-headline font-bold text-green-400 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" />
                        Identified Strengths
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {feedback.strengths}
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="glass border-white/5">
                    <CardHeader>
                      <CardTitle className="text-sm font-headline font-bold text-destructive flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" />
                        Areas for Improvement
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {feedback.weaknesses}
                      </p>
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

function Brain({ className }: { className?: string }) {
  return (
    <svg 
      className={className}
      fill="none" 
      viewBox="0 0 24 24" 
      stroke="currentColor" 
      strokeWidth={2}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
    </svg>
  );
}
