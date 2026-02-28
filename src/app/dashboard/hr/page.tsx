
"use client"

import { useEffect, useState } from 'react';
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
  Zap,
  Briefcase
} from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useRouter } from 'next/navigation';
import { useUser, useDoc, useMemoFirebase, useFirestore, useCollection } from '@/firebase';
import { doc, collection, query, where } from 'firebase/firestore';
import { FeatureGrid } from '@/components/shared/feature-grid';

export default function HRDashboard() {
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const userDocRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'users', user.uid);
  }, [user, firestore]);

  const candidatesQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(collection(firestore, 'users'), where('role', '==', 'Candidate'));
  }, [firestore, user]);

  const activeInterviewsQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(collection(firestore, 'interviews'), where('hrId', '==', user.uid));
  }, [user, firestore]);

  const { data: userData, isLoading: isDataLoading } = useDoc(userDocRef);
  const { data: candidates, isLoading: isCandidatesLoading } = useCollection(candidatesQuery);
  const { data: interviews, isLoading: isInterviewsLoading } = useCollection(activeInterviewsQuery);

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
          <StatCard title="Total Candidates" value={candidates?.length.toString() || "0"} icon={<Users className="text-primary" />} trend="Registered" />
          <StatCard title="Active Interviews" value={interviews?.length.toString() || "0"} icon={<Clock className="text-accent" />} trend="In pipeline" />
          <StatCard title="Completed" value={interviews?.filter(i => i.status === 'COMPLETED').length.toString() || "0"} icon={<CheckCircle2 className="text-green-400" />} trend="Evaluated" />
          <StatCard title="Scheduled" value={interviews?.filter(i => i.status === 'SCHEDULED').length.toString() || "0"} icon={<Briefcase className="text-purple-400" />} trend="Upcoming" />
        </div>

        <Tabs defaultValue="all" className="space-y-6">
          <div className="flex items-center justify-between">
            <TabsList className="bg-card border border-white/10">
              <TabsTrigger value="all">All Candidates</TabsTrigger>
              <TabsTrigger value="capabilities">AI Capabilities</TabsTrigger>
            </TabsList>
            
            <div className="relative w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search candidates..." className="pl-10 bg-card border-white/10" />
            </div>
          </div>

          <TabsContent value="all">
            <Card className="glass border-white/5 overflow-hidden">
              {isCandidatesLoading ? (
                <div className="p-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
              ) : candidates && candidates.length > 0 ? (
                <Table>
                  <TableHeader className="bg-white/5">
                    <TableRow>
                      <TableHead>Candidate</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {candidates.map((candidate) => (
                      <TableRow key={candidate.id} className="hover:bg-white/5 transition-colors border-white/5">
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-3">
                            <Avatar className="w-9 h-9 border border-white/10">
                              <AvatarImage src={`https://picsum.photos/seed/${candidate.id}/100/100`} alt={candidate.firstName} />
                              <AvatarFallback>{candidate.firstName.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div className="flex flex-col">
                              <span>{candidate.firstName} {candidate.lastName}</span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="border-white/10 font-normal bg-primary/10 text-primary">
                            Verified
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">{candidate.email}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="text-muted-foreground hover:text-primary"
                              title="Invite to Interview"
                            >
                              <Video className="w-4 h-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="text-muted-foreground hover:text-accent"
                              title="View AI Profile"
                            >
                              <Brain className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="p-12 text-center text-muted-foreground">No candidates registered yet.</div>
              )}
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
