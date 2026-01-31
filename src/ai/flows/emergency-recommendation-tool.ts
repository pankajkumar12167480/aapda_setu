'use server';

/**
 * @fileOverview An AI-powered tool that analyzes incoming incident reports and suggests appropriate emergency response actions.
 *
 * - getEmergencyRecommendations - A function that handles the emergency recommendation process.
 * - EmergencyRecommendationInput - The input type for the getEmergencyRecommendations function.
 * - EmergencyRecommendationOutput - The return type for the getEmergencyRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EmergencyRecommendationInputSchema = z.object({
  incidentReport: z
    .string()
    .describe('A detailed description of the incident reported by a citizen.'),
});
export type EmergencyRecommendationInput = z.infer<typeof EmergencyRecommendationInputSchema>;

const EmergencyRecommendationOutputSchema = z.object({
  recommendedActions: z
    .string()
    .describe(
      'A list of recommended emergency response actions based on the incident report.'
    ),
});
export type EmergencyRecommendationOutput = z.infer<typeof EmergencyRecommendationOutputSchema>;

export async function getEmergencyRecommendations(
  input: EmergencyRecommendationInput
): Promise<EmergencyRecommendationOutput> {
  return emergencyRecommendationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'emergencyRecommendationPrompt',
  input: {schema: EmergencyRecommendationInputSchema},
  output: {schema: EmergencyRecommendationOutputSchema},
  prompt: `You are an AI assistant that analyzes incident reports and suggests appropriate emergency response actions.

  Analyze the following incident report and provide a list of recommended actions authorities should take.

  Incident Report: {{{incidentReport}}}`,
});

const emergencyRecommendationFlow = ai.defineFlow(
  {
    name: 'emergencyRecommendationFlow',
    inputSchema: EmergencyRecommendationInputSchema,
    outputSchema: EmergencyRecommendationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
