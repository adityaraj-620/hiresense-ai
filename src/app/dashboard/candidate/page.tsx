"use client"

import { useEffect } from 'react';
import { Navbar } from '@/components/shared/navbar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { 
  Code, 
  ChevronRight,
  TrendingUp,
  Github,
  Linkedin,
  Upload,
  Video,
  Loader2,
  Zap,
  LayoutDashboard
} from 'lucide-react';
import { 
  ResponsiveContainer,
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis
} from 'recharts';
import { useRouter } from 'next/navigation';
import { useUser, useDoc, useMemoFirebase, useFirestore } from '@/firebase';
import { doc } from 'firebase/firestore';
import { FeatureGrid } from '@/components/shared/feature-grid';

const mockSkillData = [
  { subject: 'Frontend', A: 120, fullMark: 150 },
  { subject: 'Backend', A: 98, fullMark: 150 },
  { subject: 'System Design', A: 86, fullMark: 150 },
  { subject: 'DSA', A: 110, fullMark: 150 },
  { subject: 'Soft Skills', A: 140, fullMark: 150 },
];

const mockInterviewHistory = [
  { company: 'TechNova', role: 'Senior React Dev', status: 'In Progress', score: null, date: 'Starting Now' },
  { company: 'CloudScale', role: 'Full Stack', status: 'Completed', score: 92, date: 'Oct 15' },
  { company: 'FinFlow', role: 'Backend Engineer', status: 'Rejected', score: 68, date: 'Oct 05' },
];

export default function CandidateDashboard() {
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  
  const userDocRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'users', user.uid);
  }, [user, firestore]);

  const { data: userData, isLoading: isDataLoading } = useDoc(userDocRef);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  useEffect(() => {
    if (!isUserLoading && !isDataLoading && user && userData) {
      if (userData.role !== 'Candidate') {
        router.push('/dashboard/hr');
      }
    }
  }, [userData, isDataLoading, isUserLoading, user, router]);

  if (isUserLoading || isDataLoading || !user || !userData || userData.role !== 'Candidate') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
          <p className="text-sm text-muted-foreground animate-pulse">Verifying Candidate Hub...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 pt-24 pb-12">
        <Tabs defaultValue="overview" className="space-y-8">
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <h1 className="text-3xl font-headline font-bold">Candidate Hub</h1>
              <p className="text-muted-foreground">Welcome back, {userData.firstName}</p>
            </div>
            <TabsList className="bg-card border border-white/10">
              <TabsTrigger value="overview" className="flex items-center gap-2">
                <LayoutDashboard className="w-4 h-4" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="capabilities" className="flex items-center gap-2">
                <Zap className="w-4 h-4" />
                AI Intelligence
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="overview">
            <div className="flex flex-col lg:flex-row gap-8">
              {/* Sidebar Area */}
              <div className="w-full lg:w-1/3 space-y-6">
                <Card className="glass border-white/5">
                  <CardContent className="p-6 text-center">
                    <div className="relative inline-block mb-4">
                      <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-primary/50 p-1">
                        <img src={`https://picsum.photos/seed/${user?.uid || 'candidate'}/200/200`} alt="Avatar" className="w-full h-full rounded-full" />
                      </div>
                      <div className="absolute bottom-0 right-0 w-6 h-6 bg-green-500 rounded-full border-4 border-background" />
                    </div>
                    <h2 className="text-xl font-headline font-bold">
                      {userData ? `${userData.firstName} ${userData.lastName}` : "Candidate Name"}
                    </h2>
                    <p className="text-sm text-muted-foreground mb-6">{userData?.role || 'Full Stack Developer'}</p>
                    
                    <div className="flex items-center justify-center gap-4 mb-6">
                      <Button size="icon" variant="ghost" className="rounded-full bg-white/5 hover:bg-white/10">
                        <Github className="w-4 h-4" />
                      </Button>
                      <Button size="icon" variant="ghost" className="rounded-full bg-white/5 hover:bg-white/10">
                        <Linkedin className="w-4 h-4" />
                      </Button>
                      <Button size="icon" variant="ghost" className="rounded-full bg-white/5 hover:bg-white/10">
                        <Upload className="w-4 h-4" />
                      </Button>
                    </div>
                    
                    <Button className="w-full btn-glow bg-gradient-to-r from-primary to-accent text-background font-bold">
                      Edit Profile
                    </Button>
                  </CardContent>
                </Card>

                <Card className="glass border-white/5">
                  <CardHeader>
                    <CardTitle className="text-sm font-headline font-bold flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-primary" />
                      Skill Analytics
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-0 pb-6 flex justify-center">
                    <div className="w-full h-[250px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={mockSkillData}>
                          <PolarGrid stroke="#333" />
                          <PolarAngleAxis dataKey="subject" tick={{ fill: '#999', fontSize: 10 }} />
                          <Radar
                            name="Skills"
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
              </div>

              {/* Main Content Area */}
              <div className="flex-1 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Card 
                    onClick={() => router.push('/interview/live-session-123')}
                    className="glass border-white/5 bg-primary/5 hover:bg-primary/10 transition-colors cursor-pointer group"
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center gap-4">
                        <div className="p-3 rounded-xl bg-primary/20 text-primary group-hover:scale-110 transition-transform">
                          <Video className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="font-headline font-bold">Join Live Interview</h3>
                          <p className="text-xs text-muted-foreground">Active session waiting for you</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="glass border-white/5 bg-accent/5 hover:bg-accent/10 transition-colors cursor-pointer group">
                    <CardContent className="p-6">
                      <div className="flex items-center gap-4">
                        <div className="p-3 rounded-xl bg-accent/20 text-accent group-hover:scale-110 transition-transform">
                          <Code className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="font-headline font-bold">Coding Lab</h3>
                          <p className="text-xs text-muted-foreground">Solve real-world challenges</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <Card className="glass border-white/5">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle className="font-headline font-bold">Recent Interviews</CardTitle>
                      <CardDescription>Your performance across applications</CardDescription>
                    </div>
                    <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80">View All</Button>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {mockInterviewHistory.map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors group cursor-pointer" onClick={() => item.status === 'In Progress' && router.push(`/interview/${item.company.toLowerCase()}-session`)}>
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-lg bg-card flex items-center justify-center font-bold text-lg text-primary">
                              {item.company.charAt(0)}
                            </div>
                            <div>
                              <h4 className="font-bold text-sm">{item.company}</h4>
                              <p className="text-xs text-muted-foreground">{item.role} • {item.date}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-6">
                            <div className="hidden md:block text-right">
                              <p className="text-xs text-muted-foreground mb-1">AI Score</p>
                              <p className="text-sm font-bold">{item.score ? `${item.score}%` : '--'}</p>
                            </div>
                            <div className={cn(
                              "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                              item.status === 'Completed' && "bg-green-400/10 text-green-400",
                              item.status === 'In Progress' && "bg-primary/10 text-primary",
                              item.status === 'Rejected' && "bg-destructive/10 text-destructive"
                            )}>
                              {item.status}
                            </div>
                            <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="capabilities">
            <div className="space-y-6">
              <div className="flex items-center gap-2 mb-4">
                <Zap className="w-5 h-5 text-accent" />
                <h3 className="text-xl font-headline font-bold">How We Evaluate Your Skills</h3>
              </div>
              <FeatureGrid />
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
