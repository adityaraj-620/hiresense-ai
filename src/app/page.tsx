import { Navbar } from '@/components/shared/navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Brain, Code, UserCheck, ShieldCheck, Zap, Video, Globe, BrainCircuit } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { PlaceHolderImages } from '@/lib/placeholder-images';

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

          <div className="relative group rounded-2xl overflow-hidden border border-white/10 glass shadow-2xl">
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
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-24 bg-card/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-headline font-bold mb-4">Core Intelligence</h2>
            <p className="text-muted-foreground">The most advanced interview stack ever built.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FeatureCard 
              icon={<Video className="w-6 h-6 text-primary" />}
              title="HD Video Interviews"
              description="Seamless, low-latency video calls built directly into the dashboard for a native recruitment experience."
            />
            <FeatureCard 
              icon={<Brain className="w-6 h-6 text-accent" />}
              title="AI Resume Parser"
              description="Extract skills, education, and experience automatically with NLP-driven precision from any PDF or Doc."
            />
            <FeatureCard 
              icon={<Code className="w-6 h-6 text-primary" />}
              title="Coding Evaluation"
              description="Real-time analysis of code submissions with time complexity estimation and immediate feedback."
            />
            <FeatureCard 
              icon={<UserCheck className="w-6 h-6 text-accent" />}
              title="Emotion Detection"
              description="Monitor engagement and confidence levels during video interviews with advanced computer vision."
            />
            <FeatureCard 
              icon={<Globe className="w-6 h-6 text-primary" />}
              title="Global Candidate Hub"
              description="Candidates get a personalized hub to track applications, practice coding, and attend live sessions."
            />
            <FeatureCard 
              icon={<ShieldCheck className="w-6 h-6 text-accent" />}
              title="Recommendation Engine"
              description="Get 'Hire' or 'Reject' signals with deep reasoning powered by our proprietary scoring logic."
            />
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

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <Card className="glass border-white/5 hover:border-primary/50 transition-colors group">
      <CardContent className="p-8">
        <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
          {icon}
        </div>
        <h3 className="text-xl font-headline font-bold mb-3">{title}</h3>
        <p className="text-muted-foreground leading-relaxed text-sm">
          {description}
        </p>
      </CardContent>
    </Card>
  );
}
