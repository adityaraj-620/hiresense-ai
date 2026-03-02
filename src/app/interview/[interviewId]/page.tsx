
"use client"

import { useParams, useRouter } from 'next/navigation';
import { InterviewRoom } from '@/components/video/interview-room';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { useEffect, useState } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { Loader2, ArrowLeft, Brain, CalendarDays, CheckCircle2, Clock, Video, TrendingUp, Sparkles, Send } from 'lucide-react';
import { Navbar } from '@/components/shared/navbar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  ResponsiveContainer,
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis
} from 'recharts';
import { useToast } from '@/hooks/use-toast';

export default function InterviewPage() {
  const { interviewId } = useParams() as { interviewId: string };
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  const [role, setRole] = useState<'HR' | 'Candidate' | null>(null);
  const [showLiveRoom, setShowLiveRoom] = useState(false);
  const [scheduleDate, setScheduleDate] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const interviewDocRef = useMemoFirebase(() => (firestore && interviewId) ? doc(firestore, 'interviews', interviewId) : null, [firestore, interviewId]);
  const { data: interview, isLoading: isInterviewLoading } = useDoc(interviewDocRef);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
      return;
    }

    if (user && firestore) {
      const userDocRef = doc(firestore, 'users', user.uid);
      useDoc(userDocRef).data?.then((userData: any) => {
        setRole(userData?.role || 'Candidate');
      });
    }
  }, [user, isUserLoading, firestore, router]);

  // Temporary fix for nested hook issue: manually set role from user doc
  useEffect(() => {
    if (user && firestore) {
      const fetchRole = async () => {
        const { getDoc } = await import('firebase/firestore');
        const docSnap = await getDoc(doc(firestore, 'users', user.uid));
        if (docSnap.exists()) {
          setRole(docSnap.data().role);
        }
      };
      fetchRole();
    }
  }, [user, firestore]);

  const handleScheduleInterview = async () => {
    if (!scheduleDate || !interviewDocRef) {
      toast({ variant: "destructive", title: "Error", description: "Please select a date and time." });
      return;
    }
    setIsUpdating(true);
    try {
      await updateDoc(interviewDocRef, {
        status: 'INTERVIEW_SCHEDULED',
        date: new Date(scheduleDate).toISOString(),
        updatedAt: new Date().toISOString()
      });
      toast({ title: "Interview Scheduled", description: "The candidate has been notified of the final round." });
    } catch (e) {
      toast({ variant: "destructive", title: "Error", description: "Failed to schedule interview." });
    } finally {
      setIsUpdating(false);
    }
  };

  if (isUserLoading || isInterviewLoading || !role || !interview) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
          <p className="text-sm text-muted-foreground animate-pulse">Syncing Interview Context...</p>
        </div>
      </div>
    );
  }

  // If status is INTERVIEW_SCHEDULED and the time is right, or forced by showLiveRoom
  if (showLiveRoom || (interview.status === 'INTERVIEW_SCHEDULED' && role === 'Candidate')) {
     return <InterviewRoom 
      interviewId={interviewId} 
      role={role} 
      onLeave={() => setShowLiveRoom(false)} 
    />;
  }

  const radarData = [
    { subject: 'Technical', A: interview.scores?.technical || 70, fullMark: 100 },
    { subject: 'Coding', A: interview.scores?.coding || 65, fullMark: 100 },
    { subject: 'Aptitude', A: interview.scores?.aptitude || 80, fullMark: 100 },
    { subject: 'Communication', A: interview.scores?.communication || 75, fullMark: 100 },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 pt-24 pb-12">
        <div className="max-w-5xl mx-auto space-y-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full">
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-2xl font-headline font-bold">Candidate Review: Phase II</h1>
                <p className="text-xs text-muted-foreground uppercase tracking-widest font-bold">
                  {interview.title} • {interview.company}
                </p>
              </div>
            </div>
            <Badge className={cn(
              "px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider",
              interview.status === 'COMPLETED' ? "bg-blue-500/20 text-blue-400 border border-blue-500/30" : "bg-green-500/20 text-green-400 border border-green-500/30"
            )}>
              {interview.status.replace('_', ' ')}
            </Badge>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              {/* Analytics Summary */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="glass border-white/5 bg-white/5">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-bold uppercase tracking-widest text-primary">Technical Proficiency</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold">{interview.scores?.technical || '72'}%</span>
                      <TrendingUp className="w-5 h-5 text-green-400" />
                    </div>
                    <Progress value={interview.scores?.technical || 72} className="h-1" />
                    <p className="text-[10px] text-muted-foreground">Based on automated technical assessment and resume data.</p>
                  </CardContent>
                </Card>
                <Card className="glass border-white/5 bg-white/5">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-bold uppercase tracking-widest text-accent">Coding Aptitude</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold">{interview.codingResult?.correctnessScore || '65'}%</span>
                      <Brain className="w-5 h-5 text-accent" />
                    </div>
                    <Progress value={interview.codingResult?.correctnessScore || 65} className="h-1" />
                    <p className="text-[10px] text-muted-foreground">Derived from HireSense AI Code Analysis engine.</p>
                  </CardContent>
                </Card>
              </div>

              {/* AI Coding Feedback */}
              <Card className="glass border-white/5">
                <CardHeader className="border-b border-white/5">
                  <CardTitle className="text-sm font-bold flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-primary" />
                    AI Assessment Feedback
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-6">
                  <div className="space-y-4">
                    <div className="p-4 rounded-xl bg-green-500/5 border border-green-500/20">
                      <h5 className="text-[10px] font-bold text-green-400 uppercase mb-2">Key Strengths</h5>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {interview.codingResult?.strengths || "Strong logical flow and efficient use of data structures."}
                      </p>
                    </div>
                    <div className="p-4 rounded-xl bg-destructive/5 border border-destructive/20">
                      <h5 className="text-[10px] font-bold text-destructive uppercase mb-2">Areas for Improvement</h5>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {interview.codingResult?.weaknesses || "Code readability could be improved with more consistent naming conventions."}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-1 space-y-6">
              {/* Radar Chart */}
              <Card className="glass border-white/5 bg-card shadow-xl overflow-hidden">
                <CardHeader>
                  <CardTitle className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Skill Radar</CardTitle>
                </CardHeader>
                <CardContent className="p-0 pb-6 flex justify-center">
                  <div className="w-full h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                        <PolarGrid stroke="#333" />
                        <PolarAngleAxis dataKey="subject" tick={{ fill: '#999', fontSize: 10 }} />
                        <Radar
                          name="Performance"
                          dataKey="A"
                          stroke="hsl(var(--primary))"
                          fill="hsl(var(--primary))"
                          fillOpacity={0.3}
                        />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Scheduling Section */}
              {role === 'HR' && (
                <Card className="glass border-primary/20 bg-primary/5">
                  <CardHeader>
                    <CardTitle className="text-sm font-bold flex items-center gap-2">
                      <CalendarDays className="w-4 h-4 text-primary" />
                      Next Step: Video Call
                    </CardTitle>
                    <CardDescription className="text-[10px]">
                      {interview.status === 'COMPLETED' ? "Assign a date for the final live round." : `Scheduled for: ${new Date(interview.date).toLocaleString()}`}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {interview.status === 'COMPLETED' ? (
                      <>
                        <div className="space-y-2">
                          <Label className="text-[10px] uppercase font-bold text-muted-foreground">Select Date & Time</Label>
                          <Input 
                            type="datetime-local" 
                            value={scheduleDate} 
                            onChange={(e) => setScheduleDate(e.target.value)}
                            className="bg-background border-white/10"
                          />
                        </div>
                        <Button 
                          onClick={handleScheduleInterview} 
                          disabled={isUpdating || !scheduleDate}
                          className="w-full btn-glow bg-primary text-background font-bold h-11"
                        >
                          {isUpdating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />}
                          Schedule Live Room
                        </Button>
                      </>
                    ) : (
                      <Button 
                        onClick={() => setShowLiveRoom(true)} 
                        className="w-full btn-glow bg-accent text-background font-bold h-11"
                      >
                        <Video className="w-4 h-4 mr-2" />
                        Join Live Interview
                      </Button>
                    )}
                  </CardContent>
                </Card>
              )}

              {role === 'Candidate' && interview.status === 'INTERVIEW_SCHEDULED' && (
                <Card className="glass border-accent/20 bg-accent/5 animate-pulse">
                  <CardHeader>
                    <CardTitle className="text-sm font-bold flex items-center gap-2">
                      <Video className="w-4 h-4 text-accent" />
                      Live Interview Confirmed
                    </CardTitle>
                    <CardDescription className="text-xs">
                      Join the room at the scheduled time:
                      <br />
                      <span className="font-bold text-foreground">{new Date(interview.date).toLocaleString()}</span>
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button onClick={() => setShowLiveRoom(true)} className="w-full bg-accent text-background font-bold">
                      Enter Waiting Room
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
