import { Navbar } from '@/components/shared/navbar';
import { Button } from '@/components/ui/button';
import { BrainCircuit, Zap } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { FeatureGrid } from '@/components/shared/feature-grid';

export default function Home() {
  const dashboardImg = PlaceHolderImages.find(img => img.id === 'hero-dashboard');

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold mb-6 animate-pulse-glow">
            <Zap className="w-3 h-3" />
            <span>AI-POWERED INTELLIGENT HIRING</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-headline font-extrabold mb-6 tracking-tight">
            Hire Smarter with <br />
            <span className="gradient-text">GenAI Intelligence</span>
          </h1>
          <p className="text-muted-foreground text-lg md:text-xl mb-10 max-w-2xl mx-auto leading-relaxed font-body">
            Automate resumes, evaluate code in real-time, and detect candidate emotions. The enterprise platform that turns interviews into data-driven decisions.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link href="/signup">
              <Button size="lg" className="h-12 px-8 btn-glow bg-gradient-to-r from-primary to-accent text-background font-bold">
                Start Hiring Now
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="lg" variant="outline" className="h-12 px-8 border-white/10 hover:bg-white/5 font-bold">
                View Demo
              </Button>
            </Link>
          </div>

          <div className="relative group rounded-2xl overflow-hidden border border-white/10 glass shadow-2xl mb-24">
            <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10" />
            <Image
              src={dashboardImg?.imageUrl || 'https://picsum.photos/seed/hiresense-dashboard/1200/800'}
              alt="Dashboard Preview"
              width={1200}
              height={800}
              className="w-full h-auto opacity-80 group-hover:scale-105 transition-transform duration-700"
              data-ai-hint="dashboard analytics"
            />
          </div>

          {/* Features Section */}
          <div className="py-12">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-headline font-bold mb-4">Powerful Features for Modern Teams</h2>
              <p className="text-muted-foreground max-w-xl mx-auto">Everything you need to streamline your recruitment process with the power of Generative AI.</p>
            </div>
            <FeatureGrid />
          </div>
        </div>
      </section>

      <footer className="mt-auto py-12 border-t border-white/5">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <BrainCircuit className="w-5 h-5 text-primary" />
            <span className="font-headline font-bold">HireSense AI</span>
          </div>
          <p className="text-sm text-muted-foreground">© 2024 HireSense AI. Premium SaaS for Modern Hiring Teams.</p>
        </div>
      </footer>
    </div>
  );
}
