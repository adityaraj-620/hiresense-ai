
"use client"

import { useEffect, useState, useRef } from 'react';
import { Navbar } from '@/components/shared/navbar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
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
  LayoutDashboard,
  User,
  Briefcase,
  Brain,
  Search,
  PlayCircle,
  Clock,
  FileText,
  Calendar,
  Sparkles
} from 'lucide-react';
import { 
  ResponsiveContainer,
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis
} from 'recharts';
import { useRouter } from 'next/navigation';
import { useUser, useDoc, useMemoFirebase, useFirestore, useCollection } from '@/firebase';
import { doc, setDoc, updateDoc, collection, query, where } from 'firebase/firestore';
import { FeatureGrid } from '@/components/shared/feature-grid';
import { useToast } from '@/hooks/use-toast';
import { parseResume } from '@/ai/flows/automated-resume-parsing';
import { GlowingEffect } from '@/components/ui/glowing-effect';

const mockSkillData = [
  { subject: 'Technical', A: 120, fullMark: 150 },
  { subject: 'Coding', A: 98, fullMark: 150 },
  { subject: 'Aptitude', A: 135, fullMark: 150 },
  { subject: 'DSA', A: 110, fullMark: 150 },
  { subject: 'Communication', A: 140, fullMark: 150 },
];

export default function CandidateDashboard() {
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    firstName: '',
    lastName: '',
    githubUrl: '',
    linkedinUrl: ''
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const userDocRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'users', user.uid);
  }, [user, firestore]);

  const candidateProfileRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'candidate_profiles', user.uid);
  }, [user, firestore]);

  const interviewsQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(collection(firestore, 'interviews'), where('candidateId', '==', user.uid));
  }, [user, firestore]);

  const { data: userData, isLoading: isUserDocLoading } = useDoc(userDocRef);
  const { data: profileData, isLoading: isProfileLoading } = useDoc(candidateProfileRef);
  const { data: interviews, isLoading: isInterviewsLoading } = useCollection(interviewsQuery);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  useEffect(() => {
    if (userData) {
      if (userData.role !== 'Candidate') {
        router.push('/dashboard/hr');
        return;
      }
      setEditData(prev => ({
        ...prev,
        firstName: userData.firstName || '',
        lastName: userData.lastName || ''
      }));
    }
  }, [userData, router]);

  useEffect(() => {
    if (profileData) {
      setEditData(prev => ({
        ...prev,
        githubUrl: profileData.gitHubUrl || '',
        linkedinUrl: profileData.linkedInUrl || ''
      }));
    }
  }, [profileData]);

  const handleSaveProfile = async () => {
    if (!user || !firestore || !userDocRef || !candidateProfileRef) return;
    setIsSaving(true);
    try {
      await updateDoc(userDocRef, {
        firstName: editData.firstName,
        lastName: editData.lastName,
        updatedAt: new Date().toISOString()
      });

      await setDoc(candidateProfileRef, {
        userId: user.uid,
        firstName: editData.firstName,
        lastName: editData.lastName,
        gitHubUrl: editData.githubUrl,
        linkedinUrl: editData.linkedinUrl,
        updatedAt: new Date().toISOString()
      }, { merge: true });

      toast({ title: "Profile Updated", description: "Your changes have been saved successfully." });
      setIsEditing(false);
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Failed to save profile changes." });
    } finally {
      setIsSaving(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      toast({ title: "Uploading Resume", description: "HireSense AI is analyzing your skills..." });

      try {
        const reader = new FileReader();
        reader.onload = async (event) => {
          const base64 = event.target?.result as string;
          try {
            const result = await parseResume({ resumeDataUri: base64 });
            
            await updateDoc(candidateProfileRef!, {
              skills: result.skills,
              experience: result.experience,
              education: result.education,
              updatedAt: new Date().toISOString()
            });

            toast({ 
              title: "Analysis Complete", 
              description: `Extracted ${result.skills.length} skills from your resume.` 
            });
          } catch (err) {
            toast({ variant: "destructive", title: "AI Analysis Failed", description: "We couldn't process this file automatically." });
          }
        };
        reader.readAsDataURL(file);
      } catch (error) {
        toast({ variant: "destructive", title: "Upload Failed", description: "There was an error reading your file." });
      } finally {
        setIsUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    }
  };

  const openUrl = (url?: string) => {
    if (!url) {
      toast({ title: "Link not set", description: "Please edit your profile to add this social link." });
      return;
    }
    const formattedUrl = url.startsWith('http') ? url : `https://${url}`;
    window.open(formattedUrl, '_blank');
  };

  const handleStartTest = (item: any) => {
    if (item.status === 'SCHEDULED') {
      router.push(`/coding-lab?jobId=${item.jobId}&appId=${item.id}`);
    } else if (item.status === 'INTERVIEW_SCHEDULED') {
      router.push(`/interview/${item.id}`);
    } else if (item.status === 'PENDING_SCHEDULE') {
      toast({ title: "Waiting for Slot", description: "HR has approved your resume. They will allot a time slot for your test soon." });
    } else if (item.status === 'PENDING_REVIEW') {
      toast({ title: "Resume Under Review", description: "Your application is currently being screened by HR." });
    }
  };

  if (isUserLoading || isUserDocLoading || !user || !userData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
          <p className="text-sm text-muted-foreground animate-pulse">Syncing Profile...</p>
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
              <h1 className="text-3xl font-headline font-bold tracking-tight">Candidate Hub</h1>
              <p className="text-muted-foreground">Welcome back, {userData.firstName}</p>
            </div>
            <TabsList className="bg-card border border-white/10 p-1">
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
              <div className="w-full lg:w-1/3 space-y-6">
                <Card className="glass border-white/5 overflow-hidden shadow-xl">
                  <div className="h-24 bg-gradient-to-r from-primary/30 via-accent/30 to-purple-500/30" />
                  <CardContent className="p-6 text-center -mt-12">
                    <div className="relative inline-block mb-4">
                      <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-background shadow-2xl bg-card">
                        <img 
                          src={`https://picsum.photos/seed/${user?.uid || 'candidate'}/200/200`} 
                          alt="Avatar" 
                          className="w-full h-full object-cover" 
                        />
                      </div>
                      <div className="absolute bottom-1 right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-background shadow-sm" />
                    </div>
                    
                    <h2 className="text-xl font-headline font-bold">
                      {userData.firstName} {userData.lastName}
                    </h2>
                    <p className="text-xs text-muted-foreground mb-6 uppercase tracking-widest font-bold opacity-70">
                      Software Developer
                    </p>
                    
                    <div className="flex items-center justify-center gap-4 mb-8">
                      <Button 
                        size="icon" 
                        variant="outline" 
                        onClick={() => openUrl(profileData?.gitHubUrl)}
                        className={cn(
                          "rounded-full w-12 h-12 transition-all duration-300",
                          profileData?.gitHubUrl 
                            ? "bg-primary/10 border-primary/30 text-primary hover:bg-primary hover:text-background shadow-lg shadow-primary/20" 
                            : "bg-white/5 border-white/10 text-muted-foreground opacity-50"
                        )}
                        title={profileData?.gitHubUrl || "GitHub profile not set"}
                      >
                        <Github className="w-5 h-5" />
                      </Button>
                      <Button 
                        size="icon" 
                        variant="outline" 
                        onClick={() => openUrl(profileData?.linkedInUrl)}
                        className={cn(
                          "rounded-full w-12 h-12 transition-all duration-300",
                          profileData?.linkedInUrl 
                            ? "bg-accent/10 border-accent/30 text-accent hover:bg-accent hover:text-background shadow-lg shadow-accent/20" 
                            : "bg-white/5 border-white/10 text-muted-foreground opacity-50"
                        )}
                        title={profileData?.linkedInUrl || "LinkedIn profile not set"}
                      >
                        <Linkedin className="w-5 h-5" />
                      </Button>
                      <Button 
                        size="icon" 
                        variant="outline" 
                        disabled={isUploading}
                        onClick={() => fileInputRef.current?.click()}
                        className="rounded-full w-12 h-12 bg-white/5 border-white/10 hover:border-purple-500/50 hover:text-purple-400 transition-all duration-300"
                        title="Upload Resume"
                      >
                        {isUploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
                      </Button>
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleFileUpload} 
                        className="hidden" 
                        accept=".pdf,.doc,.docx"
                      />
                    </div>
                    
                    <Dialog open={isEditing} onOpenChange={setIsEditing}>
                      <DialogTrigger asChild>
                        <Button className="w-full btn-glow bg-gradient-to-r from-primary to-accent text-background font-bold rounded-xl h-11 flex items-center justify-center gap-2">
                          <User className="w-4 h-4" />
                          Update Profiles
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="glass border-white/10 sm:max-w-[425px]">
                        <DialogHeader>
                          <DialogTitle>Profile Information</DialogTitle>
                          <DialogDescription>Add your profile links so recruiters can find you.</DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-6 py-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="firstName">First Name</Label>
                              <input 
                                id="firstName" 
                                value={editData.firstName} 
                                onChange={(e) => setEditData({...editData, firstName: e.target.value})}
                                className="flex h-10 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="lastName">Last Name</Label>
                              <input 
                                id="lastName" 
                                value={editData.lastName} 
                                onChange={(e) => setEditData({...editData, lastName: e.target.value})}
                                className="flex h-10 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="github" className="flex items-center gap-2">
                              <Github className="w-4 h-4" /> GitHub URL
                            </Label>
                            <input 
                              id="github" 
                              placeholder="github.com/username"
                              value={editData.githubUrl} 
                              onChange={(e) => setEditData({...editData, githubUrl: e.target.value})}
                              className="flex h-10 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="linkedin" className="flex items-center gap-2">
                              <Linkedin className="w-4 h-4" /> LinkedIn URL
                            </Label>
                            <input 
                              id="linkedin" 
                              placeholder="linkedin.com/in/username"
                              value={editData.linkedinUrl} 
                              onChange={(e) => setEditData({...editData, linkedinUrl: e.target.value})}
                              className="flex h-10 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button 
                            onClick={handleSaveProfile} 
                            disabled={isSaving}
                            className="bg-primary text-background font-bold w-full h-11"
                          >
                            {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                            Save Profile
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </CardContent>
                </Card>

                <Card className="glass border-white/5 shadow-lg">
                  <CardHeader>
                    <CardTitle className="text-sm font-headline font-bold flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-primary" />
                      Candidate Skills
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

              <div className="flex-1 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="relative group">
                    <GlowingEffect spread={40} glow={true} disabled={false} proximity={64} inactiveZone={0.01} borderWidth={2} />
                    <Card 
                      onClick={() => router.push('/jobs/explore')}
                      className="relative h-full glass border-primary/20 bg-primary/10 hover:bg-primary/20 transition-all cursor-pointer shadow-sm overflow-hidden"
                    >
                      <CardContent className="p-6">
                        <div className="flex flex-col items-center text-center gap-3">
                          <div className="p-3 rounded-xl bg-primary text-background group-hover:scale-110 transition-transform shadow-lg shadow-primary/20">
                            <Search className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="font-headline font-bold">Find Jobs</h3>
                            <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Explore Roles</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  <div className="relative group">
                    <GlowingEffect spread={40} glow={true} disabled={false} proximity={64} inactiveZone={0.01} borderWidth={2} />
                    <Card 
                      onClick={() => router.push('/interview/live-session')}
                      className="relative h-full glass border-white/5 bg-card hover:bg-white/5 transition-all cursor-pointer shadow-sm overflow-hidden"
                    >
                      <CardContent className="p-6">
                        <div className="flex flex-col items-center text-center gap-3">
                          <div className="p-3 rounded-xl bg-accent/20 text-accent group-hover:scale-110 transition-transform">
                            <Video className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="font-headline font-bold">Live Room</h3>
                            <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Join Calls</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  <div className="relative group">
                    <GlowingEffect spread={40} glow={true} disabled={false} proximity={64} inactiveZone={0.01} borderWidth={2} />
                    <Card 
                      onClick={() => router.push('/coding-lab')}
                      className="relative h-full glass border-white/5 bg-card hover:bg-white/5 transition-all cursor-pointer shadow-sm overflow-hidden"
                    >
                      <CardContent className="p-6">
                        <div className="flex flex-col items-center text-center gap-3">
                          <div className="p-3 rounded-xl bg-white/5 text-primary group-hover:scale-110 transition-transform">
                            <Code className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="font-headline font-bold">Coding Lab</h3>
                            <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Practice</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  <div className="relative group">
                    <GlowingEffect spread={40} glow={true} disabled={false} proximity={64} inactiveZone={0.01} borderWidth={2} />
                    <Card 
                      onClick={() => router.push('/soft-skills-lab')}
                      className="relative h-full glass border-white/5 bg-card hover:bg-white/5 transition-all cursor-pointer shadow-sm overflow-hidden"
                    >
                      <CardContent className="p-6">
                        <div className="flex flex-col items-center text-center gap-3">
                          <div className="p-3 rounded-xl bg-purple-500/20 text-purple-400 group-hover:scale-110 transition-transform">
                            <Sparkles className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="font-headline font-bold">Skills Hub</h3>
                            <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Soft Skills</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>

                <Card className="glass border-white/5 shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle className="font-headline font-bold">Application Status</CardTitle>
                      <CardDescription>Track your progress and launch assessments</CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {isInterviewsLoading ? (
                        <div className="flex flex-col items-center justify-center py-12 gap-4">
                          <Loader2 className="w-8 h-8 text-primary animate-spin" />
                          <p className="text-sm text-muted-foreground">Loading applications...</p>
                        </div>
                      ) : interviews && interviews.length > 0 ? (
                        interviews.map((item: any) => (
                          <div 
                            key={item.id} 
                            className="flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors group cursor-pointer border border-transparent hover:border-primary/20" 
                            onClick={() => handleStartTest(item)}
                          >
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-lg bg-card flex items-center justify-center font-bold text-lg text-primary border border-white/10 shadow-inner">
                                {item.company?.charAt(0) || <Briefcase className="w-5 h-5" />}
                              </div>
                              <div>
                                <h4 className="font-bold text-sm">{item.company || 'Tech Company'}</h4>
                                <p className="text-xs text-muted-foreground">{item.title || 'Role'} • Applied {new Date(item.createdAt).toLocaleDateString()}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-6">
                              <div className="hidden md:block text-right">
                                {item.status === 'SCHEDULED' ? (
                                  <div className="flex flex-col items-end">
                                    <div className="flex items-center gap-2 text-primary font-bold text-xs">
                                      <Clock className="w-3 h-3" /> Technical Test
                                    </div>
                                    {item.date && (
                                      <div className="flex items-center gap-1 text-[10px] text-muted-foreground mt-1 font-medium">
                                        <Calendar className="w-2.5 h-2.5" />
                                        {new Date(item.date).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                      </div>
                                    )}
                                  </div>
                                ) : item.status === 'INTERVIEW_SCHEDULED' ? (
                                  <div className="flex flex-col items-end">
                                    <div className="flex items-center gap-2 text-accent font-bold text-xs">
                                      <Video className="w-3 h-3" /> Live Interview
                                    </div>
                                    {item.date && (
                                      <div className="flex items-center gap-1 text-[10px] text-muted-foreground mt-1 font-medium">
                                        <Calendar className="w-2.5 h-2.5" />
                                        {new Date(item.date).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                      </div>
                                    )}
                                  </div>
                                ) : item.status === 'PENDING_SCHEDULE' ? (
                                  <div className="text-primary text-xs font-bold flex items-center gap-2">
                                    <User className="w-3 h-3" /> Approved: Waitlisting
                                  </div>
                                ) : item.status === 'PENDING_REVIEW' ? (
                                  <div className="text-purple-400 text-xs font-bold flex items-center gap-2">
                                    <Clock className="w-3 h-3" /> Application Pending
                                  </div>
                                ) : (
                                  <div className="text-green-400 text-xs font-bold">Round Complete</div>
                                )}
                              </div>
                              <div className={cn(
                                "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                                item.status === 'COMPLETED' && "bg-green-400/10 text-green-400 border border-green-500/20",
                                item.status === 'SCHEDULED' && "bg-primary/20 text-primary border border-primary/30 animate-pulse",
                                item.status === 'INTERVIEW_SCHEDULED' && "bg-accent/20 text-accent border border-accent/30 animate-pulse",
                                item.status === 'PENDING_SCHEDULE' && "bg-primary/10 text-primary border border-primary/20",
                                item.status === 'PENDING_REVIEW' && "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                              )}>
                                {item.status === 'SCHEDULED' ? 'TEST READY' : item.status === 'INTERVIEW_SCHEDULED' ? 'LIVE NOW' : item.status?.replace('_', ' ') || 'PENDING'}
                              </div>
                              {item.status === 'SCHEDULED' ? (
                                <Button size="sm" className="bg-primary text-background font-bold gap-2 group-hover:scale-105 transition-transform">
                                  <PlayCircle className="w-4 h-4" /> Start Test
                                </Button>
                              ) : item.status === 'INTERVIEW_SCHEDULED' ? (
                                <Button size="sm" className="bg-accent text-background font-bold gap-2 group-hover:scale-105 transition-transform">
                                  <Video className="w-4 h-4" /> Join Call
                                </Button>
                              ) : (
                                <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                              )}
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-12 space-y-4 opacity-50">
                          <Briefcase className="w-12 h-12 mx-auto text-muted-foreground" />
                          <div>
                            <p className="text-sm font-bold">No Applications Yet</p>
                            <p className="text-xs text-muted-foreground">Your interview invitations will appear here.</p>
                            <Button variant="link" className="text-primary text-xs mt-2" onClick={() => router.push('/jobs/explore')}>
                              Browse available jobs
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="capabilities">
            <div className="relative p-1">
              <GlowingEffect spread={60} glow={true} disabled={false} proximity={120} inactiveZone={0.01} borderWidth={3} />
              <div className="relative space-y-6 bg-card/80 p-8 rounded-[1.25rem] border border-white/5 shadow-2xl backdrop-blur-sm">
                <div className="flex items-center gap-2 mb-4">
                  <Zap className="w-5 h-5 text-accent" />
                  <h3 className="text-xl font-headline font-bold">Platform Intelligence</h3>
                </div>
                <FeatureGrid />
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
