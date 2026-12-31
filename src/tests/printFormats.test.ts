import { describe, expect, it } from 'vitest';
import { emptyAddress } from '../shared/address';
import { defaults } from '../shared/payload';
import { buildCsv, buildListHtml, largeLabels } from '../renderer/services/printFormats';
import { buildLabelsHtml } from '../renderer/services/labelGenerator';

function example() {
  const record = emptyAddress();
  Object.assign(record.NAME, { ANREDE: 'ohne', NACHNAME: 'Müller; "Mayer"' });
  Object.assign(record.KONTAKT, { POSTLEITZAHL: '01067', ORT: 'Dresden', STRASSE: 'A & B', EMAIL: 'a@example.org' });
  record.NOTIZ = 'Vertraulich';
  record.PAYLOAD = { KATEGORIE: 1, FLAG_1: true };
  return record;
}

describe('print and mail merge formats', () => {
  it('uses UTF-8 BOM, semicolons, CRLF and quoted fields with embedded quotes and line breaks', () => {
    const record = example();
    record.KONTAKT.FIRMA = 'Zeile 1\nZeile 2';
    const csv = buildCsv([record]);
    expect(csv.startsWith('\uFEFF"Anrede";"Titel";"Vorname";"Nachname"')).toBe(true);
    expect(csv).toContain('\r\n"";"";"";"Müller; ""Mayer""";"Zeile 1\nZeile 2"');
    expect(csv).toContain('"01067";"Dresden"');
    expect(csv.endsWith('\r\n')).toBe(true);
    expect(csv).not.toContain('Vertraulich');
  });

  it('includes only active switches and protects spreadsheet formula prefixes', () => {
    const record = example();
    const config = structuredClone(defaults);
    config.switches = [{ value: 'FLAG_1', label: 'Blumen' }, { value: 'INFO', label: 'Intern', hidden: true }];
    record.NAME.NACHNAME = '  =2+2';
    const csv = buildCsv([record], config);
    expect(csv).toContain('"Schalter_Blumen"');
    expect(csv).toContain('"Familie";"Ja"');
    expect(csv).not.toContain('Intern');
    expect(csv).toContain("'  =2+2");
  });

  it('renders escaped, printable list rows with custom CSS and no private notes', () => {
    const record = example();
    record.NAME.NACHNAME = '<script>alert(1)</script>';
    const html = buildListHtml([record], defaults, '.kontakt { display:none }');
    expect(html).toContain('&lt;script&gt;');
    expect(html).toContain('A &amp; B');
    expect(html).toContain('01067 Dresden');
    expect(html).toContain('.kontakt { display:none }');
    expect(html).not.toMatch(/<script>|Vertraulich|ohne/);
  });

  it('keeps label and list styles separate and prevents premature style termination', () => {
    const labels = buildLabelsHtml([example()], largeLabels);
    expect(labels).toContain('--label-width: 90mm');
    expect(labels).not.toContain('a@example.org');
    for (const html of [buildListHtml([], defaults, '</style><script>bad'), buildLabelsHtml([], '</style><script>bad')]) {
      expect(html).not.toContain('<script>bad');
    }
  });
});
