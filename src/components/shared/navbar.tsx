
"use client"

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { BrainCircuit, LayoutDashboard, User, LogOut, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { usePathname, useRouter } from 'next/navigation';
import { useUser, useDoc, useMemoFirebase, useFirestore, useAuth } from '@/firebase';
import { doc } from 'firebase/firestore';
import { signOut } from 'firebase/auth';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const isAuthPage = pathname === '/login' || pathname === '/signup';
  
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();

  const userDocRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'users', user.uid);
  }, [user, firestore]);

  const { data: userData, isLoading: isDataLoading } = useDoc(userDocRef);

  if (isAuthPage) return null;

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/login');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-background/80 backdrop-blur-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="p-1.5 rounded-lg bg-gradient-to-br from-primary to-accent group-hover:scale-110 transition-transform">
            <BrainCircuit className="w-6 h-6 text-background" />
          </div>
          <span className="text-xl font-headline font-bold gradient-text">HireSense AI</span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {user && !isDataLoading && userData?.role === 'HR' && (
            <Link 
              href="/dashboard/hr" 
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary",
                pathname === '/dashboard/hr' ? "text-primary" : "text-muted-foreground"
              )}
            >
              HR Dashboard
            </Link>
          )}
          {user && !isDataLoading && userData?.role === 'Candidate' && (
            <Link 
              href="/dashboard/candidate" 
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary",
                pathname === '/dashboard/candidate' ? "text-primary" : "text-muted-foreground"
              )}
            >
              Candidate Hub
            </Link>
          )}
          <Link href="/#features" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Features</Link>
        </div>

        <div className="flex items-center gap-4">
          {isUserLoading || (user && isDataLoading) ? (
            <Loader2 className="w-5 h-5 text-muted-foreground animate-spin" />
          ) : user ? (
            <div className="flex items-center gap-4">
              <span className="text-xs text-muted-foreground hidden lg:block">
                Logged in as <span className="text-foreground font-bold">{userData?.role}</span>
              </span>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleLogout}
                className="text-muted-foreground hover:text-destructive gap-2"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </Button>
            </div>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" className="text-sm font-medium">Log in</Button>
              </Link>
              <Link href="/signup">
                <Button className="btn-glow bg-gradient-to-r from-primary to-accent text-background border-none font-semibold">
                  Get Started
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
