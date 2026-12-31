import type { AddressRecord } from '../../shared/address';
import { activeSwitches, categoriesFor, type PayloadConfig } from '../../shared/payload';
import { defaultCss } from './labelGenerator';

export type PrintStyle = { name: string; kind: 'labels' | 'list'; path: string };

export const largeLabels = defaultCss.slice(defaultCss.indexOf(':root')) + `
:root {
  --label-width: 90mm;
  --label-height: 34mm;
  --column-gap: 5mm;
  --label-font-family: Arial, sans-serif;
}
.feld { white-space: normal; overflow-wrap: anywhere; }
@page { size: A4; margin: 0; }`;

const listCss = `
@page { size: A4 portrait; margin: 14mm; }
* { box-sizing: border-box; }
body { margin: 0; color: #242424; background: white; font: 10pt/1.4 Arial, sans-serif; }
h1 { margin: 0 0 6mm; font-size: 17pt; }
h1 small { font-size: 10pt; font-weight: normal; color: #555; }
table { border-collapse: collapse; width: 100%; table-layout: fixed; }
th, td { padding: 2.5mm 1.5mm; text-align: left; vertical-align: top; border-bottom: 1px solid #ccc; overflow-wrap: anywhere; }
th { color: #92000b; border-bottom: 2px solid currentColor; }
thead { display: table-header-group; }
tr { break-inside: avoid; }
.kategorie { width: 18%; }
.kontakt { width: 29%; }
@media screen {
  body { background: #eee; padding: 8px; }
  main { max-width: 210mm; background: white; margin: auto; padding: 14mm; min-height: 297mm; }
}`;

function escape(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function names(record: AddressRecord) {
  const { ANREDE, TITEL, VORNAME, NACHNAME } = record.NAME;
  return [ANREDE === 'ohne' ? '' : ANREDE, TITEL, VORNAME, NACHNAME];
}

function categoryLabels(records: AddressRecord[], config?: PayloadConfig) {
  return new Map(categoriesFor(config, records.map(r => r.PAYLOAD.KATEGORIE)).map(c => [c.value, c.label]));
}

export function buildListHtml(records: AddressRecord[], config?: PayloadConfig, css = '') {
  const labels = categoryLabels(records, config);
  const lines = (...parts: string[]) => parts.filter(Boolean).map(escape).join('<br>');
  const rows = records.map(record => {
    const k = record.KONTAKT;
    const person = names(record).filter(Boolean).join(' ');
    return `<tr>
      <td class="empfaenger">${lines(k.FIRMA, k['FIRMA-ZUSATZ'], person)}</td>
      <td class="anschrift">${lines([k.STRASSE,k.HAUSNUMMER].filter(Boolean).join(' '), [k.POSTLEITZAHL,k.ORT].filter(Boolean).join(' '))}</td>
      <td class="kontakt">${lines(k.TELEFON, k.MOBILE, k.EMAIL)}</td>
      <td class="kategorie">${escape(labels.get(record.PAYLOAD.KATEGORIE) ?? '')}</td>
    </tr>`;
  });
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>Adressliste</title>
<style>${listCss}\n${css.replaceAll('<', '\\3c ')}</style></head>
<body><main class="adressliste"><h1>Adressliste <small> · ${records.length} ${records.length === 1 ? 'Adresse' : 'Adressen'}</small></h1>
<table><thead><tr><th class="empfaenger">Empfänger</th><th class="anschrift">Anschrift</th><th class="kontakt">Kontakt</th><th class="kategorie">Kategorie</th></tr></thead>
<tbody>${rows.join('\n')}</tbody></table></main></body></html>`;
}

function csvCell(value: string) {
  // Avoid spreadsheet formulas from imported addresses or user-defined headings.
  const protectedText = /^[\s\u0000-\u001f]*[=+@-]/u.test(value) ? "'" + value : value;
  return '"' + protectedText.replaceAll('"', '""') + '"';
}

export function buildCsv(records: AddressRecord[], config?: PayloadConfig) {
  const labels = categoryLabels(records, config);
  const switches = activeSwitches(config);
  const header = ['Anrede', 'Titel', 'Vorname', 'Nachname', 'Firma', 'Firmenzusatz', 'Straße', 'Hausnummer',
    'PLZ', 'Ort', 'Telefon', 'Mobil', 'E-Mail', 'Kategorie', ...switches.map(f => 'Schalter_' + f.label)];
  const rows = records.map(record => {
    const k = record.KONTAKT;
    return [...names(record), k.FIRMA, k['FIRMA-ZUSATZ'], k.STRASSE, k.HAUSNUMMER, k.POSTLEITZAHL,
      k.ORT, k.TELEFON, k.MOBILE, k.EMAIL, labels.get(record.PAYLOAD.KATEGORIE) ?? '',
      ...switches.map(f => record.PAYLOAD[f.value] === true ? 'Ja' : 'Nein')];
  });
  return '\uFEFF' + [header, ...rows].map(row => row.map(csvCell).join(';')).join('\r\n') + '\r\n';
}
