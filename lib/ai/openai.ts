import OpenAI from 'openai';
import {getServerEnv} from '@/lib/utils/env';

let client: OpenAI | null = null;

export function getOpenAiClient() {
  if (client) {
    return client;
  }

  const {openAiApiKey} = getServerEnv();
  if (!openAiApiKey) {
    throw new Error('OPENAI_API_KEY is not configured.');
  }

  client = new OpenAI({apiKey: openAiApiKey});
  return client;
}

export async function generateArabicContent(prompt: string) {
  const openai = getOpenAiClient();
  const model = process.env.OPENAI_MODEL ?? 'gpt-4o-mini';

  const response = await openai.responses.create({
    model,
    input: [
      {
        role: 'system',
        content:
          'You are an Arabic-first SaaS content assistant specialized in Egyptian Arabic technology content. Return concise production-ready text in Arabic unless asked otherwise.'
      },
      {
        role: 'user',
        content: prompt
      }
    ]
  });

  return response.output_text;
}
