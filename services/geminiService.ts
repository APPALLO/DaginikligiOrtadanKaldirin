import { GoogleGenAI, Type, Schema } from "@google/genai";
import { RoomAnalysis, ChatMessage } from "../types";

// Initialize the client
// The API key is guaranteed to be available in process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const ANALYSIS_MODEL = 'gemini-3-pro-preview';
const CHAT_MODEL = 'gemini-3-pro-preview';

const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    roomType: { type: Type.STRING, description: "The type of room identified (e.g., Bedroom, Kitchen)" },
    clutterLevel: { type: Type.STRING, enum: ["Low", "Medium", "High"], description: "The assessed level of clutter" },
    summary: { type: Type.STRING, description: "A brief friendly summary of the room's state" },
    identifiedItems: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "List of specific clutter items identified"
    },
    organizationTips: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          suggestedProduct: { type: Type.STRING, description: "A generic product suggestion (e.g., 'Clear plastic bins')" }
        }
      }
    },
    actionPlan: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Step-by-step numbered list of actions to declutter this specific room"
    }
  },
  required: ["roomType", "clutterLevel", "summary", "identifiedItems", "organizationTips", "actionPlan"]
};

export async function analyzeRoomImage(base64Image: string): Promise<RoomAnalysis> {
  try {
    const response = await ai.models.generateContent({
      model: ANALYSIS_MODEL,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image
            }
          },
          {
            text: "Analyze this room photo for organization and decluttering purposes. Identify the room type, clutter level, specific items causing clutter, and provide actionable tips and a step-by-step plan. Be encouraging and practical."
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        systemInstruction: "You are a world-class professional organizer like Marie Kondo. You are kind, non-judgmental, and practical."
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as RoomAnalysis;
  } catch (error) {
    console.error("Analysis failed:", error);
    throw error;
  }
}

export async function sendChatMessage(
  history: ChatMessage[], 
  newMessage: string, 
  base64ContextImage?: string
): Promise<string> {
  try {
    // Construct the full history for the model
    // We manually construct the content parts to include the image in the first turn if available
    const contents = [];

    // Add initial system context with image if it exists
    if (base64ContextImage) {
      contents.push({
        role: 'user',
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64ContextImage
            }
          },
          { text: "Here is the photo of my room I'd like to discuss." }
        ]
      });
      contents.push({
        role: 'model',
        parts: [{ text: "I've analyzed your room photo. How can I help you organize it further?" }]
      });
    }

    // Append the rest of the conversation
    history.forEach(msg => {
      contents.push({
        role: msg.role,
        parts: [{ text: msg.text }]
      });
    });

    // Add the new message
    contents.push({
      role: 'user',
      parts: [{ text: newMessage }]
    });

    const response = await ai.models.generateContent({
      model: CHAT_MODEL,
      contents: contents,
      config: {
        systemInstruction: "You are a helpful home organization assistant. Answer questions specifically about the room in the photo provided in the context. Keep answers concise and actionable."
      }
    });

    return response.text || "I'm sorry, I couldn't generate a response.";
  } catch (error) {
    console.error("Chat failed:", error);
    return "Sorry, I'm having trouble connecting right now.";
  }
}
