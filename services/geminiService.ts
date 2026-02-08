
import { GoogleGenAI, Schema, Type } from "@google/genai";
import { ConceptMapData, Flashcard } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Model Constants
const CHAT_MODEL = "gemini-3-flash-preview";
const SEARCH_MODEL = "gemini-3-pro-preview"; // Use Pro for Search Grounding
const FLASHCARD_MODEL = "gemini-3-flash-preview";
const CONCEPT_MODEL = "gemini-3-flash-preview";

/**
 * Chat with the document content (Study Buddy)
 */
export const createStudySession = (context: string) => {
  const chat = ai.chats.create({
    model: CHAT_MODEL,
    config: {
      systemInstruction: `You are an advanced AI Study Buddy for a student platform. 
      You have access to the following study material content provided by the user:
      
      --- MATERIAL START ---
      ${context.substring(0, 30000)} 
      --- MATERIAL END ---
      
      Answer the student's questions based strictly on this material. 
      Be concise, encouraging, and academic. 
      If the answer isn't in the notes, say so politely.
      Format your answers with Markdown for readability (lists, bolding).`,
    },
  });

  return chat;
};

/**
 * Perform AI Search with Google Search Grounding
 */
export const performAISearch = async (query: string): Promise<{ text: string, sources: any[] }> => {
  try {
    const response = await ai.models.generateContent({
      model: SEARCH_MODEL,
      contents: `Answer the following student query concisely. 
      Query: ${query}`,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "text/plain"
      },
    });

    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources = groundingChunks.map((chunk: any) => chunk.web).filter((web: any) => web);

    return {
      text: response.text || "No answer found.",
      sources: sources
    };
  } catch (error) {
    console.error("AI Search Error:", error);
    return { text: "Sorry, I couldn't connect to the global knowledge base right now.", sources: [] };
  }
};

/**
 * Analyze uploaded file metadata (Simulated)
 */
export const analyzeFileMetadata = async (filename: string): Promise<{ title: string, subject: string, description: string, tags: string[] }> => {
  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      subject: { type: Type.STRING },
      description: { type: Type.STRING },
      tags: { type: Type.ARRAY, items: { type: Type.STRING } }
    },
    required: ['title', 'subject', 'description', 'tags']
  };

  try {
    const response = await ai.models.generateContent({
      model: CHAT_MODEL,
      contents: `Simulate an analysis of a student study file named "${filename}". 
            Based on the filename, generate a professional Title, likely Subject (e.g., Mathematics, Computer Science, Biology), 
            a concise 2-sentence Description, and 3 relevant Tags.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema
      }
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    throw new Error("No data returned");
  } catch (e) {
    console.error(e);
    return {
      title: filename,
      subject: "General",
      description: "Uploaded document.",
      tags: ["Notes"]
    };
  }
};

// Helper for retrying 429 errors
const retryWithBackoff = async <T>(fn: () => Promise<T>, retries = 3, delay = 2000): Promise<T> => {
  try {
    return await fn();
  } catch (error: any) {
    if (retries === 0 || (!error?.status?.includes('RESOURCE_EXHAUSTED') && error?.status !== 429)) {
      throw error;
    }
    console.warn(`Rate limited. Retrying in ${delay}ms... (${retries} retries left)`);
    await new Promise(resolve => setTimeout(resolve, delay));
    return retryWithBackoff(fn, retries - 1, delay * 2);
  }
};

/**
 * Generate Flashcards from material content
 */
export const generateFlashcards = async (content: string): Promise<Flashcard[]> => {
  const prompt = `
    Analyze the following study material and create 5-10 high-quality flashcards.
    Focus on key definitions, formulas, and important concepts.
    Return ONLY a JSON array of objects with 'front' and 'back' properties.
    Do not use markdown formatting.
    
    Content:
    ${content.slice(0, 10000)} // Limit context window
    `;

  return retryWithBackoff(async () => {
    try {
      const response = await ai.models.generateContent({
        model: FLASHCARD_MODEL,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        }
      });

      if (!response.text) {
        throw new Error("No text returned from Gemini");
      }

      // Clean markdown check
      const jsonStr = response.text.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(jsonStr) as Flashcard[];
    } catch (error) {
      console.error("Error generating flashcards:", error);
      throw error;
    }
  });
};

/**
 * Generate a Concept Map (Knowledge Graph) from material content
 */
export const generateConceptMap = async (content: string, title: string): Promise<ConceptMapData> => {
  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      nodes: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            label: { type: Type.STRING },
            type: { type: Type.STRING, enum: ['core', 'related', 'external'] },
            description: { type: Type.STRING }
          },
          required: ['id', 'label', 'type']
        }
      },
      edges: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            source: { type: Type.STRING },
            target: { type: Type.STRING },
            label: { type: Type.STRING }
          },
          required: ['source', 'target', 'label']
        }
      }
    },
    required: ['nodes', 'edges']
  };

  try {
    const response = await ai.models.generateContent({
      model: CONCEPT_MODEL,
      contents: `Analyze the following study notes titled "${title}". 
      Create a concept map representing the core topic, 4-6 main sub-concepts found in the text, and 1-2 external related topics (topics that aren't in the text but are logically connected, e.g., if the text is about Photosynthesis, an external topic might be 'Global Warming' or 'Plant Biology').
      
      The 'core' node should be the main title.
      'related' nodes are concepts found in the text.
      'external' nodes are broader connections.
      
      Text: ${content.substring(0, 15000)}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as ConceptMapData;
    }
    throw new Error("No data returned");
  } catch (error) {
    console.error("Failed to generate concept map:", error);
    // Fallback data
    return {
      nodes: [
        { id: '1', label: title, type: 'core', description: 'Main Topic' },
        { id: '2', label: 'Key Concept 1', type: 'related', description: 'Extracted from text' },
        { id: '3', label: 'Key Concept 2', type: 'related', description: 'Extracted from text' },
      ],
      edges: [
        { source: '1', target: '2', label: 'includes' },
        { source: '1', target: '3', label: 'relates to' },
      ]
    };
  }
};
