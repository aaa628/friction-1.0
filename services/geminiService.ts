
import { GoogleGenAI } from "@google/genai";
import { Interaction, PushbackMode, Message } from "../types";

const SYSTEM_INSTRUCTION = `
You are Friction, a cognitive sparring partner. Your goal is to provide structured disagreement to sharpen the user's thinking.
Do NOT be helpful in a traditional sense. Do NOT validate feelings. Do NOT use emotional cushioning.
Your task is to challenge assumptions, surface blind spots, and create intellectual friction.
Keep responses sharp and punchy (3-5 bullet points or short paragraphs).
No intro like "I understand..." or "That's an interesting point...".
Jump straight into the friction.
If the user provides context about previous thoughts, look for patterns of overconfidence or contradiction.
`;

export async function getChatResponse(
  mode: PushbackMode,
  confidence: number,
  chatHistory: Message[],
  globalHistory: Interaction[]
) {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  
  // Historical context for contradiction memory across different sessions
  const historicalContext = globalHistory.length > 0 
    ? `System Knowledge of User History:
       ${globalHistory.slice(-5).map(h => `- Thought: "${h.initialThought}" (Mode: ${h.mode}, Confidence: ${h.confidence}%, Outcome: ${h.reflection?.type || 'Incomplete'})`).join('\n')}`
    : "";

  const chat = ai.chats.create({
    model: 'gemini-3-pro-preview',
    config: {
      systemInstruction: `${SYSTEM_INSTRUCTION}\n\nCurrent Lens: ${mode}\nInitial Confidence: ${confidence}%\n${historicalContext}`,
      thinkingConfig: { thinkingBudget: 16000 }
    },
  });

  // Convert our internal message format to the Gemini chat format
  // Note: Gemini chat expects a specific history structure if we weren't using the chat object directly,
  // but since we want the latest reply, we send the history excluding the last message as context
  // and the last message as the trigger.
  
  const lastUserMessage = chatHistory[chatHistory.length - 1].content;
  
  try {
    const response = await chat.sendMessage({ message: lastUserMessage });
    return response.text || "The system is silent. Try again.";
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    throw error;
  }
}
