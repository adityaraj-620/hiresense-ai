
"use client"

import { useState, useEffect } from 'react';
import { Navbar } from '@/components/shared/navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Loader2, Briefcase, Sparkles, Code, Brain, Users, CheckCircle2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { collection, doc, setDoc, updateDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { generateJobQuestions, JobQuestionOutput } from '@/ai/flows/job-question-generator';

export default function NewJobPage() {
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const { toast } = useToast();

  const [step, setStep] = useState<'details' | 'ai-gen' | 'select'>('details');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    salaryRange: '',
    employmentType: 'Full-time',
    experienceRequired: 0,
    requiredSkills: ''
  });
  
  const [jobId, setJobId] = useState<string | null>(null);
  const [aiResults, setAiResults] = useState<JobQuestionOutput | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const userDocRef = useMemoFirebase(() => {
    if (!user || !db) return null;
    return doc(db, 'users', user.uid);
  }, [user, db]);

  const { data: userData } = useDoc(userDocRef);

  useEffect(() => {
    if (!isUserLoading && (!user || userData?.role !== 'HR')) {
      if (!isUserLoading && !user) router.push('/login');
    }
  }, [user, isUserLoading, userData, router]);

  const handleSaveDraft = async () => {
    if (!formData.title || !formData.description) {
      toast({ variant: 'destructive', title: 'Error', description: 'Title and Description are required.' });
      return;
    }

    setIsLoading(true);
    try {
      const newJobRef = jobId ? doc(db, 'jobs', jobId) : doc(collection(db, 'jobs'));
      const skillsArray = formData.requiredSkills.split(',').map(s => s.trim()).filter(Boolean);
      
      const jobData = {
        id: newJobRef.id,
        hrId: user?.uid,
        company: userData?.company || 'My Company',
        ...formData,
        requiredSkills: skillsArray,
        status: 'Draft',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      await setDoc(newJobRef, jobData, { merge: true });
      setJobId(newJobRef.id);
      setStep('ai-gen');
      toast({ title: 'Draft Saved', description: 'Your job posting is now in draft mode.' });
    } catch (e) {
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to save job.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateQuestions = async () => {
    if (!jobId) return;
    setIsLoading(true);
    try {
      const skillsArray = formData.requiredSkills.split(',').map(s => s.trim()).filter(Boolean);
      const questions = await generateJobQuestions({
        title: formData.title,
        description: formData.description,
        requiredSkills: skillsArray,
        experienceRequired: formData.experienceRequired
      });
      
      setAiResults(questions);
      await updateDoc(doc(db, 'jobs', jobId), { aiQuestions: questions });
      setStep('select');
    } catch (e) {
      toast({ variant: 'destructive', title: 'AI Error', description: 'Failed to generate questions.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleQuestion = (id: string) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const handlePublish = async () => {
    if (!jobId) return;
    setIsLoading(true);
    try {
      await updateDoc(doc(db, 'jobs', jobId), {
        selectedQuestionIds: selectedIds,
        status: 'Published',
        updatedAt: new Date().toISOString()
      });
      toast({ title: 'Job Published!', description: 'Candidates can now view and apply.' });
      router.push('/dashboard/hr');
    } catch (e) {
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to publish job.' });
    } finally {
      setIsLoading(false);
    }
  };

  if (isUserLoading || !userData) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 pt-24 pb-12 flex justify-center">
        <div className="w-full max-w-4xl space-y-8">
          <div className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground cursor-pointer" onClick={() => router.back()}>
            <ArrowLeft className="w-4 h-4" /> Back
          </div>

          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-headline font-bold">New Opportunity</h1>
              <p className="text-muted-foreground">Follow the AI-assisted workflow to publish your role.</p>
            </div>
            <div className="flex gap-2">
              <Badge variant={step === 'details' ? 'default' : 'outline'}>1. Details</Badge>
              <Badge variant={step === 'ai-gen' ? 'default' : 'outline'}>2. AI Engine</Badge>
              <Badge variant={step === 'select' ? 'default' : 'outline'}>3. Selection</Badge>
            </div>
          </div>

          {step === 'details' && (
            <Card className="glass border-white/10">
              <CardContent className="pt-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Job Title</Label>
                    <Input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="e.g. Senior Frontend Engineer" />
                  </div>
                  <div className="space-y-2">
                    <Label>Location</Label>
                    <Input value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} placeholder="e.g. Remote / New York" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Type</Label>
                    <Select value={formData.employmentType} onValueChange={v => setFormData({...formData, employmentType: v})}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Full-time">Full-time</SelectItem>
                        <SelectItem value="Contract">Contract</SelectItem>
                        <SelectItem value="Remote">Remote</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Experience (Years)</Label>
                    <Input type="number" value={formData.experienceRequired} onChange={e => setFormData({...formData, experienceRequired: parseInt(e.target.value)})} />
                  </div>
                  <div className="space-y-2">
                    <Label>Salary Range</Label>
                    <Input value={formData.salaryRange} onChange={e => setFormData({...formData, salaryRange: e.target.value})} placeholder="e.g. $120k - $150k" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Required Skills (Comma separated)</Label>
                  <Input value={formData.requiredSkills} onChange={e => setFormData({...formData, requiredSkills: e.target.value})} placeholder="React, TypeScript, Node.js" />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="min-h-[200px]" placeholder="Outline responsibilities and impact..." />
                </div>
                <Button onClick={handleSaveDraft} disabled={isLoading} className="w-full btn-glow bg-primary text-background font-bold h-12">
                  {isLoading ? <Loader2 className="animate-spin mr-2" /> : <Briefcase className="mr-2" />}
                  Save Draft & Continue
                </Button>
              </CardContent>
            </Card>
          )}

          {step === 'ai-gen' && (
            <Card className="glass border-primary/20 bg-primary/5 text-center p-12 space-y-6">
              <div className="mx-auto w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center">
                <Brain className="w-10 h-10 text-primary" />
              </div>
              <div className="max-w-md mx-auto">
                <h3 className="text-2xl font-bold">Launch Question Engine</h3>
                <p className="text-muted-foreground mt-2">Our AI will analyze your description and extract 6 high-precision questions tailored to this role's difficulty.</p>
              </div>
              <Button onClick={handleGenerateQuestions} disabled={isLoading} size="lg" className="btn-glow bg-primary text-background font-bold h-14 px-12">
                {isLoading ? <Loader2 className="animate-spin mr-2" /> : <Sparkles className="mr-2" />}
                Generate AI Questions
              </Button>
            </Card>
          )}

          {step === 'select' && aiResults && (
            <div className="space-y-6 animate-in fade-in duration-500">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(aiResults).map(([category, questions]) => (
                  <div key={category} className="space-y-4">
                    <h4 className="text-sm font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                      {category === 'coding' ? <Code className="w-4 h-4" /> : category === 'behavioral' ? <Users className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                      {category}
                    </h4>
                    {questions.map((q: any) => (
                      <Card 
                        key={q.id} 
                        onClick={() => handleToggleQuestion(q.id)}
                        className={`cursor-pointer transition-all border-white/10 hover:border-primary/50 ${selectedIds.includes(q.id) ? 'bg-primary/10 border-primary' : 'bg-card/50'}`}
                      >
                        <CardContent className="p-4 flex gap-4 items-start">
                          <Checkbox checked={selectedIds.includes(q.id)} onCheckedChange={() => handleToggleQuestion(q.id)} />
                          <div className="space-y-1">
                            <p className="text-sm leading-relaxed">{q.text}</p>
                            <div className="flex gap-2 pt-2">
                              <Badge variant="outline" className="text-[10px] uppercase">{q.difficulty}</Badge>
                              <Badge variant="secondary" className="text-[10px] uppercase">Conf: {(q.confidenceScore * 100).toFixed(0)}%</Badge>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ))}
              </div>
              <Button onClick={handlePublish} disabled={isLoading || selectedIds.length === 0} className="w-full btn-glow bg-gradient-to-r from-primary to-accent text-background font-bold h-14">
                {isLoading ? <Loader2 className="animate-spin mr-2" /> : <CheckCircle2 className="mr-2" />}
                Publish Job ({selectedIds.length} Questions)
              </Button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
