// Sales report summarizer flow for generating summaries of sales data using AI.

'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SalesReportSummarizerInputSchema = z.object({
  salesData: z
    .string()
    .describe('The sales data in JSON format to be summarized.'),
});
export type SalesReportSummarizerInput = z.infer<typeof SalesReportSummarizerInputSchema>;

const SalesReportSummarizerOutputSchema = z.object({
  summary: z.string().describe('The summary of the sales report.'),
});
export type SalesReportSummarizerOutput = z.infer<typeof SalesReportSummarizerOutputSchema>;

export async function summarizeSalesReport(
  input: SalesReportSummarizerInput
): Promise<SalesReportSummarizerOutput> {
  return summarizeSalesReportFlow(input);
}

const salesReportSummarizerPrompt = ai.definePrompt({
  name: 'salesReportSummarizerPrompt',
  input: {schema: SalesReportSummarizerInputSchema},
  output: {schema: SalesReportSummarizerOutputSchema},
  prompt: `You are an AI assistant tasked with summarizing sales reports.

  Please analyze the following sales data and provide a concise summary of key trends and insights.
  Ensure the summary is easy to understand and highlights important information such as total sales, top-selling products, and any significant changes in sales patterns.

  Sales Data: {{{salesData}}} `,
});

const summarizeSalesReportFlow = ai.defineFlow(
  {
    name: 'summarizeSalesReportFlow',
    inputSchema: SalesReportSummarizerInputSchema,
    outputSchema: SalesReportSummarizerOutputSchema,
  },
  async input => {
    const {output} = await salesReportSummarizerPrompt(input);
    return output!;
  }
);
