import { describe, expect, it } from 'vitest';
import { activeSwitches, categoriesFor, defaults, matchesPayload, newPayload, validLabels } from '../shared/payload';

describe('configurable address fields', () => {
  it('keeps the original defaults', () => {
    expect(categoriesFor().map(c => c.value)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(newPayload()).toEqual({ KATEGORIE: 0, INFO: true, BEERDIGUNG: false, TRAUERFEIER: false });
  });

  it('uses stable keys and supports an empty set of switches', () => {
    const config = structuredClone(defaults);
    config.switches[0].label = 'Einladung';
    config.switches.push({ value: 'FLAG_test', label: 'Blumen' });
    expect(newPayload(config)).toMatchObject({ INFO: true, FLAG_test: false });
    expect(activeSwitches(config)[0].label).toBe('Einladung');
    config.switches.forEach(f => f.hidden = true);
    expect(newPayload(config)).toEqual({ KATEGORIE: 0 });
  });

  it('retains existing category ids and handles unknown ids', () => {
    const config = structuredClone(defaults);
    config.categories[2].hidden = true;
    expect(categoriesFor(config).some(c => c.value === 2)).toBe(false);
    expect(categoriesFor(config, [2, 80]).map(c => c.value)).toContain(2);
    expect(categoriesFor(config, [80]).at(-1)?.value).toBe(80);
  });

  it('combines category and switches, treating absent flags as off', () => {
    const data = { KATEGORIE: 8, INFO: true, EXTRA: true };
    expect(matchesPayload(data, '8', ['INFO', 'EXTRA'])).toBe(true);
    expect(matchesPayload(data, '7', ['EXTRA'])).toBe(false);
    expect(matchesPayload(data, '', ['INFO', 'MISSING'])).toBe(false);
  });

  it('rejects empty or repeated labels', () => {
    const config = structuredClone(defaults);
    expect(validLabels(config)).toBe(true);
    config.switches[1].label = ' info ';
    expect(validLabels(config)).toBe(false);
    config.switches[1].label = ' ';
    expect(validLabels(config)).toBe(false);
  });
});
