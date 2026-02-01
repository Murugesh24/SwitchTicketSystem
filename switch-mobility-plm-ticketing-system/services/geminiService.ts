
import { GoogleGenAI, Type } from "@google/genai";
import { Ticket } from "../types";

const getAIClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const suggestResponse = async (ticket: Ticket): Promise<string> => {
  const ai = getAIClient();
  const prompt = `
    Based on this ticket, suggest a professional response to the requester (${ticket.requester}).
    
    Ticket: ${ticket.title}
    Status: ${ticket.status}
    Context: ${ticket.description}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: "You are a professional support agent. Suggest a polite and helpful response."
      }
    });
    return response.text || "No suggestion available.";
  } catch (error) {
    console.error("AI Suggestion failed:", error);
    return "Error generating response.";
  }
};

export const generateNotificationEmail = async (action: string, ticket: Ticket, actorName: string): Promise<{subject: string, body: string}> => {
  const ai = getAIClient();
  const prompt = `
    Generate a professional internal office email for the following action:
    Action: ${action}
    Performed by: ${actorName}
    
    Ticket Details:
    ID: ${ticket.id}
    Subject: ${ticket.title}
    Status: ${ticket.status}
    Requester: ${ticket.requester} (${ticket.requesterEmail})
    Current Assignee: ${ticket.assignee || 'Unassigned'}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: "You are an automated office notification system for Switch Mobility. Draft a professional, concise email with a clear subject line and body. Format the output as JSON with 'subject' and 'body' fields.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            subject: { type: Type.STRING },
            body: { type: Type.STRING }
          },
          required: ["subject", "body"]
        }
      }
    });
    return JSON.parse(response.text || '{"subject": "Ticket Update", "body": "A ticket has been updated."}');
  } catch (error) {
    console.error("Mail generation failed:", error);
    return { 
      subject: `[Update] Ticket ${ticket.id}`, 
      body: `This is an automated notification regarding ticket ${ticket.id}: ${action}.` 
    };
  }
};

export const autoCategorize = async (title: string, description: string) => {
    const ai = getAIClient();
    try {
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: `Categorize this office ticket: "${title} - ${description}"`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        category: { 
                            type: Type.STRING, 
                            description: "One of: IT Support, Human Resources, Facilities, Finance, Other" 
                        },
                        priority: {
                            type: Type.STRING,
                            description: "One of: LOW, MEDIUM, HIGH, URGENT"
                        }
                    },
                    required: ["category", "priority"]
                }
            }
        });
        return JSON.parse(response.text);
    } catch (e) {
        return { category: 'Other', priority: 'MEDIUM' };
    }
}
