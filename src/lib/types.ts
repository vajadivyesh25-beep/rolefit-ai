export type AnalysisEngine = 'openai' | 'gemini' | 'local-heuristic';

export interface BulletRewrite {
  category: string;
  before: string;
  after: string;
}

export interface InterviewQuestion {
  question: string;
  focus: string;
}

export interface AnalysisSummary {
  fitLabel: string;
  fitSummary: string;
  matchedSkills: string[];
  missingSkills: string[];
  bulletRewrites: BulletRewrite[];
  interviewQuestions: InterviewQuestion[];
  engine: AnalysisEngine;
}

export interface AnalysisRecord {
  id: string;
  user_id: string;
  job_title: string;
  job_description: string;
  resume_text: string;
  match_score: number;
  summary_json: AnalysisSummary;
  is_public: boolean;
  created_at: string;
}

export interface AnalysisListItem {
  id: string;
  job_title: string;
  match_score: number;
  summary_json: AnalysisSummary;
  is_public: boolean;
  created_at: string;
}

export interface PublicAnalysisRecord {
  id: string;
  job_title: string;
  match_score: number;
  summary_json: AnalysisSummary;
  is_public: boolean;
  created_at: string;
}
