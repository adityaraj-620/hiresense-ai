export type Role = 'HR' | 'CANDIDATE';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  companyName?: string;
}

export interface CandidateProfile {
  userId: string;
  skills: string[];
  education: Education[];
  experience: Experience[];
  githubUrl?: string;
  linkedinUrl?: string;
  resumeUrl?: string;
}

export interface Education {
  institution: string;
  degree: string;
  startDate: string;
  endDate: string;
}

export interface Experience {
  title: string;
  company: string;
  startDate: string;
  endDate: string;
  description: string;
}

export type InterviewStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export interface Interview {
  id: string;
  candidateId: string;
  hrId: string;
  title: string;
  status: InterviewStatus;
  date: string;
  scores?: {
    technical: number;
    coding: number;
    communication: number;
    confidence: number;
  };
  recommendation?: string;
}
