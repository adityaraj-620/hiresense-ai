
"use client";

import { Navbar } from '@/components/shared/navbar';
import { Button } from '@/components/ui/button';
import { BrainCircuit, Zap, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { FeatureGrid } from '@/components/shared/feature-grid';
import { MovingBackground } from '@/components/ui/moving-background';
import { motion } from 'framer-motion';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-black">
      <Navbar />
      
      {/* Hero Section with Cinematic Three.js Animation */}
      <section className="relative min-h-screen flex items-center justify-center pt-20 overflow-hidden">
        {/* Cinematic Background Layer */}
        <div className="absolute inset-0 z-0">
          <MovingBackground />
        </div>

        <div className="container mx-auto text-center max-w-4xl relative z-20 px-4">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-bold mb-8 animate-pulse-glow tracking-[0.2em] uppercase"
          >
            <Zap className="w-3 h-3" />
            <span>AI-Powered Recruitment Intelligence</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="text-6xl md:text-8xl font-headline font-extrabold mb-8 tracking-tighter leading-none"
          >
            Master the <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-primary to-accent">
              Future of Hiring
            </span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="text-muted-foreground text-lg md:text-xl mb-12 max-w-2xl mx-auto leading-relaxed font-body opacity-80"
          >
            Automate resumes, evaluate code in real-time, and detect candidate potential. HireSense AI turns interviews into data-driven decisions.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.6 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-6"
          >
            <Link href="/signup">
              <Button size="lg" className="h-14 px-10 btn-glow bg-gradient-to-r from-primary to-accent text-background font-bold text-lg rounded-2xl transition-transform hover:scale-105">
                Get Started Free
                <ChevronRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="h-14 px-10 border-white/10 hover:bg-white/5 font-bold text-lg rounded-2xl transition-transform hover:scale-105">
                Enter Portal
              </Button>
            </Link>
          </motion.div>
        </div>

        {/* Decorative Scroll Hint */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-30 animate-bounce">
          <div className="w-px h-12 bg-gradient-to-b from-white to-transparent" />
        </div>
      </section>

      {/* Main Content Area */}
      <section className="py-32 bg-black relative">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-24">
            <h2 className="text-4xl md:text-5xl font-headline font-bold mb-6">Built for Modern Teams</h2>
            <p className="text-muted-foreground max-w-xl mx-auto text-lg">Everything you need to streamline your recruitment process with the power of Generative AI.</p>
          </div>
          <FeatureGrid />
        </div>
      </section>

      <footer className="py-20 border-t border-white/5 bg-black">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-6">
            <div className="p-2 rounded-xl bg-gradient-to-br from-primary to-accent">
              <BrainCircuit className="w-6 h-6 text-background" />
            </div>
            <span className="font-headline font-bold text-2xl tracking-tight text-white">HireSense AI</span>
          </div>
          <p className="text-sm text-muted-foreground max-w-md mx-auto leading-loose">
            © 2024 HireSense AI. Premium SaaS for modern hiring teams worldwide. 
            All intelligence engines are powered by Gemini 2.5.
          </p>
        </div>
      </footer>
    </div>
  );
}
