
export interface TransformationSummary {
  original_quality: string;
  issues_identified: string[];
  candidate_profile: {
    industry?: string;
    seniority?: string;
    years_experience?: number;
  };
}

export interface TransformationExample {
  before: string;
  after: string;
}

export interface ATSScore {
  total: number;
  breakdown: {
    keyword_match: number;
    format_compatibility: number;
    section_completeness: number;
    readability: number;
    impact: number;
  };
  verification_notes?: Record<string, string>;
}

export interface TransformedCVResult {
  assessment: TransformationSummary;
  job_analysis: {
    must_have_requirements: string[];
    preferred_qualifications: string[];
    critical_keywords: Record<string, string[]>;
    keyword_match_before: number;
  };
  transformation_strategy: {
    focus_areas: string[];
    keyword_plan: Record<string, string>;
    formatting_changes: string[];
  };
  transformed_cv_text: string;
  transformation_examples: TransformationExample[];
  keyword_integration: {
    keyword_placements: Record<string, string>;
    density_metrics: Record<string, number>;
    match_percentage: number;
  };
  ats_scores: {
    before: ATSScore;
    after: ATSScore;
    improvements: string[];
  };
  match_analysis: {
    overall_percentage: number;
    breakdown: Record<string, number>;
    competitive_position: string;
  };
  recommendations: {
    immediate_actions: string[];
    linkedin_alignment: string[];
    cover_letter_focus: string[];
    interview_prep: string[];
    future_development: string[];
  };
}

export enum AppStep {
  UPLOAD = 'UPLOAD',
  JOB_DESC = 'JOB_DESC',
  TRANSFORMING = 'TRANSFORMING',
  RESULTS = 'RESULTS'
}
