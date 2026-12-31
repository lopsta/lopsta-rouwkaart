type Field<T> = { value: T; label: string; hidden?: boolean };
export type PayloadConfig = {
  categories: Field<number>[];
  switches: Field<string>[];
};

export const defaults: PayloadConfig = {
  categories: ['Nicht zugeordnet', 'Familie', 'Freund:in', 'Bekannte:r', 'Beruflicher Kontakt', 'Sonstige:r']
    .map((label, value) => ({ value, label })),
  switches: [
    { value: 'INFO', label: 'Info' },
    { value: 'BEERDIGUNG', label: 'Beerdigung' },
    { value: 'TRAUERFEIER', label: 'Trauerfeier' }
  ]
};

export type Payload = { KATEGORIE: number; [field: string]: number | boolean | undefined };

export function activeSwitches(config = defaults) {
  return config.switches.filter(field => !field.hidden);
}

export function categoriesFor(config = defaults, used: number[] = []) {
  const values = new Set(used);
  const options = config.categories.filter(field => !field.hidden || values.has(field.value))
    .map(field => ({ value: field.value, label: field.label + (field.hidden ? ' (inaktiv)' : '') }));
  for (const field of config.categories) values.delete(field.value);
  for (const value of values) options.push({ value, label: 'Kategorie ' + value });
  return options;
}

export function newPayload(config = defaults): Payload {
  const payload: Payload = { KATEGORIE: 0 };
  for (const field of activeSwitches(config)) payload[field.value] = field.value === 'INFO';
  return payload;
}

export function matchesPayload(payload: Payload, category: string, switches: string[]) {
  return (category === '' || payload.KATEGORIE === Number(category))
    && switches.every(key => payload[key] === true);
}

export function validLabels(config: PayloadConfig) {
  return [config.categories, config.switches].every(fields => {
    const labels = fields.map(field => field.label.trim().toLocaleLowerCase('de'));
    return !labels.includes('') && new Set(labels).size === labels.length;
  });
}
