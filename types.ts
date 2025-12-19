
export enum TrainingStep {
  IDLE = 'IDLE',
  NAVIGATE_TO_INVOICES = 'NAVIGATE_TO_INVOICES',
  CREATE_NEW = 'CREATE_NEW',
  ADD_CUSTOMER = 'ADD_CUSTOMER',
  ADD_ITEMS = 'ADD_ITEMS',
  CALCULATE_TAX = 'CALCULATE_TAX',
  REVIEW_ACCOUNTING = 'REVIEW_ACCOUNTING',
  POST_JOURNAL = 'POST_JOURNAL',
  COMPLETED = 'COMPLETED'
}

export interface InvoiceItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  tax: number;
}

export interface InvoiceState {
  customer: string;
  date: string;
  items: InvoiceItem[];
  isConfirmed: boolean;
  status: 'draft' | 'posted';
  taxId?: string;
}

export interface Feedback {
  text: string;
  type: 'hint' | 'success' | 'error' | 'intro' | 'manager';
  role?: 'tutor' | 'supervisor';
}

export interface CareerReport {
  level: string;
  percentage: number;
  keySkills: string[];
  completedTasks: string[];
  nextRecommendation: string;
  suitableJobs: string[];
  careerPhrasing: string;
}

export interface Evaluation {
  score: number;
  strengths: string;
  newSkills: string;
  progress: string;
  advice: string;
  badge: string;
  summary: string;
  careerReport?: CareerReport;
}

export interface Mission {
  title: string;
  description: string;
  importance: string;
  deadline: string;
}
