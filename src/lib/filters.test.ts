import { filtersToSearchParams, parseFilters } from './filters';

describe('parseFilters', () => {
  it('parses valid params', () => {
    expect(
      parseFilters({ category: 'Indoor plants', light: 'low', petSafe: 'true', maxPrice: '40', sort: 'rating' }),
    ).toEqual({ category: 'Indoor plants', light: 'low', petSafe: true, maxPrice: 40, sort: 'rating' });
  });

  it('drops invalid values instead of throwing', () => {
    expect(parseFilters({ light: 'neon', maxPrice: 'abc', category: 'Weapons', sort: 'random' })).toEqual({
      sort: 'featured',
    });
  });

  it('uses the first value of repeated params', () => {
    expect(parseFilters({ care: ['easy', 'expert'] }).care).toBe('easy');
  });
});

describe('filtersToSearchParams', () => {
  it('omits defaults and empty values so URLs stay short', () => {
    expect(filtersToSearchParams({ sort: 'featured', petSafe: false, light: 'bright' }).toString()).toBe('light=bright');
  });

  it('round-trips through parseFilters', () => {
    const filters = { category: 'Pots & planters' as const, minPrice: 20, sort: 'price-asc' as const };
    const params = Object.fromEntries(filtersToSearchParams(filters));
    expect(parseFilters(params)).toEqual(filters);
  });
});
