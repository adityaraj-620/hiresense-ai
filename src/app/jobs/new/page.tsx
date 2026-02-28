"use client"

import { useState } from 'react';
import { Navbar } from '@/components/shared/navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Loader2, Briefcase, AlertCircle, Code, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useFirestore, useUser, useDoc, useMemoFirebase } from '@/firebase';
import { collection, doc, setDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { generateCodingChallenge } from '@/ai/flows/generate-coding-challenge';

export default function NewJobPage() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [salaryRange, setSalaryRange] = useState('');
  const [codingQuestionTitle, setCodingQuestionTitle] = useState('');
  const [codingQuestion, setCodingQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  const userDocRef = useMemoFirebase(() => {
    if (!user || !db) return null;
    return doc(db, 'users', user.uid);
  }, [user, db]);

  const { data: userData, isLoading: isDataLoading } = useDoc(userDocRef);

  const handleGenerateAIChallenge = async () => {
    if (!title || !description) {
      toast({ variant: "destructive", title: "Missing Info", description: "Please fill in Job Title and Description first so AI can tailor the challenge." });
      return;
    }

    setIsGenerating(true);
    try {
      const result = await generateCodingChallenge({ jobTitle: title, jobDescription: description });
      setCodingQuestionTitle(result.title);
      setCodingQuestion(result.problemStatement);
      toast({ title: "Challenge Generated", description: "A HackerRank-style task has been created for this role." });
    } catch (error) {
      toast({ variant: "destructive", title: "AI Error", description: "Failed to generate a challenge. Please try again." });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCreateJob = () => {
    if (!user) {
      toast({ variant: "destructive", title: "Error", description: "You must be logged in to create a job post." });
      return;
    }

    if (userData?.role !== 'HR') {
      toast({ variant: "destructive", title: "Access Denied", description: "Only HR users can post jobs." });
      return;
    }

    if (!title || !description) {
      toast({ variant: "destructive", title: "Error", description: "Title and Description are required." });
      return;
    }

    setIsLoading(true);
    const jobRef = doc(collection(db, 'jobs'));
    const jobData = {
      id: jobRef.id,
      hrId: user.uid,
      title,
      description,
      location,
      salaryRange,
      codingQuestionTitle,
      codingQuestion,
      status: 'Open',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setDoc(jobRef, jobData)
      .then(() => {
        toast({ title: "Job Created", description: "Your job post and coding task have been published." });
        router.push('/dashboard/hr');
      })
      .catch((error: any) => {
        setIsLoading(false);
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: jobRef.path,
          operation: 'create',
          requestResourceData: jobData
        }));
      });
  };

  if (isUserLoading || isDataLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    );
  }

  const isNotHR = userData && userData.role !== 'HR';

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 pt-24 pb-12 flex justify-center">
        <div className="w-full max-w-3xl space-y-6">
          <Link href="/dashboard/hr" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors w-fit">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>

          {isNotHR && (
            <Alert variant="destructive" className="glass border-destructive/50">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Access Restricted</AlertTitle>
              <AlertDescription>
                You are currently logged in as a {userData?.role || 'Candidate'}. Only HR accounts can create job postings.
              </AlertDescription>
            </Alert>
          )}

          <Card className="glass border-white/10 shadow-2xl">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <div className="p-3 rounded-2xl bg-gradient-to-br from-primary to-accent">
                  <Briefcase className="w-8 h-8 text-background" />
                </div>
              </div>
              <CardTitle className="text-2xl font-headline font-bold text-foreground">Post a New Job</CardTitle>
              <CardDescription className="text-muted-foreground">Define the role and add an AI-evaluated coding task.</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="details" className="space-y-6">
                <TabsList className="grid w-full grid-cols-2 bg-white/5 border border-white/10">
                  <TabsTrigger value="details">Job Details</TabsTrigger>
                  <TabsTrigger value="coding" className="flex items-center gap-2">
                    <Code className="w-4 h-4" />
                    Coding Task
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="details" className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Job Title</Label>
                    <Input 
                      id="title" 
                      disabled={isNotHR || isLoading}
                      value={title} 
                      onChange={(e) => setTitle(e.target.value)} 
                      placeholder="e.g. Senior Full Stack Engineer" 
                      className="bg-white/5 border-white/10" 
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="location">Location</Label>
                      <Input 
                        id="location" 
                        disabled={isNotHR || isLoading}
                        value={location} 
                        onChange={(e) => setLocation(e.target.value)} 
                        placeholder="e.g. Remote, New York" 
                        className="bg-white/5 border-white/10" 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="salary">Salary Range</Label>
                      <Input 
                        id="salary" 
                        disabled={isNotHR || isLoading}
                        value={salaryRange} 
                        onChange={(e) => setSalaryRange(e.target.value)} 
                        placeholder="e.g. $120k - $160k" 
                        className="bg-white/5 border-white/10" 
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Job Description</Label>
                    <Textarea 
                      id="description" 
                      disabled={isNotHR || isLoading}
                      value={description} 
                      onChange={(e) => setDescription(e.target.value)} 
                      placeholder="Describe the role..." 
                      className="bg-white/5 border-white/10 min-h-[150px]" 
                    />
                  </div>
                </TabsContent>

                <TabsContent value="coding" className="space-y-4">
                  <div className="flex items-center justify-between mb-2">
                    <Label htmlFor="taskTitle">Task Details</Label>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={handleGenerateAIChallenge}
                      disabled={isGenerating || isNotHR}
                      className="h-8 gap-2 border-primary/20 hover:bg-primary/10 text-primary"
                    >
                      {isGenerating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                      Generate AI Challenge
                    </Button>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="taskTitle" className="text-xs text-muted-foreground">Title</Label>
                    <Input 
                      id="taskTitle" 
                      disabled={isNotHR || isLoading}
                      value={codingQuestionTitle} 
                      onChange={(e) => setCodingQuestionTitle(e.target.value)} 
                      placeholder="e.g. Two Sum Implementation" 
                      className="bg-white/5 border-white/10" 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="taskDesc" className="text-xs text-muted-foreground">HackerRank-style Problem Statement</Label>
                    <Textarea 
                      id="taskDesc" 
                      disabled={isNotHR || isLoading}
                      value={codingQuestion} 
                      onChange={(e) => setCodingQuestion(e.target.value)} 
                      placeholder="Input format, Constraints, Examples..." 
                      className="bg-white/5 border-white/10 min-h-[200px] font-mono text-xs" 
                    />
                  </div>
                  <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                    <p className="text-[10px] text-primary font-medium flex items-center gap-2">
                      <Code className="w-3 h-3" />
                      Our AI will automatically evaluate submissions specifically against these requirements.
                    </p>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
            <CardFooter>
              <Button 
                disabled={isLoading || isNotHR}
                onClick={handleCreateJob}
                className="w-full btn-glow bg-gradient-to-r from-primary to-accent text-background font-bold h-11"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Publish Job Post
              </Button>
            </CardFooter>
          </Card>
        </div>
      </main>
    </div>
  );
}
