
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Flashcard, ConceptMapData } from "../types";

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

/**
 * Generate Flashcards from material content
 */
export const generateFlashcards = async (content: string): Promise<Flashcard[]> => {
  const schema: Schema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        front: {
          type: Type.STRING,
          description: "The term or question on the front of the flashcard.",
        },
        back: {
          type: Type.STRING,
          description: "The definition or answer on the back of the flashcard.",
        },
      },
      required: ["front", "back"],
    },
  };

  try {
    const response = await ai.models.generateContent({
      model: FLASHCARD_MODEL,
      contents: `Generate 5-8 high-quality study flashcards based on the following text. 
      Focus on key concepts, definitions, and important dates/formulas.
      
      Text: ${content.substring(0, 20000)}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as Flashcard[];
    }
    return [];
  } catch (error) {
    console.error("Failed to generate flashcards:", error);
    return [];
  }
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
