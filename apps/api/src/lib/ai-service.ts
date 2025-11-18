import OpenAI from 'openai';
import { AISummary, DecisionOutcome } from '@governance/core';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
});

interface ProposalContext {
  title: string;
  description: string;
  comments: Array<{ author: string; body: string }>;
  votes: Array<{ voter: string; choice: string; weight: number }>;
}

export async function generateAISummary(context: ProposalContext): Promise<AISummary> {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is not configured');
  }

  const prompt = buildPrompt(context);

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        {
          role: 'system',
          content:
            'You are an AI assistant helping a governance council analyze proposals. Provide balanced, thoughtful analysis.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      response_format: { type: 'json_object' },
    });

    const responseText = completion.choices[0].message.content || '{}';
    const parsed = JSON.parse(responseText);

    return {
      keyArgumentsFor: parsed.keyArgumentsFor || [],
      keyArgumentsAgainst: parsed.keyArgumentsAgainst || [],
      balancedRationale: parsed.balancedRationale || '',
      suggestedOutcome: (parsed.suggestedOutcome as DecisionOutcome) || 'tabled',
      confidence: parsed.confidence || 0.5,
    };
  } catch (error) {
    console.error('AI summary generation failed:', error);
    throw new Error('Failed to generate AI summary');
  }
}

function buildPrompt(context: ProposalContext): string {
  const { title, description, comments, votes } = context;

  const yesVotes = votes.filter(v => v.choice === 'yes');
  const noVotes = votes.filter(v => v.choice === 'no');
  const abstainVotes = votes.filter(v => v.choice === 'abstain');

  const yesWeight = yesVotes.reduce((sum, v) => sum + v.weight, 0);
  const noWeight = noVotes.reduce((sum, v) => sum + v.weight, 0);

  return `
Analyze this governance proposal and provide a structured summary in JSON format.

**Proposal Title:** ${title}

**Description:**
${description}

**Comments (${comments.length}):**
${comments.map((c, i) => `${i + 1}. ${c.author}: ${c.body}`).join('\n')}

**Votes:**
- Yes: ${yesVotes.length} votes (weight: ${yesWeight})
- No: ${noVotes.length} votes (weight: ${noWeight})
- Abstain: ${abstainVotes.length} votes

Please provide a JSON response with the following structure:
{
  "keyArgumentsFor": ["argument 1", "argument 2", ...],
  "keyArgumentsAgainst": ["argument 1", "argument 2", ...],
  "balancedRationale": "A balanced summary considering all perspectives...",
  "suggestedOutcome": "accepted" | "rejected" | "tabled",
  "confidence": 0.0 to 1.0
}
`.trim();
}
