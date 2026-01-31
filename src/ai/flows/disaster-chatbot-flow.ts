
'use server';

/**
 * @fileOverview Emergency Assistant Chatbot Flow.
 * Provides guidance based on disaster management intents and protocols from JSON.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import chatbotKnowledge from '@/lib/chatbot-knowledge.json';

const ChatbotInputSchema = z.object({
  message: z.string().describe('The user question or message.'),
  history: z.array(z.object({
    role: z.enum(['user', 'model']),
    content: z.string()
  })).optional().describe('Previous chat history.')
});

export type ChatbotInput = z.infer<typeof ChatbotInputSchema>;

const ChatbotOutputSchema = z.object({
  response: z.string().describe('AI generated response based on the intent knowledge base.'),
  suggestedAction: z.string().optional().describe('A specific action code (e.g., call, show_map, helpline).')
});

export type ChatbotOutput = z.infer<typeof ChatbotOutputSchema>;

const prompt = ai.definePrompt({
  name: 'disasterChatbotPrompt',
  input: { schema: ChatbotInputSchema },
  output: { schema: ChatbotOutputSchema },
  prompt: `You are the Aapda Setu Emergency Assistant. Your goal is to provide accurate, concise, and life-saving guidance for users in India.

Context Knowledge Base (Intents):
${JSON.stringify(chatbotKnowledge.intents, null, 2)}

Fallback Logic:
${JSON.stringify(chatbotKnowledge.fallback, null, 2)}

Instructions:
1. Match the user message to the most relevant 'intent' using keywords and possible_questions.
2. If an intent is found, return the specified 'response' from that intent and set 'suggestedAction' to the intent's 'action'.
3. If no clear match is found, use the 'fallback' response and action.
4. If the user is in immediate danger or the intent has emergency_level 'high', emphasize calling 112.
5. Do NOT hallucinate information outside of the provided intents unless it is common emergency knowledge (like 112).

User Message: {{{message}}}
Chat History: 
{{#each history}}
  {{role}}: {{content}}
{{/each}}`
});

export async function chatWithAssistant(input: ChatbotInput): Promise<ChatbotOutput> {
  const { output } = await prompt(input);
  return output!;
}
