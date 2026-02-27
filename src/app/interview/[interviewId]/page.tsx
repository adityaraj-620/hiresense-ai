"use client"

import { useParams, useRouter } from 'next/navigation';
import { InterviewRoom } from '@/components/video/interview-room';
import { useUser, useFirestore } from '@/firebase';
import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';

export default function InterviewPage() {
  const { interviewId } = useParams() as { interviewId: string };
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const [role, setRole] = useState<'HR' | 'Candidate' | null>(null);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
      return;
    }

    if (user) {
      getDoc(doc(db, 'users', user.uid)).then(docSnap => {
        if (docSnap.exists()) {
          setRole(docSnap.data().role);
        } else {
          // Fallback if user doc doesn't exist for some reason
          setRole('Candidate');
        }
      });
    }
  }, [user, isUserLoading, db, router]);

  if (isUserLoading || !role) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <InterviewRoom 
      interviewId={interviewId} 
      role={role} 
      onLeave={() => router.back()} 
    />
  );
}
