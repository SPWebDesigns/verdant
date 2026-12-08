import 'server-only';
import { createAnthropic } from '@ai-sdk/anthropic';
import { cacheLife } from 'next/cache';
import { interpretWithModel, interpretWithRules, type SearchInterpretation } from './interpret';

function configuredModel() {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;
  return createAnthropic({ apiKey })(process.env.AI_MODEL ?? 'claude-haiku-4-5');
}

/** Cached per query: identical searches don't pay for a second model call. */
export async function interpretQuery(query: string): Promise<SearchInterpretation> {
  'use cache';
  cacheLife('days');

  const model = configuredModel();
  if (!model) return interpretWithRules(query);
  try {
    return await interpretWithModel(query, model);
  } catch (err) {
    console.warn('AI search failed, using rule-based parser', err);
    return interpretWithRules(query);
  }
}
