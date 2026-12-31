import { AddressRecord, addressToLabelLines } from '../../shared/address';
import { getLopstaApi } from './lopstaApi';

export const defaultCss = `@import url('https://fonts.googleapis.com/css2?family=The+Girl+Next+Door&display=swap');

:root {
  --page-width: 210mm;
  --page-height: 297mm;
  --page-padding-top: 10mm;
  --page-padding-right: 10mm;
  --page-padding-bottom: 10mm;
  --page-padding-left: 10mm;
  --label-width: 50mm;
  --label-height: 30mm;
  --column-gap: 0mm;
  --row-gap: 0mm;
  --label-padding-top: 3mm;
  --label-padding-right: 5mm;
  --label-padding-bottom: 5mm;
  --label-padding-left: 5mm;
  --label-font-family: "The Girl Next Door", cursive;
  --label-font-size: 11pt;
  --label-color: #000000;
}

* { box-sizing: border-box; margin: 0; padding: 0; }
body { margin: 0; padding: 0; }
.blatt {
  width: var(--page-width);
  height: var(--page-height);
  padding: var(--page-padding-top) var(--page-padding-right) var(--page-padding-bottom) var(--page-padding-left);
}
.zeile {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: var(--column-gap);
  height: var(--label-height);
  margin-bottom: var(--row-gap);
}
.etikett {
  width: var(--label-width);
  height: var(--label-height);
  padding: var(--label-padding-top) var(--label-padding-right) var(--label-padding-bottom) var(--label-padding-left);
  overflow: hidden;
}
.feld {
  width: 100%;
  font-family: var(--label-font-family);
  font-size: var(--label-font-size);
  color: var(--label-color);
  line-height: 1.1;
  white-space: nowrap;
  overflow: hidden;
}
@media screen {
  body { background: #eeeeee; padding: 8px; }
  .blatt { background: #ffffff; border: 1px dotted #777777; margin: 0 0 12px; }
  .zeile { border: 1px dotted #ba020e; }
  .etikett { border: 1px dotted #79a62f; }
}
@media print {
  body { background: white; padding: 0; }
  .blatt { border: none; margin: 0; page-break-after: always; }
  .blatt:last-child { page-break-after: auto; }
  .zeile, .etikett { border: none; }
}`;

// The exported document must also work offline, outside Electron.
const layoutScript = `
  function px(value) {
    const n = Number.parseFloat(value || '0');
    return Number.isFinite(n) ? n : 0;
  }

  function buildProbe() {
    const page = document.createElement('section');
    page.className = 'blatt';
    page.style.position = 'absolute';
    page.style.visibility = 'hidden';
    page.style.left = '-10000px';
    const row = document.createElement('div');
    row.className = 'zeile';
    const label = document.createElement('div');
    label.className = 'etikett';
    row.appendChild(label);
    page.appendChild(row);
    document.body.appendChild(page);
    const pageStyle = getComputedStyle(page);
    const rowStyle = getComputedStyle(row);
    const labelRect = label.getBoundingClientRect();
    const rowRect = row.getBoundingClientRect();
    const pageRect = page.getBoundingClientRect();
    const usableWidth = pageRect.width - px(pageStyle.paddingLeft) - px(pageStyle.paddingRight);
    const usableHeight = pageRect.height - px(pageStyle.paddingTop) - px(pageStyle.paddingBottom);
    const columnGap = px(rowStyle.columnGap || rowStyle.gap);
    const rowGap = px(rowStyle.marginBottom);
    page.remove();
    if (labelRect.width + columnGap <= 0 || rowRect.height + rowGap <= 0 || usableWidth <= 0 || usableHeight <= 0) {
      return { labelsPerRow: 1, rowsPerPage: 1 };
    }
    return {
      labelsPerRow: Math.max(1, Math.floor((usableWidth + columnGap) / (labelRect.width + columnGap))),
      rowsPerPage: Math.max(1, Math.floor((usableHeight + rowGap) / (rowRect.height + rowGap)))
    };
  }

`;

export function layoutProbeHtml(css: string) {
  return `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'">
    <style>${css.replace(/@import[^;]*;/gi, '').replace(/</g, '\\3c ')}</style><body><script>
    ${layoutScript}
    const layout = buildProbe();
    parent.postMessage({ capacity: layout.labelsPerRow * layout.rowsPerPage }, '*');
    </script>`;
}

const escapeJson = (value: unknown) =>
  JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');

export function buildLabelsHtml(records: AddressRecord[], css = defaultCss): string {
  const labels = records.map((record) => ({
    id: record.ID,
    lines: addressToLabelLines(record),
    wrapRecipient: record.NAME.ANREDE === 'ohne' || record.NAME.ANREDE === 'Eheleute'
  }));

  return `<!doctype html>
<html lang="de">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>lopsta-rouwkaart Etiketten</title>
  <style>${css.replaceAll('<', '\\3c ')}</style>
</head>
<body>
  <main id="pages"></main>
  <script type="application/json" id="address-data">${escapeJson(labels)}</script>
  <script>
(() => {
  const dataElement = document.getElementById('address-data');
  const pagesRoot = document.getElementById('pages');
  const labels = JSON.parse(dataElement.textContent || '[]');

${layoutScript}
  function renderLabel(labelData) {
    const label = document.createElement('div');
    label.className = 'etikett';
    labelData.lines.forEach((line, index) => {
      const field = document.createElement('div');
      field.className = 'feld';
      if (labelData.wrapRecipient && index === 0) {
        field.style.whiteSpace = 'normal';
        field.style.overflowWrap = 'anywhere';
      }
      field.textContent = line;
      label.appendChild(field);
    });
    return label;
  }

  function render() {
    pagesRoot.innerHTML = '';
    const layout = buildProbe();
    let index = 0;
    while (index < labels.length) {
      const page = document.createElement('section');
      page.className = 'blatt';
      for (let rowIndex = 0; rowIndex < layout.rowsPerPage && index < labels.length; rowIndex += 1) {
        const row = document.createElement('div');
        row.className = 'zeile';
        for (let columnIndex = 0; columnIndex < layout.labelsPerRow && index < labels.length; columnIndex += 1) {
          row.appendChild(renderLabel(labels[index]));
          index += 1;
        }
        page.appendChild(row);
      }
      pagesRoot.appendChild(page);
    }
  }

  window.addEventListener('load', render);
})();
  </script>
</body>
</html>`;
}

export async function loadLabelCss(labelCssPath: string): Promise<string> {
  if (!labelCssPath) return defaultCss;
  try {
    const result = await getLopstaApi().readFileText(labelCssPath);
    return result.ok ? result.data : defaultCss;
  } catch {
    return defaultCss;
  }
}
