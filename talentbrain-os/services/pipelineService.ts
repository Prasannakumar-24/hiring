
import { globalAIEngine } from "./aiEngine";
import { SkillGraphData } from "../types";
import { Type } from "@google/genai";
import { GoogleGenAI } from "@google/genai";

/**
 * Simulates pipelines/skill_graph_generator.py
 * Orchestrates a multi-step pipeline to build a node graph of skills.
 */
export const generateSkillGraphPipeline = async (apiKey: string, resumeText: string): Promise<SkillGraphData> => {
  if (!apiKey) throw new Error("API Key missing");

  // Direct Gemini call because we need strictly typed JSON output which the generic gateway might obscure
  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
    Analyze this resume and build a Skill Knowledge Graph.
    
    RESUME:
    ${resumeText.slice(0, 4000)}

    Task:
    1. Identify key nodes: Core Skills, Tools, Soft Skills.
    2. Identify links: Which skills relate to each other? (e.g., React -> TypeScript, Python -> Data Analysis).
    3. Assign weights to nodes (competency 1-10) and links (strength 1-5).
  `;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    nodes: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                id: { type: Type.STRING },
                                label: { type: Type.STRING },
                                group: { type: Type.STRING, enum: ['core', 'soft', 'tool'] },
                                value: { type: Type.NUMBER }
                            }
                        }
                    },
                    links: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                source: { type: Type.STRING },
                                target: { type: Type.STRING },
                                value: { type: Type.NUMBER }
                            }
                        }
                    }
                }
            }
        }
    });

    const text = response.text;
    if(!text) throw new Error("Pipeline failed to generate graph");
    return JSON.parse(text) as SkillGraphData;

  } catch (error) {
    console.error("Skill Graph Pipeline Error:", error);
    // Fallback graph
    return {
        nodes: [
            { id: '1', label: 'Candidate', group: 'core', value: 10 },
            { id: '2', label: 'Skills', group: 'tool', value: 5 }
        ],
        links: [
            { source: '1', target: '2', value: 1 }
        ]
    };
  }
};

/**
 * Simulates pipelines/resume_pipeline.py
 * Runs the configured AI engine to process a resume.
 */
export const runResumePipeline = async (resumeText: string) => {
    // This uses the configurable engine (DeepSeek/OpenAI/Gemini)
    return globalAIEngine.generateResponse(
        `Analyze this resume summary: ${resumeText.slice(0, 1000)}`, 
        "Provide a 3-bullet point technical summary."
    );
};
