
export interface Course {
  id: string;
  code: string; // e.g., "ACC 2316"
  title: string;
  credits: number;
  grade?: string; // If completed
  status: 'completed' | 'in-progress' | 'planned' | 'unmet';
  termOffered: ('Fall' | 'Spring' | 'Summer')[];
  prereqsRaw?: string;
  termTaken?: string; // Specific term found in OCR (e.g., "Fall 2025")
  isRepeated?: boolean; // Flag for repeated courses
}

export interface Semester {
  id: string;
  name: string; // e.g., "Fall 2025"
  year: number;
  season: 'Fall' | 'Spring' | 'Summer';
  courses: Course[];
  isSummer?: boolean;
}

export interface StudentProfile {
  name: string;
  major: string;
  minor: string;
  concentration: string;
  gpa: number;
  creditsEarned: number;
  creditsRequired: number;
  auditDate: string;
  studentId?: string; // Extracted if available
  advisor?: string;
  classification?: string;
}

export interface PlanValidation {
  courseId: string;
  type: 'error' | 'warning';
  message: string;
}

export interface CourseCatalogItem {
  term: string;
  subject: string;
  number: string;
  title: string;
  credits: number;
  prereqs: string;
  concurrency: string;
}

export interface AIAdvice {
  summary: string;
  studyTips: string[];
  workloadAnalysis: string;
  improvementPath: string;
}
