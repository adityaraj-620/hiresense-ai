"use client"

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { BrainCircuit, LayoutDashboard, User, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { usePathname } from 'next/navigation';

export function Navbar() {
  const pathname = usePathname();
  const isAuthPage = pathname === '/login' || pathname === '/signup';

  if (isAuthPage) return null;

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
          <Link href="/dashboard/hr" className="text-sm font-medium hover:text-primary transition-colors">HR Dashboard</Link>
          <Link href="/dashboard/candidate" className="text-sm font-medium hover:text-primary transition-colors">Candidate Hub</Link>
          <Link href="#features" className="text-sm font-medium hover:text-primary transition-colors">Features</Link>
        </div>

        <div className="flex items-center gap-4">
          <Link href="/login">
            <Button variant="ghost" className="text-sm font-medium">Log in</Button>
          </Link>
          <Link href="/signup">
            <Button className="btn-glow bg-gradient-to-r from-primary to-accent text-background border-none font-semibold">
              Get Started
            </Button>
          </Link>
        </div>
      </div>
    </nav>
  );
}
