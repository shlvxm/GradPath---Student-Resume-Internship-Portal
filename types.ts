
export interface ResumeData {
  personal: {
    name: string;
    email: string;
    phone: string;
    linkedin: string;
    github: string;
    location: string;
  };
  objective: string;
  education: Array<{
    institution: string;
    degree: string;
    period: string;
    score: string;
  }>;
  skills: string[];
  experience: Array<{
    role: string;
    company: string;
    period: string;
    description: string;
  }>;
  projects: Array<{
    title: string;
    tech: string;
    link: string;
    description: string;
  }>;
  certifications: string[];
}

export interface ResumeVersion {
  id: string;
  name: string;
  timestamp: number;
  data: ResumeData;
}

export type ApplicationStatus = 'Applied' | 'Interview' | 'Rejected' | 'Selected';

export interface InternshipApplication {
  id: string;
  company: string;
  role: string;
  platform: string;
  date: string;
  status: ApplicationStatus;
  resumeVersionId?: string; // Link to which resume version was used
  notes?: string;
}

export interface InternshipLink {
  title: string;
  category: string;
  link: string;
  company?: string;
}

export interface ToolInput {
  label: string;
  type: 'text' | 'textarea' | 'number' | 'select';
  placeholder?: string;
  key: string;
  options?: string[];
}

export interface Tool {
  id: string;
  name: string;
  description: string;
  category: 'AI' | 'Text' | 'Dev' | 'Math' | 'Design';
  icon: string;
  isAI?: boolean;
  inputs: ToolInput[];
}

export interface ATSAnalysis {
  score: number;
  feedback: string[];
  missingKeywords: string[];
}

// Fixed missing MediaFormat interface
export interface MediaFormat {
  type: 'video' | 'audio';
  quality: string;
  extension: string;
  size: string;
}

// Fixed missing MediaMetadata interface
export interface MediaMetadata {
  title: string;
  author: string;
  thumbnail: string;
  duration: string;
  platform: string;
  formats: MediaFormat[];
  sources?: Array<{
    title: string;
    uri: string;
  }>;
}
