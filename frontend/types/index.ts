export type UserRole = 'jobseeker' | 'recruiter';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Resume {
  _id: string;
  userId: string;
  fileName: string;
  filePath: string;
  fileSize: number;
  extractedText: string;
  parsedData: {
    skills: string[];
    education: string[];
    experience: string[];
  };
  createdAt: string;
  updatedAt: string;
}

export interface MatchReport {
  _id: string;
  userId: string | { _id: string; name: string; email: string };
  resumeId: {
    _id: string;
    fileName: string;
    filePath: string;
  };
  jobDescription: string;
  matchScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  atsKeywords: string[];
  suggestions: string[];
  createdAt: string;
  updatedAt: string;
}

export interface MatchStats {
  totalMatches: number;
  averageScore: number;
  highestScore: number;
  scoreRanges: {
    low: number;
    mid: number;
    high: number;
  };
}
