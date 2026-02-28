
"use client"

import { useState, useMemo } from 'react';
import { Navbar } from '@/components/shared/navbar';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2, Search, Briefcase, MapPin, DollarSign, ChevronRight, Filter } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';

export default function ExploreJobsPage() {
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const [searchTerm, setSearchTerm] = useState('');

  // Simplified query to avoid composite index requirement
  const publicJobsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(
      collection(db, 'jobs'),
      where('status', '==', 'Published')
    );
  }, [db]);

  const { data: rawJobs, isLoading } = useCollection(publicJobsQuery);

  // Sort and filter locally for maximum responsiveness and to avoid index issues
  const jobs = useMemo(() => {
    if (!rawJobs) return null;
    
    let result = [...rawJobs];

    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(j => 
        j.title?.toLowerCase().includes(term) ||
        j.company?.toLowerCase().includes(term) ||
        j.requiredSkills?.some((s: string) => s.toLowerCase().includes(term))
      );
    }

    // Sort by createdAt desc
    return result.sort((a, b) => 
      new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  }, [rawJobs, searchTerm]);

  if (isUserLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 pt-24 pb-12">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
            <div>
              <h1 className="text-4xl font-headline font-bold">Explore Opportunities</h1>
              <p className="text-muted-foreground">Find your next role with companies using AI-driven hiring.</p>
            </div>
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Search by role, company, or skill..." 
                className="pl-10 bg-card border-white/10 h-12"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-1 space-y-6">
              <Card className="glass border-white/10 p-6 space-y-6">
                <div className="flex items-center gap-2 font-bold text-sm uppercase tracking-widest text-primary">
                  <Filter className="w-4 h-4" /> Filters
                </div>
                <div className="space-y-4">
                  <div>
                    <Label className="text-xs mb-2 block font-bold text-muted-foreground">Employment Type</Label>
                    <div className="space-y-2">
                      {['Full-time', 'Contract', 'Remote'].map(type => (
                        <div key={type} className="flex items-center gap-2">
                          <Checkbox id={type} />
                          <label htmlFor={type} className="text-sm text-muted-foreground cursor-pointer hover:text-foreground transition-colors">{type}</label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            </div>

            <div className="lg:col-span-3 space-y-4">
              {isLoading ? (
                <div className="flex justify-center py-20"><Loader2 className="animate-spin w-10 h-10 text-primary" /></div>
              ) : jobs?.length ? (
                jobs.map(job => (
                  <Card key={job.id} className="glass border-white/5 hover:border-primary/50 transition-all group cursor-pointer" onClick={() => router.push(`/jobs/${job.id}`)}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex gap-4">
                          <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center font-bold text-primary border border-primary/20 text-xl">
                            {job.company?.[0] || 'T'}
                          </div>
                          <div>
                            <h3 className="text-xl font-bold group-hover:text-primary transition-colors">{job.title}</h3>
                            <p className="text-sm font-medium text-muted-foreground">{job.company}</p>
                            <div className="flex flex-wrap gap-4 mt-3">
                              <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><MapPin className="w-3 h-3" /> {job.location || 'Remote'}</span>
                              <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><Briefcase className="w-3 h-3" /> {job.employmentType}</span>
                              <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><DollarSign className="w-3 h-3" /> {job.salaryRange || 'Competitive'}</span>
                            </div>
                          </div>
                        </div>
                        <Button variant="ghost" size="icon" className="group-hover:translate-x-1 transition-transform">
                          <ChevronRight className="w-5 h-5" />
                        </Button>
                      </div>
                      <div className="flex flex-wrap gap-2 mt-6">
                        {job.requiredSkills?.map((skill: string) => (
                          <Badge key={skill} variant="secondary" className="bg-white/5 border-white/10 text-[10px] font-normal">{skill}</Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="text-center py-20 opacity-50 space-y-4">
                  <Briefcase className="w-16 h-16 mx-auto text-muted-foreground" />
                  <p className="text-lg font-bold">No jobs matching your search.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
