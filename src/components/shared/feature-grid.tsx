"use client"

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Video, Brain, Code, UserCheck, Globe, ShieldCheck } from 'lucide-react';

export function FeatureGrid() {
  return (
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
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <Card className="glass border-white/5 hover:border-primary/50 transition-colors group bg-card/30">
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
