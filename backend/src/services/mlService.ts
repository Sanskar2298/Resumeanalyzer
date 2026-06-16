import axios from 'axios';

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

export interface MLMatchResponse {
  matchScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  atsKeywords: string[];
  suggestions: string[];
  resumeSkills: string[];
  jdSkills: string[];
}

/**
 * Sends resume text to the ML service to parse and extract relevant skills.
 */
export const extractSkillsFromML = async (text: string): Promise<string[]> => {
  try {
    const response = await axios.post<{ skills: string[] }>(
      `${ML_SERVICE_URL}/api/extract-skills`, 
      { text }
    );
    return response.data.skills;
  } catch (error) {
    console.error('Failed to contact ML service /extract-skills:', error instanceof Error ? error.message : error);
    // Graceful fallback to empty array to avoid interrupting request flow
    return [];
  }
};

/**
 * Computes semantic similarity and gap analysis between resume and job description.
 */
export const getMatchReportFromML = async (
  resumeText: string, 
  jdText: string
): Promise<MLMatchResponse> => {
  try {
    const response = await axios.post<MLMatchResponse>(
      `${ML_SERVICE_URL}/api/match`, 
      { resumeText, jdText }
    );
    return response.data;
  } catch (error) {
    console.error('Failed to contact ML service /match:', error instanceof Error ? error.message : error);
    throw new Error('Machine Learning comparison service is offline. Please try again later.');
  }
};
