
import { GoogleGenAI } from "@google/genai";
import { AIEngineProvider } from "../types";
import { 
  DEEPSEEK_RESUME_PROMPT, 
  DEEPSEEK_TRUTH_DETECTION_PROMPT, 
  OPENAI_CHAT_PROMPT 
} from "../utils/promptTemplates";

/**
 * Simulates ai_engines/deepseek/deepseek_client.py and ai_engines/openai/openai_client.py
 * 
 * Since we cannot actually call non-Gemini APIs in this demo without CORS/Key issues,
 * we use Gemini to SIMULATE the behavior/persona of these other engines.
 * 
 * This allows the Architecture to be demonstrated fully.
 */

export class MultiModelGateway {
  private apiKey: string;
  private provider: AIEngineProvider;

  constructor(apiKey: string, provider: AIEngineProvider = 'gemini') {
    this.apiKey = apiKey;
    this.provider = provider;
  }

  private getClient() {
    // In a real backend, this would switch between `new OpenAI()` or `new DeepSeek()`
    // Here, we stick to Gemini but inject "Persona" prompts.
    return new GoogleGenAI({ apiKey: this.apiKey });
  }

  public setProvider(provider: AIEngineProvider) {
    this.provider = provider;
  }

  public getProvider(): AIEngineProvider {
    return this.provider;
  }

  /**
   * Routes the prompt to the correct "Engine"
   */
  async generateResponse(basePrompt: string, systemInstruction?: string): Promise<string> {
    const ai = this.getClient();
    
    let finalSystemInstruction = systemInstruction || "You are a helpful AI assistant.";
    let modelName = 'gemini-2.5-flash';

    // ENGINE SWITCHING LOGIC
    if (this.provider === 'deepseek') {
      // Simulate DeepSeek-V3 behavior
      finalSystemInstruction = `[SYSTEM: ACTIVATING DEEPSEEK SIMULATION LAYER]\n${DEEPSEEK_RESUME_PROMPT}\n${systemInstruction}`;
      // In a real app: const ds = new DeepSeekClient(...); return ds.generate(...)
    } else if (this.provider === 'openai') {
      // Simulate OpenAI GPT-4 behavior
      finalSystemInstruction = `[SYSTEM: ACTIVATING OPENAI SIMULATION LAYER]\n${OPENAI_CHAT_PROMPT}\n${systemInstruction}`;
      // In a real app: const openai = new OpenAI(...); return openai.chat.completions.create(...)
    }

    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: basePrompt,
        config: {
          systemInstruction: finalSystemInstruction
        }
      });
      return response.text || "";
    } catch (e) {
      console.error(`Error in ${this.provider} engine:`, e);
      throw e;
    }
  }
}

// Singleton instance for the app
export const globalAIEngine = new MultiModelGateway("");
