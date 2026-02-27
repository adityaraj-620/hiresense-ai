"use client"

import { useEffect } from 'react';
import { Navbar } from '@/components/shared/navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { 
  Users, 
  Search, 
  Plus, 
  Brain, 
  CheckCircle2, 
  Clock, 
  Code,
  Video,
  Loader2,
  Zap
} from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useRouter } from 'next/navigation';
import { useUser, useDoc, useMemoFirebase, useFirestore } from '@/firebase';
import { doc } from 'firebase/firestore';
import { FeatureGrid } from '@/components/shared/feature-grid';

const mockCandidates = [
  {
    id: 'sarah-123',
    name: 'Sarah Johnson',
    email: 'sarah.j@example.com',
    role: 'Full Stack Engineer',
    status: 'In Review',
    score: 88,
    lastUpdate: '2 hours ago',
    image: 'https://picsum.photos/seed/sarah/100/100'
  },
  {
    id: 'michael-456',
    name: 'Michael Chen',
    email: 'm.chen@example.com',
    role: 'Backend Developer',
    status: 'Technical Interview',
    score: 74,
    lastUpdate: '5 hours ago',
    image: 'https://picsum.photos/seed/michael/100/100'
  },
  {
    id: 'elena-789',
    name: 'Elena Rodriguez',
    email: 'elena.r@example.com',
    role: 'Frontend Architect',
    status: 'Strong Hire',
    score: 95,
    lastUpdate: 'Yesterday',
    image: 'https://picsum.photos/seed/elena/100/100'
  }
];

export default function HRDashboard() {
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
      if (userData.role !== 'HR') {
        router.push('/dashboard/candidate');
      }
    }
  }, [userData, isDataLoading, isUserLoading, user, router]);

  if (isUserLoading || isDataLoading || !user || !userData || userData.role !== 'HR') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
          <p className="text-sm text-muted-foreground animate-pulse">Verifying Recruiter Access...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 pt-24 pb-12">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-headline font-bold">
              Welcome, {userData?.firstName || 'HR Manager'}
            </h1>
            <p className="text-muted-foreground">Manage your talent pipeline with AI insights.</p>
          </div>
          <div className="flex items-center gap-3">
            <Button 
              onClick={() => router.push('/interview/hr-live-room')}
              className="btn-glow bg-primary text-background font-bold"
            >
              <Video className="w-4 h-4 mr-2" />
              Join Live Room
            </Button>
            <Button 
              onClick={() => router.push('/jobs/new')}
              className="btn-glow bg-gradient-to-r from-primary to-accent text-background font-bold"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Job Post
            </Button>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard title="Total Candidates" value="248" icon={<Users className="text-primary" />} trend="+12% this month" />
          <StatCard title="Active Interviews" value="18" icon={<Clock className="text-accent" />} trend="4 starting soon" />
          <StatCard title="Strong Hires" value="12" icon={<CheckCircle2 className="text-green-400" />} trend="AI recommended" />
          <StatCard title="Coding Tasks" value="32" icon={<Code className="text-purple-400" />} trend="Avg score: 72" />
        </div>

        <Tabs defaultValue="all" className="space-y-6">
          <div className="flex items-center justify-between">
            <TabsList className="bg-card border border-white/10">
              <TabsTrigger value="all">All Candidates</TabsTrigger>
              <TabsTrigger value="capabilities">AI Capabilities</TabsTrigger>
              <TabsTrigger value="archived">Archived</TabsTrigger>
            </TabsList>
            
            <div className="relative w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search candidates..." className="pl-10 bg-card border-white/10" />
            </div>
          </div>

          <TabsContent value="all">
            <Card className="glass border-white/5 overflow-hidden">
              <Table>
                <TableHeader className="bg-white/5">
                  <TableRow>
                    <TableHead>Candidate</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>AI Score</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockCandidates.map((candidate) => (
                    <TableRow key={candidate.id} className="hover:bg-white/5 transition-colors border-white/5">
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-3">
                          <Avatar className="w-9 h-9 border border-white/10">
                            <AvatarImage src={candidate.image} alt={candidate.name} />
                            <AvatarFallback>{candidate.name.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col">
                            <span>{candidate.name}</span>
                            <span className="text-xs text-muted-foreground">{candidate.email}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{candidate.role}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={cn(
                          "border-white/10 font-normal",
                          candidate.status === 'Strong Hire' && "bg-green-500/10 text-green-400 border-green-500/20",
                          candidate.status === 'In Review' && "bg-primary/10 text-primary border-primary/20"
                        )}>
                          {candidate.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-12 h-1.5 bg-white/10 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-gradient-to-r from-primary to-accent" 
                              style={{ width: `${candidate.score}%` }}
                            />
                          </div>
                          <span className="text-sm font-bold">{candidate.score}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="text-muted-foreground hover:text-primary"
                            onClick={() => router.push(`/interview/${candidate.id}`)}
                          >
                            <Video className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-accent">
                            <Brain className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          <TabsContent value="capabilities">
            <div className="space-y-6">
              <div className="flex items-center gap-2 mb-4">
                <Zap className="w-5 h-5 text-primary" />
                <h3 className="text-xl font-headline font-bold">Platform Intelligence Overview</h3>
              </div>
              <FeatureGrid />
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

function StatCard({ title, value, icon, trend }: { title: string, value: string, icon: React.ReactNode, trend: string }) {
  return (
    <Card className="glass border-white/5">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="p-2 rounded-lg bg-white/5">{icon}</div>
          <span className="text-xs text-muted-foreground">{trend}</span>
        </div>
        <h3 className="text-sm text-muted-foreground mb-1">{title}</h3>
        <p className="text-3xl font-bold">{value}</p>
      </CardContent>
    </Card>
  );
}
