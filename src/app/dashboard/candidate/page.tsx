"use client"

import { useEffect, useState, useRef } from 'react';
import { Navbar } from '@/components/shared/navbar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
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
  ExternalLink,
  CheckCircle2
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
import { doc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { FeatureGrid } from '@/components/shared/feature-grid';
import { useToast } from '@/hooks/use-toast';
import { parseResume } from '@/ai/flows/automated-resume-parsing';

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
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // State for profile editing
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

  const { data: userData, isLoading: isUserDocLoading } = useDoc(userDocRef);
  const { data: profileData, isLoading: isProfileLoading } = useDoc(candidateProfileRef);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  useEffect(() => {
    if (!isUserLoading && !isUserDocLoading && user && userData) {
      if (userData.role !== 'Candidate') {
        router.push('/dashboard/hr');
      }
      setEditData({
        firstName: userData.firstName || '',
        lastName: userData.lastName || '',
        githubUrl: profileData?.gitHubUrl || '',
        linkedinUrl: profileData?.linkedInUrl || ''
      });
    }
  }, [userData, profileData, isUserDocLoading, isUserLoading, user, router]);

  const handleSaveProfile = async () => {
    if (!user || !firestore) return;
    setIsSaving(true);
    try {
      // Update User collection (names)
      await updateDoc(userDocRef!, {
        firstName: editData.firstName,
        lastName: editData.lastName,
        updatedAt: new Date().toISOString()
      });

      // Update or create Candidate Profile
      await setDoc(candidateProfileRef!, {
        userId: user.uid,
        firstName: editData.firstName,
        lastName: editData.lastName,
        gitHubUrl: editData.githubUrl,
        linkedInUrl: editData.linkedinUrl,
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
    if (!file || !user) return;

    setIsUploading(true);
    toast({ title: "Uploading Resume", description: "HireSense AI is analyzing your skills..." });

    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64 = event.target?.result as string;
        try {
          const result = await parseResume({ resumeDataUri: base64 });
          
          // Update profile with extracted info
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
          console.error(err);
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
  };

  if (isUserLoading || isUserDocLoading || !user || !userData || userData.role !== 'Candidate') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
          <p className="text-sm text-muted-foreground animate-pulse">Verifying Candidate Hub...</p>
        </div>
      </div>
    );
  }

  const openUrl = (url?: string) => {
    if (url) {
      window.open(url.startsWith('http') ? url : `https://${url}`, '_blank');
    } else {
      toast({ title: "Link not set", description: "Please edit your profile to add this social link." });
    }
  };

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
                <Card className="glass border-white/5 overflow-hidden">
                  <div className="h-24 bg-gradient-to-r from-primary/20 via-accent/20 to-purple-500/20" />
                  <CardContent className="p-6 text-center -mt-12">
                    <div className="relative inline-block mb-4">
                      <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-background shadow-xl">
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
                    <p className="text-sm text-muted-foreground mb-6">Full Stack Developer</p>
                    
                    <div className="flex items-center justify-center gap-3 mb-6">
                      <Button 
                        size="icon" 
                        variant="ghost" 
                        onClick={() => openUrl(profileData?.gitHubUrl)}
                        className="rounded-xl bg-white/5 hover:bg-primary/20 hover:text-primary transition-all"
                      >
                        <Github className="w-4 h-4" />
                      </Button>
                      <Button 
                        size="icon" 
                        variant="ghost" 
                        onClick={() => openUrl(profileData?.linkedInUrl)}
                        className="rounded-xl bg-white/5 hover:bg-accent/20 hover:text-accent transition-all"
                      >
                        <Linkedin className="w-4 h-4" />
                      </Button>
                      <Button 
                        size="icon" 
                        variant="ghost" 
                        disabled={isUploading}
                        onClick={() => fileInputRef.current?.click()}
                        className="rounded-xl bg-white/5 hover:bg-purple-500/20 hover:text-purple-400 transition-all"
                      >
                        {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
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
                        <Button className="w-full btn-glow bg-gradient-to-r from-primary to-accent text-background font-bold rounded-xl h-11">
                          Edit Profile
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="glass border-white/10 sm:max-w-[425px]">
                        <DialogHeader>
                          <DialogTitle>Edit Profile</DialogTitle>
                          <DialogDescription>Update your personal information and social links.</DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="firstName">First Name</Label>
                              <Input 
                                id="firstName" 
                                value={editData.firstName} 
                                onChange={(e) => setEditData({...editData, firstName: e.target.value})}
                                className="bg-white/5 border-white/10"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="lastName">Last Name</Label>
                              <Input 
                                id="lastName" 
                                value={editData.lastName} 
                                onChange={(e) => setEditData({...editData, lastName: e.target.value})}
                                className="bg-white/5 border-white/10"
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="github">GitHub URL</Label>
                            <Input 
                              id="github" 
                              placeholder="github.com/username"
                              value={editData.githubUrl} 
                              onChange={(e) => setEditData({...editData, githubUrl: e.target.value})}
                              className="bg-white/5 border-white/10"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="linkedin">LinkedIn URL</Label>
                            <Input 
                              id="linkedin" 
                              placeholder="linkedin.com/in/username"
                              value={editData.linkedinUrl} 
                              onChange={(e) => setEditData({...editData, linkedinUrl: e.target.value})}
                              className="bg-white/5 border-white/10"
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
                            Save Changes
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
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

                {profileData?.skills && profileData.skills.length > 0 && (
                  <Card className="glass border-white/5">
                    <CardHeader>
                      <CardTitle className="text-sm font-headline font-bold flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-accent" />
                        AI Detected Skills
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-wrap gap-2">
                      {profileData.skills.map((skill: string, i: number) => (
                        <div key={i} className="px-2 py-1 rounded-md bg-white/5 text-[10px] font-medium border border-white/5">
                          {skill}
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Main Content Area */}
              <div className="flex-1 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Card 
                    onClick={() => router.push('/interview/live-session-123')}
                    className="glass border-white/5 bg-primary/5 hover:bg-primary/10 transition-all cursor-pointer group hover:scale-[1.02]"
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
                  <Card className="glass border-white/5 bg-accent/5 hover:bg-accent/10 transition-all cursor-pointer group hover:scale-[1.02]">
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

                <Card className="glass border-white/5 shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle className="font-headline font-bold">Recent Interviews</CardTitle>
                      <CardDescription>Your performance across applications</CardDescription>
                    </div>
                    <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80 hover:bg-primary/10">View All</Button>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {mockInterviewHistory.map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors group cursor-pointer" onClick={() => item.status === 'In Progress' && router.push(`/interview/${item.company.toLowerCase()}-session`)}>
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-lg bg-card flex items-center justify-center font-bold text-lg text-primary border border-white/5 shadow-inner">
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
                              item.status === 'Completed' && "bg-green-400/10 text-green-400 border border-green-400/20",
                              item.status === 'In Progress' && "bg-primary/10 text-primary border border-primary/20",
                              item.status === 'Rejected' && "bg-destructive/10 text-destructive border border-destructive/20"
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
