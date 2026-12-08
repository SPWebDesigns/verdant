import { generateText, Output, type LanguageModel } from 'ai';
import { z } from 'zod';
import { CATEGORIES } from '@/db/catalog-data';
import { filtersSchema, type Filters } from '../filters';

/**
 * Natural-language shopping search: "pet safe plant for a dark bathroom
 * under $40" → structured catalog filters. Uses an LLM when one is
 * configured and a deterministic rule-based parser otherwise (and as a
 * fallback on any model error), so search never breaks.
 */

export const interpretationSchema = z.object({
  category: z.enum(CATEGORIES).nullable(),
  light: z.enum(['low', 'medium', 'bright']).nullable(),
  care: z.enum(['easy', 'moderate', 'expert']).nullable(),
  petSafe: z.boolean().nullable(),
  minPrice: z.number().nonnegative().nullable(),
  maxPrice: z.number().positive().nullable(),
  keywords: z
    .string()
    .nullable()
    .describe('Remaining product keywords such as "fern" or "hanging". Null if none.'),
  summary: z.string().describe('One short sentence restating what the shopper wants.'),
});
export type Interpretation = z.infer<typeof interpretationSchema>;

export interface SearchInterpretation {
  filters: Filters;
  summary: string;
  source: 'ai' | 'rules';
}

const SYSTEM = `You convert a plant shop customer's request into catalog filters.
Categories: ${CATEGORIES.join(', ')}.
Light: "low" (north window, dark room, bathroom without window, office), "medium" (bright room, no direct sun), "bright" (sunny windowsill, south facing).
Care: "easy" for beginners/forgetful/busy people/low maintenance; "expert" only if asked for a challenge.
petSafe: true only if cats, dogs, pets, kids or "non-toxic" are mentioned.
Prices are in USD. Only set fields the request implies; use null otherwise.
Put remaining product nouns (e.g. "fern", "palm", "hanging", "gift") in keywords; never repeat words already captured by other fields.`;

export async function interpretWithModel(query: string, model: LanguageModel): Promise<SearchInterpretation> {
  const { output } = await generateText({
    model,
    system: SYSTEM,
    prompt: query,
    output: Output.object({ schema: interpretationSchema }),
    maxRetries: 1,
    abortSignal: AbortSignal.timeout(8000),
  });
  return { filters: toFilters(output), summary: output.summary, source: 'ai' };
}

function toFilters(i: Interpretation): Filters {
  return filtersSchema.parse({
    category: i.category ?? undefined,
    light: i.light ?? undefined,
    care: i.care ?? undefined,
    petSafe: i.petSafe || undefined,
    minPrice: i.minPrice ?? undefined,
    maxPrice: i.maxPrice ?? undefined,
    q: i.keywords?.trim() || undefined,
  });
}

// ---------------------------------------------------------------------------
// Rule-based fallback
// ---------------------------------------------------------------------------

const RULES: { pattern: RegExp; apply: (f: Partial<Interpretation>) => void; label: string }[] = [
  { pattern: /\b(pet|pets|cat|cats|dog|dogs|non[- ]?toxic|kids?|puppy|kitten)\b/, apply: (f) => (f.petSafe = true), label: 'safe for pets' },
  { pattern: /\b(low light|dark|shade|shady|north|no window|windowless|bathroom|office|dim)\b/, apply: (f) => (f.light = 'low'), label: 'low light' },
  { pattern: /\b(sunny|sun|bright|south|windowsill|direct light)\b/, apply: (f) => (f.light = 'bright'), label: 'bright light' },
  { pattern: /\b(easy|beginner|beginners|hard to kill|low maintenance|forgetful|busy|indestructible|first plant)\b/, apply: (f) => (f.care = 'easy'), label: 'easy care' },
  { pattern: /\b(succulent|succulents|cactus|cacti)\b/, apply: (f) => (f.category = 'Succulents & cacti'), label: 'succulents & cacti' },
  { pattern: /\b(pot|pots|planter|planters|basket)\b/, apply: (f) => (f.category = 'Pots & planters'), label: 'pots & planters' },
  { pattern: /\b(watering can|mister|fertili[sz]er|plant food|tool|tools)\b/, apply: (f) => (f.category = 'Plant care'), label: 'plant care' },
];

const STOP = new Set(
  'a an the for and or with my me i im i\'m to of in on that is are it some something plant plants want need looking find show under below less than over above more cheap budget room home house thats which can survive will safe friendly loving lover between around about from usd dollars price'.split(' '),
);
const CONSUMED = /\b(low light|no window|hard to kill|low maintenance|first plant|watering can|plant food|direct light|non[- ]?toxic)\b/g;

export function interpretWithRules(query: string): SearchInterpretation {
  const text = query.toLowerCase();
  const found: Partial<Interpretation> = {};
  const labels: string[] = [];

  for (const rule of RULES) {
    if (rule.pattern.test(text)) {
      rule.apply(found);
      labels.push(rule.label);
    }
  }

  const under = text.match(/(?:under|below|less than|max(?:imum)?|up to|<)\s*\$?\s*(\d+)/);
  const over = text.match(/(?:over|above|more than|at least|min(?:imum)?|>)\s*\$?\s*(\d+)/);
  const between = text.match(/\$?(\d+)\s*(?:-|to|and)\s*\$?(\d+)/);
  if (between) {
    found.minPrice = Number(between[1]);
    found.maxPrice = Number(between[2]);
  } else {
    if (under) found.maxPrice = Number(under[1]);
    if (over) found.minPrice = Number(over[1]);
  }
  if (found.maxPrice) labels.push(`under $${found.maxPrice}`);
  if (found.minPrice) labels.push(`over $${found.minPrice}`);

  // Whatever words no rule consumed become keywords.
  const consumedWords = new Set(
    RULES.flatMap((r) => (text.match(new RegExp(r.pattern.source, 'g')) ?? []).flatMap((m) => m.split(/\s+/))),
  );
  const keywords = text
    .replace(CONSUMED, ' ')
    .replace(/\$?\d+/g, ' ')
    .split(/[^a-z-]+/)
    .filter((w) => w.length > 2 && !STOP.has(w) && !consumedWords.has(w))
    .slice(0, 3)
    .join(' ');

  const filters = toFilters({
    category: found.category ?? null,
    light: found.light ?? null,
    care: found.care ?? null,
    petSafe: found.petSafe ?? null,
    minPrice: found.minPrice ?? null,
    maxPrice: found.maxPrice ?? null,
    keywords: keywords || null,
    summary: '',
  });
  const summary = labels.length
    ? `Showing ${[...labels, ...(keywords ? [`“${keywords}”`] : [])].join(', ')}.`
    : `Showing results for “${query.trim()}”.`;
  return { filters, summary, source: 'rules' };
}
