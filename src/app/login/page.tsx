"use client"

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { BrainCircuit, ArrowLeft, Loader2, User, Building2, Mail } from 'lucide-react';
import Link from 'next/link';
import { useAuth, useFirestore } from '@/firebase';
import { 
  signInWithEmailAndPassword, 
  GoogleAuthProvider, 
  GithubAuthProvider, 
  signInWithPopup,
  sendPasswordResetEmail,
  type AuthProvider
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [forgotEmail, setForgotEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isForgotLoading, setIsForgotLoading] = useState(false);
  const [isForgotOpen, setIsForgotOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'Candidate' | 'HR'>('Candidate');
  
  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  const handleLogin = async () => {
    if (!email || !password) {
      toast({ variant: "destructive", title: "Error", description: "Email and password are required." });
      return;
    }

    setIsLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) {
        const userData = userDoc.data();
        const role = userData.role;

        if (role !== activeTab) {
          toast({ 
            variant: "destructive", 
            title: "Incorrect Role", 
            description: `This account is registered as a ${role}. Please log in using the ${role} tab.` 
          });
          setIsLoading(false);
          return;
        }

        toast({ title: "Welcome back!", description: `Logged in as ${role}.` });
        router.push(role === 'HR' ? '/dashboard/hr' : '/dashboard/candidate');
      } else {
        router.push('/dashboard/candidate');
      }
    } catch (error: any) {
      console.error(error);
      toast({ variant: "destructive", title: "Login Failed", description: "Invalid email or password." });
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    const trimmedEmail = forgotEmail.trim();
    if (!trimmedEmail) {
      toast({ variant: "destructive", title: "Error", description: "Please enter your email address." });
      return;
    }

    setIsForgotLoading(true);
    try {
      await sendPasswordResetEmail(auth, trimmedEmail);
      toast({ 
        title: "Reset Link Sent", 
        description: "If an account exists for this email, a reset link has been sent. Please check your Inbox and Spam folders." 
      });
      setIsForgotOpen(false);
      setForgotEmail('');
    } catch (error: any) {
      console.error(error);
      let message = "Failed to send reset email.";
      if (error.code === 'auth/user-not-found') {
        message = "No account found with this email.";
      }
      toast({ variant: "destructive", title: "Error", description: message });
    } finally {
      setIsForgotLoading(false);
    }
  };

  const handleSocialLogin = async (provider: AuthProvider) => {
    setIsLoading(true);
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const userDocRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userDocRef);

      if (userSnap.exists()) {
        const userData = userSnap.data();
        const role = userData.role;

        if (role !== activeTab) {
          toast({ 
            variant: "destructive", 
            title: "Incorrect Role", 
            description: `This account is already registered as a ${role}. Logging you into the ${role} dashboard.` 
          });
          router.push(role === 'HR' ? '/dashboard/hr' : '/dashboard/candidate');
        } else {
          toast({ title: "Success", description: `Logged in as ${role}.` });
          router.push(role === 'HR' ? '/dashboard/hr' : '/dashboard/candidate');
        }
      } else {
        const nameParts = user.displayName?.split(' ') || ['User', ''];
        const userData = {
          id: user.uid,
          email: user.email,
          role: activeTab,
          firstName: nameParts[0],
          lastName: nameParts.slice(1).join(' ') || '',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        await setDoc(userDocRef, userData);
        toast({ title: "Account created!", description: `Welcome, ${userData.firstName}! Your role is ${activeTab}.` });
        router.push(activeTab === 'HR' ? '/dashboard/hr' : '/dashboard/candidate');
      }
    } catch (error: any) {
      console.error(error);
      setIsLoading(false);

      if (error.code === 'auth/popup-closed-by-user') {
        return;
      }

      let message = error.message || "Failed to sign in.";
      
      if (error.code === 'auth/operation-not-allowed') {
        message = "Social login is not enabled. Go to Firebase Console > Authentication > Sign-in method to enable Google/GitHub.";
      }
      
      toast({ 
        variant: "destructive", 
        title: "Authentication Failed", 
        description: message 
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-1/4 -left-20 w-80 h-80 bg-primary/20 rounded-full blur-[100px]" />
      <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-accent/20 rounded-full blur-[100px]" />

      <Link href="/" className="absolute top-8 left-8 flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Back to home
      </Link>

      <Card className="w-full max-w-md glass border-white/10 shadow-2xl">
        <CardHeader className="text-center pb-2">
          <div className="flex justify-center mb-4">
            <div className="p-3 rounded-2xl bg-gradient-to-br from-primary to-accent">
              <BrainCircuit className="w-8 h-8 text-background" />
            </div>
          </div>
          <CardTitle className="text-2xl font-headline font-bold">Sign In</CardTitle>
          <CardDescription>Select your portal and enter your credentials</CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <Tabs defaultValue="Candidate" className="w-full" onValueChange={(v) => setActiveTab(v as any)}>
            <TabsList className="grid w-full grid-cols-2 bg-white/5 border border-white/10">
              <TabsTrigger value="Candidate" className="flex items-center gap-2">
                <User className="w-4 h-4" />
                Candidate
              </TabsTrigger>
              <TabsTrigger value="HR" className="flex items-center gap-2">
                <Building2 className="w-4 h-4" />
                Recruiter
              </TabsTrigger>
            </TabsList>
            
            <div className="mt-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input 
                  id="email" 
                  type="email" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  placeholder={activeTab === 'Candidate' ? "you@example.com" : "name@company.com"} 
                  className="bg-white/5 border-white/10" 
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Dialog open={isForgotOpen} onOpenChange={setIsForgotOpen}>
                    <DialogTrigger asChild>
                      <button className="text-xs text-primary hover:underline bg-transparent border-none p-0 cursor-pointer">
                        Forgot password?
                      </button>
                    </DialogTrigger>
                    <DialogContent className="glass border-white/10">
                      <DialogHeader>
                        <DialogTitle>Reset Password</DialogTitle>
                        <DialogDescription>
                          Enter your email address and we'll send you a link to reset your password.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label htmlFor="forgot-email">Email Address</Label>
                          <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input 
                              id="forgot-email" 
                              type="email" 
                              value={forgotEmail}
                              onChange={(e) => setForgotEmail(e.target.value)}
                              placeholder="name@example.com"
                              className="bg-white/5 border-white/10 pl-10"
                            />
                          </div>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button 
                          variant="outline" 
                          onClick={() => setIsForgotOpen(false)}
                          className="border-white/10"
                        >
                          Cancel
                        </Button>
                        <Button 
                          onClick={handleForgotPassword}
                          disabled={isForgotLoading}
                          className="bg-primary text-background font-bold"
                        >
                          {isForgotLoading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                          Send Reset Link
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
                <Input 
                  id="password" 
                  type="password" 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  className="bg-white/5 border-white/10" 
                />
              </div>
            </div>
          </Tabs>

          <Button 
            disabled={isLoading}
            onClick={handleLogin}
            className="w-full btn-glow bg-gradient-to-r from-primary to-accent text-background font-bold h-11"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Sign In as {activeTab}
          </Button>
        </CardContent>

        <CardFooter className="flex flex-col space-y-4">
          <div className="relative w-full">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-white/10" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 w-full">
            <Button 
              disabled={isLoading}
              variant="outline" 
              className="border-white/10 hover:bg-white/5 h-10"
              onClick={() => handleSocialLogin(new GoogleAuthProvider())}
            >
              Google
            </Button>
            <Button 
              disabled={isLoading}
              variant="outline" 
              className="border-white/10 hover:bg-white/5 h-10"
              onClick={() => handleSocialLogin(new GithubAuthProvider())}
            >
              GitHub
            </Button>
          </div>
          <p className="text-sm text-muted-foreground text-center">
            Don't have an account?{' '}
            <Link href="/signup" className="text-primary hover:underline font-medium">Create one</Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
