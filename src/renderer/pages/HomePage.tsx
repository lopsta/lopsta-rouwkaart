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
    <Box component="details" sx={{ '& summary': { cursor: 'pointer', fontWeight: 600, py: 0.5 } }}>
      <summary>{title}</summary>
      <Stack spacing={1} sx={{ pt: 1, pb: 1, maxWidth: '80ch', overflowWrap: 'anywhere' }}>
        {children}
      </Stack>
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
        <Typography color="text.secondary">
          Adressen für Trauerkarten erfassen, den Versand vorbereiten und Etiketten oder Listen drucken.
          Öffnen Sie ein Thema, um die Anleitung zu lesen.
        </Typography>
      </Box>

      <Section title="In vier Schritten zum ersten Ausdruck">
        <Box component="ol" sx={{ my: 0, pl: 3, '& li + li': { mt: 1 } }}>
          <li>Wählen Sie beim Start einen beschreibbaren Ordner für Ihre Adressen. Verwenden Sie für den ersten Versuch Testdaten.</li>
          <li>Klicken Sie auf das Plus in der roten Leiste. Tragen Sie mindestens den Nachnamen ein und wählen Sie <b>Speichern</b>.</li>
          <li>Öffnen Sie das <b>Dashboard</b>. Prüfen Sie die Anschriften und wählen Sie unter <b>Etiketten vorbereiten</b> die Empfängergruppe.</li>
          <li>Wählen Sie <b>Zur Etikettenvorschau</b>, kontrollieren Sie Vorlage und Auswahl und drucken Sie zunächst auf Normalpapier.</li>
        </Box>
      </Section>

      <Section title="Adressen verwalten">
        <HelpTopic title="Navigation und Adressordner">
          <Typography>
            Zeigen Sie mit der Maus auf ein Symbol in der roten Leiste, um seinen Namen zu sehen.
            Von oben erreichen Sie Home, Dashboard, Bearbeiten, Drucken, Ordner öffnen, Datei öffnen und Neue Adresse.
            Unten finden Sie Einstellungen und den Schalter zum Schließen der App.
          </Typography>
          <Typography>
            Unter <b>Einstellungen → Adressordner → Ordner festlegen</b> bestimmen Sie, welcher Ordner beim Start geladen wird.
            Über das Ordnersymbol öffnen Sie einen anderen Bestand für die laufende Sitzung. Der vollständige Pfad
            erscheint, wenn Sie im Dashboard auf den Bestandsnamen zeigen.
          </Typography>
          <Typography>
            Pro Adresse liegt eine JSON-Datei im Ordner. Unterordner werden ausgelassen.
            Im Ordnermodus landen neue Adressen im geöffneten Ordner. Öffnen Sie über das Dateisymbol eine einzelne
            JSON-Datei, werden Änderungen an ihr im Herkunftsordner gespeichert. Eine neue Adresse wird in diesem Fall
            im Standardordner angelegt. Laden Sie nach externen Änderungen den Bestand über den kreisförmigen Pfeil neu.
          </Typography>
        </HelpTopic>
        <HelpTopic title="Suchen, bearbeiten, kopieren und löschen">
          <Typography>
            Wählen Sie unter <b>Bearbeiten</b> links eine Adresse. Das Suchfeld durchsucht Dateiname, Nachname, Vorname,
            Firma, Ort, E-Mail und Telefon unabhängig von Groß- und Kleinschreibung. Leeren Sie die Suche und schließen
            Sie gegebenenfalls den Filter über der Liste mit dem Kreuz, um den ganzen Bestand zu sehen.
          </Typography>
          <Typography>
            Bearbeiten Sie rechts die Felder und speichern Sie über das Diskettensymbol oder die Schaltfläche unten.
            Mit dem Plus legen Sie einen neuen Eintrag an. Beim Speichern kann sich der Dateiname aus den Namensfeldern
            neu ergeben. Bei gleichem Namen fügt die App eine Nummer an.
          </Typography>
          <Typography>
            Beide Kopiersymbole übertragen die gerade angezeigte Anschrift als Text in die Zwischenablage, auch vor
            dem Speichern. Fügen Sie den Text mit Strg+V ein. Es entsteht keine weitere Adressdatei.
          </Typography>
          <Typography>
            <b>Löschen entfernt die ausgewählte Datei endgültig.</b> Prüfen Sie den Pfad im Bestätigungsdialog.
            Mit „Abbrechen“ kehren Sie zum Formular zurück. Speichern Sie vor dem Wechseln, Neuladen oder Schließen.
            Bei einer Rückfrage können Sie abbrechen und speichern. Beim Schließen über das Fensterkreuz kann die Rückfrage entfallen.
          </Typography>
        </HelpTopic>
        <HelpTopic title="Pflichtfeld, Anreden und gemeinsame Anschriften">
          <Typography>
            Nur <b>Nachname</b> ist zum Speichern erforderlich, auch für Firmen. Einträge aus Leerzeichen reichen nicht.
            Fehlende Angaben können Sie später ergänzen. Das Feld „Anrede“ bietet Herr, Frau, Familie, Eheleute, Firma
            und ohne. „Noch offen“ lässt die Auswahl leer und erzeugt einen Hinweis.
          </Typography>
          <Typography>
            Für eine frei formulierte Anschrift wählen Sie <b>ohne</b>. Tragen Sie zum Beispiel „Herrn Hans Müller und
            Frau Dr. Henriette Mayer“ vollständig unter Nachname ein. Lassen Sie Titel und Vorname leer.
            Ein vorhandener Vorname bleibt erhalten, bis Sie ihn löschen. Ein leeres Vornamensfeld wird bei „ohne“
            ausgeblendet und löst keinen Hinweis aus. Das Wort „ohne“ erscheint in keiner Anschrift.
          </Typography>
          <Typography>
            Auf Etiketten steht vor Titel, Vorname und Nachname nur die Anrede „Eheleute“. Bei Firma oder Firma-Zusatz
            stehen die Firmenzeilen oben und die Kontaktperson darunter mit „z. Hd.“. Für eine Organisation ohne
            Kontaktperson können Sie „ohne“ wählen und den Organisationsnamen allein unter Nachname eintragen.
            Liste und Zwischenablage übernehmen die gewählte Anrede außer „ohne“.
          </Typography>
        </HelpTopic>
        <HelpTopic title="Adresshinweise und Notizen">
          <Typography>
            Das Formular prüft Anrede, Vorname, Straße, Hausnummer, Postleitzahl und Ort. Die Hausnummer soll mit
            einer Ziffer beginnen, die Postleitzahl aus fünf Ziffern bestehen. Abweichende Anschriften können Sie
            trotzdem speichern. Ein Hinweis bestätigt weder einen Fehler noch die Zustellbarkeit.
          </Typography>
          <Typography>
            Unter <b>Einstellungen → Hinweispanel im Adressformular</b> wählen Sie „Immer anzeigen“,
            „Nur bei Hinweisen“ oder „Nie anzeigen“. Standard ist „Nur bei Hinweisen“.
            Das Ausblenden ändert weder die Prüfung im Dashboard noch die Pflicht zum Nachnamen.
            Notizen werden in der Adressdatei gespeichert und bleiben aus Anschrift, Druck und Export heraus.
          </Typography>
        </HelpTopic>
        <HelpTopic title="Kategorien und Schalter einrichten">
          <Typography>
            Jede Adresse hat eine Kategorie und kann mehrere Markierungen tragen. Die Vorgaben sind Nicht zugeordnet,
            Familie, Freund:in, Bekannte:r, Beruflicher Kontakt und Sonstige:r. Bei neuen Adressen ist „Info“ aktiv,
            sofern eingeblendet. „Beerdigung“, „Trauerfeier“ und eigene Schalter sind zunächst aus.
          </Typography>
          <Typography>
            Öffnen Sie <b>Einstellungen → Kategorien und Schalter → Auswahl bearbeiten</b>. Benennen Sie Einträge um,
            fügen Sie welche hinzu oder blenden Sie sie aus. Vergeben Sie innerhalb jeder Gruppe eindeutige Namen
            und klicken Sie auf „Speichern“. Die Auswahl gilt für alle Ordner auf diesem Rechner im selben Benutzerprofil.
          </Typography>
          <Typography>
            Die erste Kategorie bleibt als Vorgabe aktiv. Ausgeblendete Kategorien bleiben an zugeordneten Adressen
            als inaktiv erkennbar. Ausgeblendete Schalter behalten ihre gespeicherten Werte, stehen aber nicht als
            Filter zur Verfügung. Mit „Einblenden“ machen Sie sie wieder zugänglich.
          </Typography>
        </HelpTopic>
      </Section>

      <Section title="Dashboard und Versand">
        <HelpTopic title="Prüfliste abarbeiten und Dubletten vergleichen">
          <Typography>
            „Adressen“ zählt die geladenen Datensätze. „Vollständig“ bedeutet, dass die Formularprüfung keine Hinweise
            ergibt. „Zu prüfen“ zählt jede betroffene Adresse einmal, auch wenn sie in mehreren Prüfzeilen erscheint.
            Fehlerhafte Dateien werden gesondert angezeigt. Klicken Sie dort auf den Eintrag, um Dateiname und Grund zu sehen.
          </Typography>
          <Typography>
            Klicken Sie auf eine Kennzahl, eine Prüfzeile oder einen Kategorienbalken mit Treffern. Die passende
            Auswahl öffnet sich unter „Bearbeiten“. Nach dem Speichern verschwinden korrigierte Adressen aus dem
            jeweiligen Prüffilter. Das Kreuz über der Liste hebt den Filter auf.
          </Typography>
          <Typography>
            „Mögliche Dubletten“ zählt Dateien mit gleichem Nachnamen, Vornamen, Firma, Straße, Hausnummer,
            Postleitzahl und Ort. Vergleichen Sie die vollständigen Einträge vor dem Löschen. Die App führt sie
            nicht automatisch zusammen. „Zuletzt bearbeitet“ öffnet eine der fünf zuletzt geänderten Dateien direkt.
          </Typography>
        </HelpTopic>
        <HelpTopic title="Empfänger auswählen und Bogenanzahl verstehen">
          <Typography>
            „Alle“ hebt die Schalterauswahl im Dashboard auf. Setzen Sie mehrere Schalter, muss jede ausgewählte
            Adresse alle erfüllen. Bei „Info“ und „Trauerfeier“ werden also nur Einträge mit beiden Markierungen
            berücksichtigt. „Zur Etikettenvorschau“ überträgt die Auswahl auf die Seite „Drucken“.
          </Typography>
          <Typography>
            Die Bogenanzahl ist eine Schätzung für die voreingestellte Etikettenvorlage. Bei unlesbarer CSS-Datei
            rechnet das Dashboard mit dem Standardformat. Auf „Drucken“ können Sie zusätzlich nach einer Kategorie
            filtern oder eine andere Vorlage wählen. Die Suche und Prüffilter aus „Bearbeiten“ gelten hier nicht.
            <b> Unvollständige Adressen bleiben in der Ausgabe enthalten.</b>
          </Typography>
        </HelpTopic>
        <HelpTopic title="Etiketten, Adresslisten und eigene Druckvorlagen">
          <Typography>
            Wählen Sie unter <b>Drucken → Druckvorlage</b> Etiketten mit 50 × 30 mm oder 90 × 34 mm oder die
            A4-Adressliste. Die Liste zeigt Empfänger, Anschrift, Kontakt und Kategorie. Kontrollieren Sie vor dem
            Druck die Trefferzahl, lange Namen, Zeilenumbrüche und die Platzierung. Vergleichen Sie den Testdruck
            bei tatsächlicher Größe mit Ihrem Etikettenbogen.
          </Typography>
          <Typography>
            Unter <b>Einstellungen → Etiketten-CSS</b> legt „CSS laden“ eine Vorgabe fest. „CSS-Template erzeugen“
            speichert eine bearbeitbare Vorlage und aktiviert sie als Vorgabe. Für weitere Layouts wählen Sie auf
            der Druckseite „CSS hinzufügen“, öffnen die Datei, vergeben einen Namen und wählen Etiketten oder
            Adressliste. Listen-CSS ergänzt die Tabellengestaltung. Etiketten benötigen ein vollständiges Layout.
          </Typography>
          <Typography>
            Die App merkt sich die Dateipfade. „Vorlage entfernen“ entfernt nur die Verknüpfung.
            Bei einer unlesbaren Vorlage wählen Sie eine andere oder verknüpfen die Datei an ihrem Speicherort.
            Verwenden Sie nur vertrauenswürdige Vorlagen. Externe Schriftarten können Internetzugriff erfordern.
          </Typography>
        </HelpTopic>
        <HelpTopic title="HTML speichern, CSV in Excel öffnen und Serienbriefe erstellen">
          <Typography>
            „HTML speichern“ sichert die gefilterte Druckansicht. Öffnen Sie die Datei im Browser und aktivieren
            Sie für Etiketten JavaScript. Auch durch Listen-CSS ausgeblendete Kontaktdaten können im HTML enthalten sein.
          </Typography>
          <Typography>
            „CSV speichern“ exportiert die gefilterten Daten unabhängig von der Druckvorlage. Enthalten sind
            Namensfelder, Firma, Anschrift, Telefonnummern, E-Mail, Kategorie und sichtbare Schalter als Ja oder Nein.
            Für eine leere Auswahl sind die Ausgabeschaltflächen gesperrt.
          </Typography>
          <Typography>
            Wählen Sie in Excel <b>Daten → Aus Text/CSV</b>, UTF-8 und Semikolon. Stellen Sie vor dem Laden
            Postleitzahl, Hausnummer und Telefonnummern auf Text, damit führende Nullen erhalten bleiben.
            Prüfen Sie internationale Rufnummern auf ein vorangestelltes Schutzapostroph. Speichern Sie die
            Arbeitsmappe und wählen Sie sie in Word unter „Sendungen → Empfänger auswählen → Vorhandene Liste verwenden“.
          </Typography>
        </HelpTopic>
      </Section>

      <Section title="Datensicherung und Fehlerhilfe">
        <HelpTopic title="Sichern und auf einen anderen Rechner übertragen">
          <Typography>
            Schließen Sie die App. Kopieren Sie alle verwendeten Adressordner, einzeln bearbeitete Dateien, eigene
            CSS-Dateien und die Datei <code>lopsta-rouwkaart-settings.json</code> aus dem Benutzerprofil.
            Unter Windows finden Sie diese normalerweise in <code>%APPDATA%\lopsta-rouwkaart</code>.
            Die Einstellungen enthalten auch die Namen Ihrer Kategorien und Schalter.
          </Typography>
          <Typography>
            Stellen Sie die Dateien bei geschlossener App wieder her. Sichern Sie vorhandene Zieldateien vor dem
            Überschreiben. Wählen Sie bei geänderten Pfaden Ordner und CSS-Dateien erneut aus. Prüfen Sie im
            Dashboard den Bestand und einige Zuordnungen. Bewahren Sie Adressen, Sicherungen und Exporte
            vor unbefugtem Zugriff geschützt auf.
          </Typography>
        </HelpTopic>
        <HelpTopic title="Ordner fehlt, Adresse fehlt oder Speichern scheitert">
          <Typography>
            Prüfen Sie den aktiven Pfad, Suchtext und Filter. Stellen Sie bei einem externen Laufwerk die Verbindung
            her und laden Sie den Bestand neu. Prüfen Sie bei Schreibfehlern die Zugriffsrechte und den freien Platz.
            Erscheint nach einer Umbenennung eine Warnung, prüfen Sie beide Dateien, bevor Sie eine davon löschen.
          </Typography>
          <Typography>
            Fehlerhafte JSON-Dateien können Sie nach einer Sicherung außerhalb der App korrigieren.
            Prüfen Sie insbesondere Nachname, Kategorie und Schalterwerte. Laden Sie den Ordner danach neu.
            Die README enthält ein vollständiges Dateibeispiel. Wenn die Electron-Schnittstelle fehlt, starten
            Sie die Desktop-App. Eine Browseransicht allein bietet keinen Zugriff auf die Adressdateien.
          </Typography>
        </HelpTopic>
      </Section>

      <Section title="Lizenzhinweis und Nutzung auf eigenes Risiko">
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
