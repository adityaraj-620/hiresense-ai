
"use client"

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { BrainCircuit, ArrowLeft, User, Building2, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useAuth, useFirestore } from '@/firebase';
import { 
  createUserWithEmailAndPassword, 
  GoogleAuthProvider, 
  GithubAuthProvider, 
  signInWithPopup,
  type AuthProvider
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import AnimatedShaderBackground from '@/components/ui/animated-shader-background';

export default function SignupPage() {
  const [role, setRole] = useState<'HR' | 'Candidate'>('Candidate');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [company, setCompany] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  const handleSignup = async () => {
    if (!email || !password || !firstName || !lastName) {
      toast({ variant: "destructive", title: "Error", description: "Please fill in all required fields." });
      return;
    }

    if (role === 'HR' && !company) {
      toast({ variant: "destructive", title: "Error", description: "Company name is required for recruiters." });
      return;
    }

    setIsLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      const userDocRef = doc(db, 'users', user.uid);
      const userData = {
        id: user.uid,
        email,
        role,
        firstName,
        lastName,
        company: role === 'HR' ? company : null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await setDoc(userDocRef, userData);
      toast({ title: "Account created!", description: `Welcome to HireSense AI, ${firstName}!` });
      router.push(role === 'HR' ? '/dashboard/hr' : '/dashboard/candidate');
    } catch (error: any) {
      console.error(error);
      setIsLoading(false);
      let message = "Signup failed. Please try again.";
      if (error.code === 'auth/email-already-in-use') {
        message = "This email is already associated with an account.";
      }
      toast({ variant: "destructive", title: "Signup Failed", description: message });
    }
  };

  const handleSocialSignup = async (provider: AuthProvider) => {
    setIsLoading(true);
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const userDocRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userDocRef);

      if (userSnap.exists()) {
        const userData = userSnap.data();
        const existingRole = userData.role;
        toast({ 
          title: "Account exists", 
          description: `You already have a ${existingRole} account. Redirecting you...` 
        });
        router.push(existingRole === 'HR' ? '/dashboard/hr' : '/dashboard/candidate');
      } else {
        const nameParts = user.displayName?.split(' ') || ['User', ''];
        const userData = {
          id: user.uid,
          email: user.email,
          role,
          firstName: nameParts[0],
          lastName: nameParts.slice(1).join(' ') || '',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        await setDoc(userDocRef, userData);
        toast({ title: "Success", description: `Account created as ${role}.` });
        router.push(role === 'HR' ? '/dashboard/hr' : '/dashboard/candidate');
      }
    } catch (error: any) {
      console.error(error);
      setIsLoading(false);

      if (error.code === 'auth/popup-closed-by-user') {
        return;
      }

      let message = error.message || "Social sign-up failed.";
      
      if (error.code === 'auth/operation-not-allowed') {
        message = "This login method is not yet enabled in the Firebase Console.";
      }
      
      toast({ 
        variant: "destructive", 
        title: "Authentication Failed", 
        description: message 
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-black">
      <AnimatedShaderBackground />

      <Link href="/" className="absolute top-8 left-8 z-20 flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Back to home
      </Link>

      <Card className="w-full max-w-lg glass border-white/10 shadow-2xl relative z-10 animate-float">
        <CardHeader className="text-center pb-2">
          <div className="flex justify-center mb-4">
            <div className="p-3 rounded-2xl bg-gradient-to-br from-primary to-accent">
              <BrainCircuit className="w-8 h-8 text-background" />
            </div>
          </div>
          <CardTitle className="text-2xl font-headline font-bold">Create Account</CardTitle>
          <CardDescription>Join the future of intelligent interviewing</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <Label className="text-foreground font-semibold">I am a...</Label>
            <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={() => setRole('Candidate')}
                className={cn(
                  "p-4 rounded-xl border flex flex-col items-center gap-2 transition-all",
                  role === 'Candidate' 
                    ? "border-primary bg-primary/10 text-primary shadow-[0_0_15px_rgba(156,225,255,0.2)]" 
                    : "border-white/10 hover:border-white/20 hover:bg-white/5"
                )}
              >
                <User className="w-6 h-6" />
                <span className="font-bold text-sm">Candidate</span>
              </button>
              <button 
                onClick={() => setRole('HR')}
                className={cn(
                  "p-4 rounded-xl border flex flex-col items-center gap-2 transition-all",
                  role === 'HR' 
                    ? "border-accent bg-accent/10 text-accent shadow-[0_0_15px_rgba(153,255,255,0.2)]" 
                    : "border-white/10 hover:border-white/20 hover:bg-white/5"
                )}
              >
                <Building2 className="w-6 h-6" />
                <span className="font-bold text-sm">HR / Recruiter</span>
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name</Label>
                <Input id="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="John" className="bg-white/5 border-white/10 focus:border-primary/50" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name</Label>
                <Input id="lastName" value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Doe" className="bg-white/5 border-white/10 focus:border-primary/50" />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="john@example.com" className="bg-white/5 border-white/10 focus:border-primary/50" />
            </div>

            {role === 'HR' && (
              <div className="space-y-2">
                <Label htmlFor="company">Company Name</Label>
                <Input id="company" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="TechCorp Inc." className="bg-white/5 border-white/10 focus:border-accent/50" />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="bg-white/5 border-white/10 focus:border-primary/50" />
            </div>
          </div>

          <Button 
            disabled={isLoading}
            onClick={handleSignup}
            className="w-full btn-glow bg-gradient-to-r from-primary to-accent text-background font-bold h-11 mt-2"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Create Account as {role}
          </Button>

          <div className="relative w-full py-2">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-white/10" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background/50 px-2 text-muted-foreground">Or sign up with</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 w-full">
            <Button 
              disabled={isLoading}
              variant="outline" 
              className="border-white/10 hover:bg-white/5 h-10"
              onClick={() => handleSocialSignup(new GoogleAuthProvider())}
            >
              Google
            </Button>
            <Button 
              disabled={isLoading}
              variant="outline" 
              className="border-white/10 hover:bg-white/5 h-10"
              onClick={() => handleSocialSignup(new GithubAuthProvider())}
            >
              GitHub
            </Button>
          </div>
        </CardContent>
        <CardFooter className="flex justify-center border-t border-white/5 pt-6">
          <p className="text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link href="/login" className="text-primary hover:underline font-medium">Log in</Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
