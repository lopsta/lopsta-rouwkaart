import { Box, Paper, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';
// Local artwork and the license are excluded from Git.
const licenses = import.meta.glob<string>('../../../assets/Lizenz__001.md', { eager: true, query: '?raw', import: 'default' });
const images = import.meta.glob<string>('../../../assets/moleskin__001.png', { eager: true, import: 'default' });
const licenseMarkdown = Object.values(licenses)[0] ?? 'Die lokale Lizenzdatei ist nicht vorhanden.';
const moleskinImage = Object.values(images)[0];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Typography variant="h6" sx={{ mb: 1 }}>
        {title}
      </Typography>
      <Stack spacing={1.4}>{children}</Stack>
    </Paper>
  );
}

function HelpTopic({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Box>
      <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5 }}>
        {title}
      </Typography>
      <Stack spacing={0.8}>{children}</Stack>
    </Box>
  );
}

type LicenseBlock =
  | { type: 'heading'; text: string; level: number }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: string[] };

function parseLicenseMarkdown(markdown: string): LicenseBlock[] {
  const blocks: LicenseBlock[] = [];
  let paragraph: string[] = [];
  let listItems: string[] = [];

  const flushParagraph = () => {
    if (paragraph.length > 0) {
      blocks.push({ type: 'paragraph', text: paragraph.join(' ') });
      paragraph = [];
    }
  };

  const flushList = () => {
    if (listItems.length > 0) {
      blocks.push({ type: 'list', items: listItems });
      listItems = [];
    }
  };

  markdown
    .replaceAll('{{productName}}', 'lopsta-rouwkaart')
    .split(/\r?\n/)
    .forEach((line) => {
      const trimmedLine = line.trim();

      if (!trimmedLine) {
        flushParagraph();
        flushList();
        return;
      }

      if (trimmedLine.startsWith('#')) {
        flushParagraph();
        flushList();
        const level = trimmedLine.match(/^#+/)?.[0].length ?? 1;
        blocks.push({ type: 'heading', level, text: trimmedLine.replace(/^#+\s*/, '') });
        return;
      }

      if (trimmedLine.startsWith('- ')) {
        flushParagraph();
        listItems.push(trimmedLine.slice(2));
        return;
      }

      flushList();
      paragraph.push(trimmedLine);
    });

  flushParagraph();
  flushList();

  return blocks;
}

const licenseBlocks = parseLicenseMarkdown(licenseMarkdown);

export function HomePage() {
  return (
    <Stack spacing={2} sx={{ height: '100%', overflow: 'auto' }}>
      {moleskinImage && <Box
        component="img"
        src={moleskinImage}
        alt="Notizbuch als Sinnbild für geordnete Adresssammlung"
        sx={{
          width: '100%',
          height: 'auto',
          display: 'block',
          objectFit: 'contain',
          borderRadius: 1,
          border: '1px solid',
          borderColor: 'divider'
        }}
      />}

      <Box>
        <Typography variant="h4">lopsta-rouwkaart</Typography>
        <Typography variant="body1" color="text.secondary">
          Eine lokale Desktop-Anwendung zur strukturierten Sammlung und Verwaltung von Adressen für Trauerkarten bei
          einem Todesfall.
        </Typography>
      </Box>

      <Section title="A. Anleitung für Benutzer:innen">
        <HelpTopic title="Wofür die Anwendung gedacht ist">
          <Typography>
            lopsta-rouwkaart unterstützt dabei, Adressen für Trauerkarten geordnet zu erfassen, zu prüfen, zu speichern
            und als druckbare Etiketten auszugeben. Die Anwendung richtet sich an die konkrete Arbeit mit einem
            Adressbestand rund um einen Todesfall.
          </Typography>
          <Typography>
            Die App arbeitet lokal auf diesem Computer. Adressen werden nicht an einen Server übertragen. Jede Adresse
            liegt als eigene JSON-Datei im gewählten Adressordner.
          </Typography>
        </HelpTopic>

        <HelpTopic title="Erster Start und Adressordner">
          <Typography>
            Beim ersten Start wird ein Standard-Adressordner festgelegt. In diesem Ordner legt die Anwendung neue
            Adressen ab und aus diesem Ordner lädt sie den Bestand.
          </Typography>
          <Typography>
            Über das Menü kann später ein anderer Ordner geöffnet werden. Alternativ lässt sich auch eine einzelne
            JSON-Datei öffnen, wenn nur ein bestimmter Datensatz geprüft oder bearbeitet werden soll.
          </Typography>
          <Typography>
            Der aktive Bestand ist die Grundlage für Bearbeitung, Suche, Dashboard und Etikettenausgabe. Deshalb sollte
            vor größeren Änderungen geprüft werden, ob der richtige Ordner oder die richtige Datei geöffnet ist.
          </Typography>
        </HelpTopic>

        <HelpTopic title="Adressen anlegen und auswählen">
          <Typography>
            Auf der Seite „Bearbeiten“ steht links die Adressliste. Ein Klick auf einen Eintrag lädt die Adresse in das
            Formular. Mit „Neue Adresse“ wird ein leerer Datensatz erstellt. Mit „Kopieren“ kann eine vorhandene Adresse
            als Ausgangspunkt für einen neuen Datensatz genutzt werden.
          </Typography>
          <Typography>
            Die Suche hilft, Einträge über Namen, Firma, Ort, E-Mail oder Telefonnummer schneller zu finden. Nach dem
            Speichern wird die Liste aktualisiert und wieder nach Dateiname einsortiert.
          </Typography>
        </HelpTopic>

        <HelpTopic title="Dashboard">
          <Typography>
            Klicken Sie auf eine Kennzahl, eine Prüfung oder eine Kategorie, um die passenden Adressen zu bearbeiten.
            Hinweise zählen pro Adresse nur einmal zur Summe „Zu prüfen“. Mögliche Dubletten werden separat angezeigt.
            Die Versandfilter lassen sich kombinieren. Die Vorschau übernimmt genau die gewählten Schalter.
          </Typography>
        </HelpTopic>

        <HelpTopic title="Nachname und Adresshinweise">
          <Typography>
            Zum Speichern genügt der Nachname. Weitere Angaben können Sie später ergänzen.
            Das Hinweispanel prüft Anrede, Vorname, Straße, Hausnummer, Postleitzahl und Ort.
            Für die Postleitzahl erwartet es fünf Ziffern. Abweichungen verhindern das Speichern nicht.
          </Typography>
          <Typography>
            Unter Einstellungen können Sie das Panel immer, nur bei Hinweisen oder nie anzeigen lassen.
          </Typography>
        </HelpTopic>

        <HelpTopic title="Gemeinsame Anschrift">
          <Typography>
            Wählen Sie „Eheleute“ für eine gemeinsame Anrede. Für frei formulierte Anschriften wählen Sie „ohne“
            und tragen beide Namen mit den gewünschten Anreden im Feld „Nachname“ ein. Lassen Sie Vorname und
            Titel leer. Prüfen Sie vor dem Druck, ob beide Namen und die Anschrift vollständig auf das Etikett passen.
          </Typography>
        </HelpTopic>

        <HelpTopic title="Personen- und Firmenadressen">
          <Typography>
            Für Personenadressen werden Titel, Vorname und Nachname zur Empfängerzeile zusammengesetzt. Das Feld
            „Titel“ ist optional und kann leer bleiben.
          </Typography>
          <Typography>
            Für Firmen oder Organisationen werden „Firma“ und optional „Firma-Zusatz“ genutzt. Wenn eine Firma
            eingetragen ist, kann der Vorname leer bleiben. Die Ausgabe erzeugt dann eine passende Firmenanschrift mit
            Ansprechpartnerzeile.
          </Typography>
          <Typography>
            Straße und Hausnummer bilden die Straßenzeile. Postleitzahl und Ort bilden die Ortszeile. Diese Angaben
            werden für Etiketten und kopierten Adresstext verwendet.
          </Typography>
        </HelpTopic>

        <HelpTopic title="Kategorie, Markierungen und Notiz">
          <Typography>
            Die Kategorie beschreibt die Beziehung zur angeschriebenen Person oder Stelle, zum Beispiel Familie,
            Freund:in, Bekannte:r, beruflicher Kontakt oder sonstiger Kontakt.
          </Typography>
          <Typography>
            Unter Einstellungen können Sie Kategorien und Schalter hinzufügen, umbenennen oder ausblenden.
            Die Vorgaben sind „Info“, „Beerdigung“ und „Trauerfeier“. Ausgeblendete Werte bleiben gespeichert.
          </Typography>
          <Typography>
            Die Notiz ist für interne Hinweise gedacht. Sie wird nicht auf Etiketten ausgegeben und auch nicht in den
            kopierten Adresstext übernommen.
          </Typography>
        </HelpTopic>

        <HelpTopic title="Speichern und Dateien sichern">
          <Typography>
            Beim Speichern erstellt die Anwendung automatisch einen Dateinamen aus Name oder Firma. Wenn bereits eine
            Datei mit gleichem Namen existiert, wird ein numerischer Zusatz verwendet.
          </Typography>
          <Typography>
            Einzelne JSON-Dateien sind bewusst gewählt: Sie können einzeln geprüft, verschoben, gesichert oder bei
            Problemen isoliert behandelt werden. Eine fehlerhafte Datei blockiert dadurch nicht automatisch den gesamten
            Adressbestand.
          </Typography>
          <Typography>
            Für eine Sicherung genügt es, den vollständigen Adressordner an einen sicheren Ort zu kopieren. Vor größeren
            Änderungen empfiehlt sich eine Kopie des Ordners.
          </Typography>
        </HelpTopic>

        <HelpTopic title="Drucken und exportieren">
          <Typography>
            Wählen Sie unter „Drucken“ eine Etikettenvorlage oder die A4-Adressliste. Kategorie und Schalter
            gelten für Vorschau, Druck, HTML und CSV. Mehrere gesetzte Schalter müssen gemeinsam zutreffen.
          </Typography>
          <Typography>
            Über „CSS hinzufügen“ können Sie eigene Vorlagen benennen und als Liste oder Etiketten einordnen.
            Die App merkt sich die Dateipfade. „Vorlage entfernen“ lässt die Datei auf dem Rechner bestehen.
            Die Vorgabe für das Dashboard ändern Sie unter Einstellungen.
          </Typography>
          <Typography>
            HTML enthält die gewählte Druckansicht. Die Liste zeigt auch Telefonnummern und E-Mail-Adressen.
            CSV enthält die einzelnen Adressfelder, Kontaktangaben, Kategorie und aktive Schalter ohne interne Notizen.
            Importieren Sie CSV in Excel über „Daten → Aus Text/CSV“ mit UTF-8 und Semikolon. Wählen Sie für PLZ,
            Hausnummer und Telefonnummern den Datentyp Text, damit führende Nullen erhalten bleiben.
          </Typography>
        </HelpTopic>
      </Section>

      <Section title="B. Lizenzhinweis und Nutzung auf eigenes Risiko">
        {licenseBlocks.map((block, index) => {
          if (block.type === 'heading') {
            return (
              <Typography
                key={`${block.type}-${index}`}
                variant={block.level === 1 ? 'subtitle1' : 'subtitle2'}
                sx={{ fontWeight: 700 }}
              >
                {block.text}
              </Typography>
            );
          }

          if (block.type === 'list') {
            return (
              <Box key={`${block.type}-${index}`} component="ul" sx={{ m: 0, pl: 3 }}>
                {block.items.map((item) => (
                  <Typography key={item} component="li">
                    {item}
                  </Typography>
                ))}
              </Box>
            );
          }

          return <Typography key={`${block.type}-${index}`}>{block.text}</Typography>;
        })}
      </Section>
    </Stack>
  );
}
