import type { ParsedCV } from './cvParser';
import { ATSScorerFallback } from './atsScorerAI';

export interface ATSSuggestion {
  type: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  message: string;
  impact: string;
  action: string;
}

export interface HybridATSScores {
  overall: number;
  keywordMatch: number;
  skillsMatch: number;
  experience: number;
  education: number;
  formatting: number;
  grade: string;
  matchedKeywords: string[];
  missingKeywords: string[];
  suggestions: ATSSuggestion[];
  source: 'hybrid' | 'rules';
}

interface ModelAnalysis {
  overall_score: number;
  keyword_match_score: number;
  skills_match_score: number;
  experience_score: number;
  education_score: number;
  formatting_score: number;
  matched_keywords: string[];
  missing_keywords: string[];
  suggestions: ATSSuggestion[];
}

export class ATSScorerHybrid {
  async calculateScore(resumeData: ParsedCV, jobDescription?: string): Promise<HybridATSScores> {
    try {
      const sanitizedResume = {
        text: (resumeData.text || '').slice(0, 45000),
        skills: (resumeData.skills || []).map(s => String(s).slice(0, 250)).slice(0, 150),
        experience: (resumeData.experience || []).map(e => String(e).slice(0, 4000)).slice(0, 40),
        education: (resumeData.education || []).map(ed => String(ed).slice(0, 4000)).slice(0, 30),
        keywords: (resumeData.keywords || []).map(k => String(k).slice(0, 250)).slice(0, 200),
        experienceYears: typeof resumeData.experienceYears === 'number' ? resumeData.experienceYears : 0,
        sections: resumeData.sections || {},
      };

      const sanitizedJobDescription = jobDescription && jobDescription.trim().length > 0 
        ? jobDescription.trim().slice(0, 25000) 
        : undefined;

      const response = await fetch('/api/ats/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resume: sanitizedResume, jobDescription: sanitizedJobDescription }),
      });
      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.error || `ATS service returned ${response.status}`);
      }

      const { analysis } = await response.json() as { analysis: ModelAnalysis };
      const rules = ATSScorerFallback.calculateScore(resumeData, jobDescription);
      const blend = (semantic: number, deterministic: number) => Math.round(this.clamp(semantic) * 0.85 + this.clamp(deterministic) * 0.15);
      const keywordMatch = blend(analysis.keyword_match_score, rules.keywordMatch);
      const skillsMatch = blend(analysis.skills_match_score, rules.skillsMatch);
      const experience = blend(analysis.experience_score, rules.experience);
      const education = blend(analysis.education_score, rules.education);
      const formatting = blend(analysis.formatting_score, rules.formatting);
      const overall = Math.round(keywordMatch * 0.4 + skillsMatch * 0.25 + experience * 0.2 + education * 0.1 + formatting * 0.05);
      const matchedSet = new Set(analysis.matched_keywords.map((word) => word.toLocaleLowerCase()));
      const matchedKeywords = [...new Map(
        [...analysis.matched_keywords, ...rules.matchedKeywords]
          .map((word): [string, string] => [word.toLocaleLowerCase(), word]),
      ).values()];
      const suggestions = [...analysis.suggestions, ...rules.suggestions]
        .filter((item, index, all) => all.findIndex((other) => other.message.toLocaleLowerCase() === item.message.toLocaleLowerCase()) === index)
        .slice(0, 10);

      return {
        overall,
        keywordMatch,
        skillsMatch,
        experience,
        education,
        formatting,
        grade: this.getGrade(overall),
        matchedKeywords,
        missingKeywords: analysis.missing_keywords.filter((word) => !matchedSet.has(word.toLocaleLowerCase())),
        suggestions,
        source: 'hybrid',
      };
    } catch (error) {
      console.warn('Groq ATS evaluation unavailable; using deterministic scoring:', error);
      return { ...ATSScorerFallback.calculateScore(resumeData, jobDescription), source: 'rules' };
    }
  }

  async testConnection(): Promise<boolean> {
    try {
      const response = await fetch('/api/ats/health');
      if (!response.ok) return false;
      const result = await response.json() as { available?: boolean };
      return result.available === true;
    } catch {
      return false;
    }
  }

  private clamp(value: number): number {
    return Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));
  }

  private getGrade(score: number): string {
    if (score >= 90) return 'A+';
    if (score >= 85) return 'A';
    if (score >= 80) return 'B+';
    if (score >= 75) return 'B';
    if (score >= 70) return 'C+';
    if (score >= 65) return 'C';
    return 'D';
  }
}
