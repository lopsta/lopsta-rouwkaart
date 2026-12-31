import { describe, expect, it } from 'vitest';
import { emptyAddress, type AddressFile } from '../shared/address';
import { dashboardData } from '../shared/dashboard';
import { defaults } from '../shared/payload';

function file(id: number): AddressFile {
  const record = emptyAddress();
  Object.assign(record.NAME, { ANREDE: 'Frau', VORNAME: 'Anna', NACHNAME: 'Müller' });
  Object.assign(record.KONTAKT, { STRASSE: 'Markt', HAUSNUMMER: '2', POSTLEITZAHL: '12345', ORT: 'Bonn' });
  return { fileName: id + '.json', filePath: '/' + id, modifiedAt: id, record };
}

describe('dashboard', () => {
  it('counts each address once per check and once overall, then updates on correction', () => {
    const a = file(1);
    const b = file(2);
    const contact = b.record.KONTAKT;
    Object.assign(contact, { STRASSE: '', ORT: '', POSTLEITZAHL: '' });
    const data = dashboardData([a, b]);
    expect(data.stats.map(group => group.files.length)).toEqual([2, 1, 1]);
    expect(data.groups.get('place')?.files).toEqual([b]);
    expect(data.groups.get('street')?.files).toEqual([b]);
    Object.assign(contact, a.record.KONTAKT);
    expect(dashboardData([a,b]).groups.get('review')?.files).toEqual([]);
  });

  it('distinguishes a shared household from likely duplicates and keeps originals', () => {
    const [a, b, c] = [1, 2, 3].map(file);
    b.record.NAME.NACHNAME = ' MÜLLER ';
    c.record.NAME.VORNAME = 'Ida';
    const data = dashboardData([a, b, c]);
    expect(data.groups.get('duplicate')?.files).toEqual([a, b]);
    expect(data.groups.get('complete')?.files).toHaveLength(3);
  });

  it('supports custom categories, free recipients and invalid formats', () => {
    const a = file(1);
    Object.assign(a.record.NAME, { ANREDE: 'ohne', VORNAME: '' });
    a.record.PAYLOAD.KATEGORIE = 9;
    a.record.KONTAKT.POSTLEITZAHL = 'x';
    const config = structuredClone(defaults);
    config.categories.push({ label: 'Verein', value: 9 });
    const data = dashboardData([a], config);
    expect(data.groups.get('category-9')).toMatchObject({ label: 'Verein', files: [a] });
    expect(data.groups.get('format')?.files).toEqual([a]);
    expect(data.groups.get('recipient')?.files).toEqual([]);
  });

  it('handles empty folders and sorts only the recent list by modification time', () => {
    expect(dashboardData([]).stats.map(g => g.files.length)).toEqual([0, 0, 0]);
    const files = [1, 2, 3, 4, 5, 6].map(file);
    expect(dashboardData(files).recent.map(f => f.modifiedAt)).toEqual([6, 5, 4, 3, 2]);
    expect(files[0].modifiedAt).toBe(1);
  });
});
