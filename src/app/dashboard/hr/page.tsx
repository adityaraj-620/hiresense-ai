
"use client"

import { useEffect, useState } from 'react';
import { Navbar } from '@/components/shared/navbar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { cn } from '@/lib/utils';
import { 
  Users, 
  Plus, 
  Brain, 
  Clock, 
  Video,
  Loader2,
  Zap,
  Briefcase,
  BarChart3,
  CalendarDays,
  FileText,
  UserCheck,
  XCircle,
  Eye,
  Trash2
} from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useRouter } from 'next/navigation';
import { useUser, useDoc, useMemoFirebase, useFirestore, useCollection } from '@/firebase';
import { doc, collection, query, where, updateDoc, getDocs } from 'firebase/firestore';
import { deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { useToast } from '@/hooks/use-toast';
import { GlowingEffect } from '@/components/ui/glowing-effect';

const mockChartData = [
  { name: 'Applied', value: 45, color: 'hsl(var(--primary))' },
  { name: 'Shortlisted', value: 20, color: 'hsl(var(--accent))' },
  { name: 'Interview', value: 12, color: 'hsl(var(--chart-3))' },
  { name: 'Hired', value: 4, color: 'hsl(var(--chart-5))' },
];

export default function HRDashboard() {
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const [selectedApp, setSelectedApp] = useState<any>(null);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const userDocRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'users', user.uid);
  }, [user, firestore]);

  const candidatesQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(collection(firestore, 'users'), where('role', '==', 'Candidate'));
  }, [firestore, user]);

  const jobsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(collection(firestore, 'jobs'), where('hrId', '==', user.uid));
  }, [firestore, user]);

  const appsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(collection(firestore, 'interviews'), where('hrId', '==', user.uid));
  }, [firestore, user]);

  const { data: userData, isLoading: isDataLoading } = useDoc(userDocRef);
  const { data: candidates, isLoading: isCandidatesLoading } = useCollection(candidatesQuery);
  const { data: jobs, isLoading: isJobsLoading } = useCollection(jobsQuery);
  const { data: applications, isLoading: isAppsLoading } = useCollection(appsQuery);

  useEffect(() => {
    if (isUserLoading || isDataLoading) return;
    if (!user) {
      router.push('/login');
      return;
    }
    if (userData && userData.role !== 'HR') {
      router.push('/dashboard/candidate');
    }
  }, [user, isUserLoading, userData, isDataLoading, router]);

  const handleApproveResume = async (appId: string) => {
    if (!firestore) return;
    setIsProcessing(true);
    try {
      const appRef = doc(firestore, 'interviews', appId);
      await updateDoc(appRef, {
        status: 'PENDING_SCHEDULE',
        updatedAt: new Date().toISOString()
      });
      toast({ title: "Application Approved", description: "Candidate has been moved to the scheduling pool." });
      setIsReviewOpen(false);
    } catch (e) {
      toast({ variant: "destructive", title: "Error", description: "Failed to approve application." });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRejectApplication = async (appId: string) => {
    if (!firestore) return;
    setIsProcessing(true);
    try {
      const appRef = doc(firestore, 'interviews', appId);
      await updateDoc(appRef, {
        status: 'REJECTED',
        updatedAt: new Date().toISOString()
      });
      toast({ title: "Application Rejected", description: "Candidate notified of the decision." });
      setIsReviewOpen(false);
    } catch (e) {
      toast({ variant: "destructive", title: "Error", description: "Failed to reject application." });
    } finally {
      setIsProcessing(false);
    }
  };

  const allotSlot = async (appId: string) => {
    if (!firestore) return;
    try {
      const appRef = doc(firestore, 'interviews', appId);
      await updateDoc(appRef, {
        status: 'SCHEDULED',
        date: new Date(Date.now() + 86400000).toISOString(),
        updatedAt: new Date().toISOString()
      });
      toast({ title: "Slot Allotted", description: "Candidate has been notified of the 24h testing window." });
    } catch (e) {
      toast({ variant: "destructive", title: "Error", description: "Failed to allot slot." });
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    if (!firestore || !user) return;
    
    try {
      // 1. Find and delete all applications (interviews) associated with this job
      // We must include the hrId in the query to satisfy the Firestore Security Rules for listing
      const appsSearchQuery = query(
        collection(firestore, 'interviews'), 
        where('jobId', '==', jobId),
        where('hrId', '==', user.uid)
      );
      const appsSnapshot = await getDocs(appsSearchQuery);
      
      appsSnapshot.docs.forEach(appDoc => {
        deleteDocumentNonBlocking(appDoc.ref);
      });

      // 2. Delete the job posting itself
      const jobRef = doc(firestore, 'jobs', jobId);
      deleteDocumentNonBlocking(jobRef);
      
      toast({ 
        title: "Recruitment Removed", 
        description: `Job posting and ${appsSnapshot.docs.length} applications have been deleted.` 
      });
    } catch (e) {
      console.error("Deletion failed:", e);
      toast({ variant: "destructive", title: "Error", description: "Failed to remove the recruitment process." });
    }
  };

  if (isUserLoading || isDataLoading || !user || !userData) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-4">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
        <p className="text-sm text-muted-foreground animate-pulse">Authenticating HR Workspace...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 pt-24 pb-12">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-headline font-bold">HR Workspace</h1>
            <p className="text-muted-foreground">Manage your company's talent and job postings.</p>
          </div>
          <div className="flex gap-3">
            <Button onClick={() => router.push('/jobs/new')} className="btn-glow bg-gradient-to-r from-primary to-accent text-background font-bold">
              <Plus className="w-4 h-4 mr-2" /> New Job Posting
            </Button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
          <StatCard title="Total Candidates" value={candidates?.length.toString() || "0"} icon={<Users className="text-primary" />} trend="Talent Pool" />
          <StatCard title="Active Jobs" value={jobs?.filter(j => j.status === 'Published').length.toString() || "0"} icon={<Briefcase className="text-accent" />} trend="Live Now" />
          <StatCard title="Pending Resume" value={applications?.filter(a => a.status === 'PENDING_REVIEW').length.toString() || "0"} icon={<FileText className="text-purple-400" />} trend="New Leads" />
          <StatCard title="Waitlisted" value={applications?.filter(a => a.status === 'PENDING_SCHEDULE').length.toString() || "0"} icon={<Clock className="text-primary" />} trend="Approved" />
        </div>

        <Tabs defaultValue="applications" className="space-y-6">
          <TabsList className="bg-card border border-white/10">
            <TabsTrigger value="applications" className="flex items-center gap-2"><Briefcase className="w-4 h-4" /> Applications</TabsTrigger>
            <TabsTrigger value="jobs" className="flex items-center gap-2"><Zap className="w-4 h-4" /> Job Postings</TabsTrigger>
            <TabsTrigger value="candidates" className="flex items-center gap-2"><Users className="w-4 h-4" /> Talent Hub</TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2"><BarChart3 className="w-4 h-4" /> Analytics</TabsTrigger>
          </TabsList>

          <div className="relative p-1">
            <GlowingEffect spread={40} glow={true} disabled={false} proximity={64} inactiveZone={0.01} borderWidth={2} />
            <div className="relative rounded-xl overflow-hidden bg-card/50 backdrop-blur-sm border border-white/5">
              <TabsContent value="applications" className="mt-0">
                <Card className="bg-transparent border-none shadow-none">
                  <Table>
                    <TableHeader className="bg-white/5">
                      <TableRow>
                        <TableHead>Candidate</TableHead>
                        <TableHead>Job Role</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Applied At</TableHead>
                        <TableHead className="text-right">Workflow</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {isAppsLoading ? (
                        <TableRow><TableCell colSpan={5} className="text-center py-12"><Loader2 className="animate-spin mx-auto text-primary" /></TableCell></TableRow>
                      ) : applications?.length ? (
                        applications.map(app => (
                          <TableRow key={app.id}>
                            <TableCell className="font-medium">Candidate #{app.candidateId?.slice(0, 5)}</TableCell>
                            <TableCell className="text-muted-foreground">{app.title}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className={cn(
                                app.status === 'PENDING_REVIEW' ? 'border-purple-500/30 text-purple-400 bg-purple-500/5' : 
                                app.status === 'PENDING_SCHEDULE' ? 'border-primary/30 text-primary bg-primary/5' : 
                                app.status === 'SCHEDULED' ? 'border-accent/30 text-accent bg-accent/5' : 
                                app.status === 'COMPLETED' ? 'border-blue-500/30 text-blue-400 bg-blue-500/5' :
                                app.status === 'INTERVIEW_SCHEDULED' ? 'border-green-500/30 text-green-400 bg-green-500/5' :
                                'border-white/10 text-muted-foreground'
                              )}>
                                {app.status?.replace('_', ' ')}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-xs text-muted-foreground">{new Date(app.createdAt).toLocaleDateString()}</TableCell>
                            <TableCell className="text-right">
                              {app.status === 'PENDING_REVIEW' ? (
                                <Button size="sm" onClick={() => { setSelectedApp(app); setIsReviewOpen(true); }} className="bg-purple-500 text-white font-bold gap-2">
                                  <FileText className="w-3 h-3" /> Review Resume
                                </Button>
                              ) : app.status === 'PENDING_SCHEDULE' ? (
                                <Button size="sm" onClick={() => allotSlot(app.id)} className="bg-primary text-background font-bold gap-2">
                                  <CalendarDays className="w-3 h-3" /> Allot Slot
                                </Button>
                              ) : app.status === 'COMPLETED' || app.status === 'INTERVIEW_SCHEDULED' ? (
                                <Button size="sm" variant="outline" onClick={() => router.push(`/interview/${app.id}`)} className="border-primary/20 text-primary gap-2">
                                  <Eye className="w-3 h-3" /> {app.status === 'COMPLETED' ? 'Review Results' : 'View Interview'}
                                </Button>
                              ) : (
                                <Button variant="ghost" size="sm" disabled>Processed</Button>
                              )}
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow><TableCell colSpan={5} className="text-center py-12 text-muted-foreground">No applications to review.</TableCell></TableRow>
                      )}
                    </TableBody>
                  </Table>
                </Card>
              </TabsContent>

              <TabsContent value="jobs" className="mt-0">
                <Card className="bg-transparent border-none shadow-none">
                  <Table>
                    <TableHeader className="bg-white/5">
                      <TableRow>
                        <TableHead>Job Title</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Questions</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {isJobsLoading ? (
                        <TableRow><TableCell colSpan={5} className="text-center py-12"><Loader2 className="animate-spin mx-auto text-primary" /></TableCell></TableRow>
                      ) : jobs?.length ? (
                        jobs.map(job => (
                          <TableRow key={job.id}>
                            <TableCell className="font-bold">{job.title}</TableCell>
                            <TableCell>
                              <Badge variant={job.status === 'Published' ? 'default' : 'outline'} className={job.status === 'Published' ? 'bg-green-500/20 text-green-400 border-green-500/30' : ''}>
                                {job.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-muted-foreground">{job.location}</TableCell>
                            <TableCell>{job.selectedQuestionIds?.length || 0} selected</TableCell>
                            <TableCell className="text-right flex items-center justify-end gap-2">
                              <Button variant="ghost" size="sm" className="text-primary hover:text-primary hover:bg-primary/10" onClick={() => router.push(`/jobs/new?edit=${job.id}`)}>Edit</Button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive hover:bg-destructive/10">
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent className="glass border-white/10">
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      This will permanently delete the <strong>{job.title}</strong> recruitment process and ALL associated candidate applications. Candidates will no longer see this in their hubs.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel className="bg-white/5 border-white/10">Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => handleDeleteJob(job.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                      Delete Everything
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow><TableCell colSpan={5} className="text-center py-12 text-muted-foreground">No jobs posted yet.</TableCell></TableRow>
                      )}
                    </TableBody>
                  </Table>
                </Card>
              </TabsContent>

              <TabsContent value="candidates" className="mt-0">
                <Card className="bg-transparent border-none shadow-none">
                  <Table>
                    <TableHeader className="bg-white/5">
                      <TableRow>
                        <TableHead>Candidate</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {isCandidatesLoading ? (
                        <TableRow><TableCell colSpan={3} className="text-center py-12"><Loader2 className="animate-spin mx-auto text-primary" /></TableCell></TableRow>
                      ) : candidates?.length ? (
                        candidates.map(c => (
                          <TableRow key={c.id}>
                            <TableCell className="flex items-center gap-3">
                              <Avatar className="w-8 h-8"><AvatarImage src={`https://picsum.photos/seed/${c.id}/100`} /><AvatarFallback>{c.firstName?.[0] || 'U'}</AvatarFallback></Avatar>
                              <span className="font-medium">{c.firstName} {c.lastName}</span>
                            </TableCell>
                            <TableCell className="text-muted-foreground">{c.email}</TableCell>
                            <TableCell className="text-right">
                              <Button variant="ghost" size="icon" className="hover:text-primary"><Video className="w-4 h-4" /></Button>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow><TableCell colSpan={3} className="text-center py-12 text-muted-foreground">No candidates registered yet.</TableCell></TableRow>
                      )}
                    </TableBody>
                  </Table>
                </Card>
              </TabsContent>

              <TabsContent value="analytics" className="mt-0 p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card className="glass border-white/5 p-6">
                    <CardHeader className="p-0 mb-6">
                      <CardTitle className="text-sm font-bold uppercase tracking-widest text-primary">Hiring Funnel</CardTitle>
                    </CardHeader>
                    <div className="h-[300px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={mockChartData}>
                          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#999', fontSize: 12 }} />
                          <YAxis hide />
                          <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333' }} />
                          <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                            {mockChartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </Card>
                  <Card className="glass border-white/5 p-6 flex flex-col justify-center text-center space-y-4">
                    <div className="p-4 rounded-full bg-accent/10 w-16 h-16 mx-auto flex items-center justify-center">
                      <UserCheck className="w-8 h-8 text-accent" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold">82%</h3>
                      <p className="text-sm text-muted-foreground">Application Conversion Rate</p>
                    </div>
                    <div className="pt-4 border-t border-white/5 grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-muted-foreground uppercase">Interviews</p>
                        <p className="font-bold">24</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground uppercase">Avg Time</p>
                        <p className="font-bold">4.2 days</p>
                      </div>
                    </div>
                  </Card>
                </div>
              </TabsContent>
            </div>
          </div>
        </Tabs>

        {/* Resume Review Dialog */}
        <Dialog open={isReviewOpen} onOpenChange={setIsReviewOpen}>
          <DialogContent className="glass border-white/10 sm:max-w-xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" />
                Review Candidate Application
              </DialogTitle>
              <DialogDescription>
                Analyze the candidate's resume and AI-parsed skills before approving them for the technical round.
              </DialogDescription>
            </DialogHeader>

            {selectedApp && (
              <div className="space-y-6 py-4">
                <div className="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/10">
                  <Avatar className="w-12 h-12">
                    <AvatarFallback className="bg-primary/20 text-primary font-bold">
                      C
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h4 className="font-bold">Candidate #{selectedApp.candidateId?.slice(0, 8)}</h4>
                    <p className="text-xs text-muted-foreground">Applied for: {selectedApp.title}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <h5 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">AI Parsed Skills</h5>
                  <div className="flex flex-wrap gap-2">
                    {selectedApp.parsedSkills?.length > 0 ? (
                      selectedApp.parsedSkills.map((skill: string) => (
                        <Badge key={skill} variant="secondary" className="bg-primary/10 text-primary border-primary/20">{skill}</Badge>
                      ))
                    ) : (
                      <p className="text-xs text-muted-foreground">No skills extracted.</p>
                    )}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/20">
                  <div className="flex items-center gap-2 mb-2 text-blue-400">
                    <Brain className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase">HireSense Insight</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    This candidate demonstrates a strong alignment with the core skills required for {selectedApp.title}. 
                    Recommend approving for the technical assessment phase.
                  </p>
                </div>
              </div>
            )}

            <DialogFooter className="gap-2 sm:gap-0">
              <Button 
                variant="outline" 
                onClick={() => handleRejectApplication(selectedApp?.id)}
                disabled={isProcessing}
                className="border-white/10 text-destructive hover:bg-destructive/10"
              >
                <XCircle className="w-4 h-4 mr-2" /> Reject
              </Button>
              <Button 
                onClick={() => handleApproveResume(selectedApp?.id)}
                disabled={isProcessing}
                className="bg-primary text-background font-bold px-8"
              >
                {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <UserCheck className="w-4 h-4 mr-2" />}
                Approve for Interview
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}

function StatCard({ title, value, icon, trend }: { title: string, value: string, icon: React.ReactNode, trend: string }) {
  return (
    <Card className="glass border-white/5 p-6">
      <div className="flex justify-between items-start mb-4">
        <div className="p-2 rounded-lg bg-white/5">{icon}</div>
        <span className="text-[10px] font-bold uppercase text-muted-foreground">{trend}</span>
      </div>
      <h3 className="text-xs text-muted-foreground uppercase font-bold">{title}</h3>
      <p className="text-3xl font-bold mt-1">{value}</p>
    </Card>
  );
}
