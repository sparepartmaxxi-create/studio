'use server';

/**
 * @fileOverview An AI flow to estimate application development cost and timeline.
 *
 * - estimateAppCost - A function that provides a cost and timeline estimate.
 * - CostEstimateInput - The input type for the estimateAppCost function.
 * - CostEstimateOutput - The return type for the estimateAppCost function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const CostEstimateInputSchema = z.object({
  description: z.string().describe('A detailed description of the application idea and its features.'),
});
export type CostEstimateInput = z.infer<typeof CostEstimateInputSchema>;

const CostEstimateOutputSchema = z.object({
  estimatedCost: z.object({
    min: z.number().describe('The minimum estimated cost in IDR.'),
    max: z.number().describe('The maximum estimated cost in IDR.'),
  }),
  estimatedTimeline: z.object({
    min: z.number().describe('The minimum estimated time.'),
    max: z.number().describe('The maximum estimated time.'),
    unit: z.string().describe('The unit of time (e.g., "minggu", "bulan").'),
  }),
  featureBreakdown: z
    .array(z.string())
    .describe('A high-level list of the primary features derived from the description.'),
  notes: z
    .string()
    .describe('Important clarifying notes, assumptions, or disclaimers about the estimation.'),
});
export type CostEstimateOutput = z.infer<typeof CostEstimateOutputSchema>;

export async function estimateAppCost(input: CostEstimateInput): Promise<CostEstimateOutput> {
  return costEstimatorFlow(input);
}

const prompt = ai.definePrompt({
  name: 'costEstimatorPrompt',
  input: { schema: CostEstimateInputSchema },
  output: { schema: CostEstimateOutputSchema },
  prompt: `You are an expert software project manager with 20 years of experience building applications for clients in Indonesia. Your task is to provide a high-level, ballpark cost and timeline estimation for a new application based on a user's description.

Analyze the user's description and perform the following steps:

1.  **Feature Breakdown**: Identify 3-5 primary, high-level features from the description.
2.  **Estimate Cost**: Based on the features, estimate a cost range in Indonesian Rupiah (IDR). Provide a minimum and maximum value. Assume a small freelance team or agency in Indonesia.
3.  **Estimate Timeline**: Estimate a realistic time range for development. Provide a minimum, maximum, and a unit (e.g., 'minggu', 'bulan').
4.  **Add Notes**: Include a brief disclaimer stating that this is a rough estimate and a detailed quote would require a full specification document.

User's App Description:
{{{description}}}

Provide the output in the requested JSON format.
`,
});

const costEstimatorFlow = ai.defineFlow(
  {
    name: 'costEstimatorFlow',
    inputSchema: CostEstimateInputSchema,
    outputSchema: CostEstimateOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
