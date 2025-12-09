
import { GoogleGenAI, Type } from "@google/genai";
import { DeepDiveResult } from '../types';

export const performDeepDiveAnalysis = async (
  apiKey: string,
  resumeText: string
): Promise<DeepDiveResult> => {
  if (!apiKey) throw new Error("API Key is missing");

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
    Analyze the following resume text to provide deep behavioral and predictive insights.
    
    RESUME TEXT:
    ${resumeText}

    Perform 4 distinct analyses:
    1. GROWTH VECTOR: Predict career trajectory for next 3 years based on past learning curve.
    2. BURNOUT RISK: Analyze job hopping, gap years, role intensity, and tenure trends.
    3. TRUTH DETECTION: Identify inconsistencies in dates, overlapping roles, or suspicious skill claims.
    4. TEAM FIT: Extract "Big 5" personality traits and estimate fit for a high-performance tech team.

    Return a JSON object matching the requested schema.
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
            growth: {
              type: Type.OBJECT,
              properties: {
                currentLevel: { type: Type.STRING },
                predictedLevel3Years: { type: Type.STRING },
                trajectoryScore: { type: Type.NUMBER },
                reasoning: { type: Type.STRING },
                yearlyProjection: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      year: { type: Type.NUMBER },
                      levelScore: { type: Type.NUMBER }
                    }
                  }
                }
              }
            },
            burnout: {
              type: Type.OBJECT,
              properties: {
                riskLevel: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
                score: { type: Type.NUMBER },
                riskFactors: { type: Type.ARRAY, items: { type: Type.STRING } },
                mitigation: { type: Type.STRING }
              }
            },
            truth: {
              type: Type.OBJECT,
              properties: {
                trustScore: { type: Type.NUMBER },
                flags: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      type: { type: Type.STRING },
                      description: { type: Type.STRING },
                      severity: { type: Type.STRING, enum: ["Low", "Medium", "High"] }
                    }
                  }
                }
              }
            },
            teamFit: {
              type: Type.OBJECT,
              properties: {
                cultureScore: { type: Type.NUMBER },
                summary: { type: Type.STRING },
                traits: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      subject: { type: Type.STRING },
                      A: { type: Type.NUMBER }, // Score out of 100 or 150
                      fullMark: { type: Type.NUMBER } // usually 150
                    }
                  }
                }
              }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as DeepDiveResult;
  } catch (error) {
    console.error("Deep Dive Analysis Error:", error);
    throw error;
  }
};
