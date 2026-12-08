import { MockLanguageModelV4 } from 'ai/test';
import { interpretWithModel, interpretWithRules } from './interpret';

describe('interpretWithRules (offline fallback)', () => {
  it('extracts light, pets and budget from a natural sentence', () => {
    const { filters, source } = interpretWithRules('pet safe plant for a dark bathroom under $40');
    expect(source).toBe('rules');
    expect(filters).toMatchObject({ petSafe: true, light: 'low', maxPrice: 40 });
    expect(filters.q).toBeUndefined();
  });

  it('maps beginner phrasing to easy care', () => {
    expect(interpretWithRules('something hard to kill for a beginner').filters.care).toBe('easy');
  });

  it('detects categories and price ranges', () => {
    const { filters } = interpretWithRules('ceramic planter between 20 and 40');
    expect(filters).toMatchObject({ category: 'Pots & planters', minPrice: 20, maxPrice: 40, q: 'ceramic' });
  });

  it('keeps unknown nouns as keywords', () => {
    expect(interpretWithRules('hanging fern').filters.q).toBe('hanging fern');
  });

  it('falls back to a plain keyword search summary', () => {
    expect(interpretWithRules('monstera').summary).toBe('Showing results for “monstera”.');
  });
});

describe('interpretWithModel', () => {
  const reply = (object: unknown) =>
    new MockLanguageModelV4({
      doGenerate: async () => ({
        content: [{ type: 'text', text: JSON.stringify(object) }],
        finishReason: { unified: 'stop', raw: 'stop' },
        usage: {
          inputTokens: { total: 10, noCache: 10, cacheRead: 0, cacheWrite: 0 },
          outputTokens: { total: 10, text: 10, reasoning: 0 },
        },
        warnings: [],
      }),
    });

  it('turns the model output into validated filters', async () => {
    const model = reply({
      category: 'Indoor plants',
      light: 'low',
      care: 'easy',
      petSafe: true,
      minPrice: null,
      maxPrice: 35,
      keywords: 'palm',
      summary: 'An easy, pet-safe palm for low light under $35.',
    });
    const result = await interpretWithModel('low light palm, I have a cat, < $35', model);
    expect(result.source).toBe('ai');
    expect(result.summary).toMatch(/pet-safe palm/);
    expect(result.filters).toMatchObject({
      category: 'Indoor plants',
      light: 'low',
      care: 'easy',
      petSafe: true,
      maxPrice: 35,
      q: 'palm',
      sort: 'featured',
    });
  });

  it('rejects output that does not match the schema', async () => {
    const model = reply({ light: 'pitch black', summary: 'x' });
    await expect(interpretWithModel('dark', model)).rejects.toThrow();
  });
});
