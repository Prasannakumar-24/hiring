

import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, InterviewResult, ResumeCritique } from '../types';
import { globalAIEngine } from './aiEngine';
import { DEEPSEEK_INTERVIEW_PROMPT, OPENAI_INTERVIEW_PROMPT } from '../utils/promptTemplates';

export const analyzeResumeWithGemini = async (
  apiKey: string,
  resumeText: string,
  jobDescription: string
): Promise<AnalysisResult> => {
  if (!apiKey) throw new Error("API Key is missing");

  const ai = new GoogleGenAI({ apiKey });
  
  const prompt = `
    You are an expert HR AI Assistant. Analyze the following resume against the job description.
    
    JOB DESCRIPTION:
    ${jobDescription}

    RESUME:
    ${resumeText}

    Provide a structured JSON response with:
    - matchScore (0-100)
    - keyStrengths (list of strings)
    - skillGaps (list of strings)
    - culturalFitPrediction (short text prediction based on tone and keywords)
    - personalityTraits (list of inferred traits)
    - recommendation (Strong Hire, Potential Hire, Reject)
    - summary (concise paragraph)
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            candidateName: { type: Type.STRING },
            matchScore: { type: Type.NUMBER },
            keyStrengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            skillGaps: { type: Type.ARRAY, items: { type: Type.STRING } },
            culturalFitPrediction: { type: Type.STRING },
            personalityTraits: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendation: { type: Type.STRING, enum: ["Strong Hire", "Potential Hire", "Reject"] },
            summary: { type: Type.STRING },
          },
        },
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(text) as AnalysisResult;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};

/**
 * NEW: Analyzes a resume from the Candidate's perspective (Coaching Mode)
 */
export const critiqueResume = async (
  apiKey: string,
  resumeText: string,
  targetRole: string
): Promise<ResumeCritique> => {
  if (!apiKey) throw new Error("API Key is missing");

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
    You are an expert Career Coach and Resume Writer. 
    Analyze the following resume for a candidate applying for the role of: "${targetRole}".
    
    RESUME TEXT:
    ${resumeText}

    Your goal is to help them improve their resume to get hired.
    Identify mistakes, formatting issues, weak impact statements (lack of numbers), and missing ATS keywords.
    
    Return a structured JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER, description: "Overall quality score 0-100" },
            summary: { type: Type.STRING, description: "Brief coaching summary" },
            formattingIssues: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Visual or structural errors" },
            contentMistakes: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Weak verbs, typos, etc." },
            impactImprovements: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Suggestions to quantify results" },
            missingKeywords: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Keywords missing for this role" },
            atsCompatibility: { type: Type.STRING, enum: ["High", "Medium", "Low"] }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(text) as ResumeCritique;
  } catch (error) {
    console.error("Resume Critique Error:", error);
    throw error;
  }
};

export const generateInterviewQuestion = async (
  apiKey: string,
  chatHistory: { role: string; parts: { text: string }[] }[],
  jobContext: string
) => {
  if (!apiKey) throw new Error("API Key is missing");

  const ai = new GoogleGenAI({ apiKey });
  const provider = globalAIEngine.getProvider();

  let systemInstruction = `You are an expert technical interviewer. 
      Your goal is to screen a candidate for the following role context: ${jobContext}.
      Ask one question at a time.
      Start by introducing yourself briefly as the AI Interviewer.
      Assess technical skills, behavioral traits, and problem-solving abilities.
      Keep questions concise.`;

  // Inject Persona based on Active Engine
  if (provider === 'deepseek') {
    systemInstruction = `${DEEPSEEK_INTERVIEW_PROMPT}\nContext: ${jobContext}`;
  } else if (provider === 'openai') {
    systemInstruction = `${OPENAI_INTERVIEW_PROMPT}\nContext: ${jobContext}`;
  }

  const chat = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: systemInstruction,
    },
    history: chatHistory
  });

  return chat;
};

export const generateCandidateReport = async (apiKey: string, candidateData: any) => {
    if (!apiKey) throw new Error("API Key is missing");

    const ai = new GoogleGenAI({ apiKey });
    const prompt = `
      Generate a detailed markdown hiring report for a candidate with the following data:
      ${JSON.stringify(candidateData)}

      Include:
      1. Executive Summary
      2. Technical Skill Analysis (Star Rating out of 5)
      3. Behavioral Profile
      4. Suggested Interview Questions for Human Manager
      5. Salary Benchmark Estimation (Global Tech Average)
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text;
}

export const optimizeJobDescription = async (apiKey: string, originalJd: string): Promise<string> => {
    if (!apiKey) throw new Error("API Key is missing");

    const ai = new GoogleGenAI({ apiKey });
    const prompt = `
      Act as a Diversity, Equity, and Inclusion (DEI) expert and Technical Recruiter.
      Rewrite the following job description to be:
      1. More inclusive and unbiased.
      2. Clearer on technical requirements vs nice-to-haves.
      3. More engaging for top talent.
      
      Keep the same role title but improve the content.
      
      Original JD:
      ${originalJd}
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
    });

    return response.text || originalJd;
};

export const evaluateInterviewSession = async (
  apiKey: string,
  jobRole: string,
  transcript: { role: string; text: string }[]
): Promise<InterviewResult> => {
  if (!apiKey) throw new Error("API Key is missing");

  const ai = new GoogleGenAI({ apiKey });
  
  const prompt = `
    You are a Senior Engineering Manager evaluating a candidate's interview transcript.
    
    ROLE: ${jobRole}
    
    TRANSCRIPT:
    ${transcript.map(t => `${t.role.toUpperCase()}: ${t.text}`).join('\n')}

    Evaluate the candidate based on:
    1. Technical depth and correctness of answers.
    2. Communication clarity and confidence.
    3. Cultural fit and problem-solving approach.
    
    Return a structured JSON evaluation.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            technicalScore: { type: Type.NUMBER, description: "0 to 10" },
            communicationScore: { type: Type.NUMBER, description: "0 to 10" },
            culturalScore: { type: Type.NUMBER, description: "0 to 10" },
            overallRating: { type: Type.STRING, enum: ["Hire", "No Hire", "Strong Hire", "Mixed"] },
            summary: { type: Type.STRING },
            redFlags: { type: Type.ARRAY, items: { type: Type.STRING } },
            impressivePoints: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response");
    return JSON.parse(text) as InterviewResult;
  } catch (error) {
    console.error("Evaluation Error", error);
    throw error;
  }
};