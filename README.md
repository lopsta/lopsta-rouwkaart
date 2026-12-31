# lopstaROUWKAART

`lopstaROUWKAART` ist eine lokale Desktop-Anwendung zur Verwaltung von Adressen für Trauerkarten und zur Ausgabe druckbarer Adressetiketten. Die Anwendung richtet sich an Situationen, in denen rund um einen Todesfall ein sauberer, nachvollziehbarer und lokal gespeicherter Adressbestand benötigt wird.

Technisch ist das Projekt eine Electron-App mit React, React Router, Redux Toolkit, MUI Material UI und Vite. Die App arbeitet ohne Serverkomponente. Adressen werden als einzelne JSON-Dateien auf dem lokalen Dateisystem gespeichert.

## Inhaltsverzeichnis

- [Projektziel](#projektziel)
- [Funktionsumfang](#funktionsumfang)
- [Bedienung für Benutzerinnen und Benutzer](#bedienung-für-benutzerinnen-und-benutzer)
- [Datenhaltung und Dateiformat](#datenhaltung-und-dateiformat)
- [Etiketten, Druck und HTML-Export](#etiketten-druck-und-html-export)
- [Technischer Aufbau](#technischer-aufbau)
- [Projektstruktur](#projektstruktur)
- [Installation und Entwicklung](#installation-und-entwicklung)
- [Build, Packaging und Auslieferung](#build-packaging-und-auslieferung)
- [Tests und Qualitätssicherung](#tests-und-qualitätssicherung)
- [Sicherheit und Datenschutz](#sicherheit-und-datenschutz)
- [Lizenzhinweis und Nutzung auf eigenes Risiko](#lizenzhinweis-und-nutzung-auf-eigenes-risiko)

## Projektziel

Das Projekt soll eine einfache, lokal nutzbare Adressverwaltung bereitstellen, die speziell auf die Vorbereitung von Trauerkarten und Adressetiketten zugeschnitten ist.

Die App soll insbesondere:

- Adressen strukturiert erfassen,
- jede Adresse als eigene JSON-Datei speichern,
- bestehende JSON-Adressbestände aus einem Ordner laden,
- einzelne JSON-Adressdateien öffnen,
- Adressen suchen, bearbeiten, kopieren, löschen und speichern,
- fehlerhafte JSON-Dateien melden, ohne den gesamten Bestand zu blockieren,
- Adressen nach Kategorien und Markierungen filtern,
- druckbare Etiketten als Vorschau, Druckauftrag und eigenständige HTML-Datei ausgeben,
- zentrale Einstellungen wie Standard-Adressordner und Etiketten-CSS dauerhaft speichern.

Die Anwendung ist bewusst lokal aufgebaut. Es gibt keine Datenbank, keinen Cloud-Sync und keine externe Backend-API. Der Adressordner selbst ist die zentrale Datenbasis und kann durch Kopieren des Ordners gesichert werden.

## Funktionsumfang

### Lokale Adressverwaltung

`lopstaROUWKAART` lädt Adressen aus einem aktiven Adressbestand. Dieser aktive Bestand kann sein:

- der dauerhaft konfigurierte Standard-Adressordner,
- ein manuell geöffneter anderer Ordner,
- eine einzelne manuell geöffnete JSON-Datei.

Bei einem Ordner werden alle Dateien mit der Endung `.json` eingelesen. Gültige Adressen erscheinen in der Adressliste. Fehlerhafte Dateien werden separat gemeldet.

### Adressformular

Das Formular bildet die fachliche Struktur einer Adresse ab:

- Name,
- Kontakt,
- Payload,
- Notiz.

Benutzerinnen und Benutzer können Personenadressen und Firmenadressen pflegen. Für Firmenadressen kann der Vorname leer bleiben, wenn eine Firma angegeben ist.

### Validierung

Zum Speichern genügt ein Nachname. Weitere Angaben können später ergänzt werden.
Im rechten Formularbereich weist ein Panel auf fehlende oder auffällige Werte bei Anrede, Vorname, Straße, Hausnummer, Postleitzahl und Ort hin. Für Postleitzahlen gilt die deutsche Form mit fünf Ziffern als Richtwert. Hinweise verhindern das Speichern nicht.

Unter **Einstellungen → Hinweispanel im Adressformular** lässt sich die Anzeige dauerhaft festlegen. Zur Auswahl stehen „Immer anzeigen“, „Nur bei Hinweisen“ (Standard) und „Nie anzeigen“.

Die Anrede ist eine feste Auswahl. Zulässig sind:

- Herr,
- Frau,
- Familie,
- Eheleute,
- Firma,
- ohne.

Mit „ohne“ kann die vollständige Empfängerangabe im Feld „Nachname“ stehen. Ein leerer Vorname löst dann keinen Hinweis aus. „ohne“ erscheint weder auf Etiketten noch in der Zwischenablage.

### Kategorien und Markierungen

Unter **Einstellungen → Kategorien und Schalter → Auswahl bearbeiten** lassen sich Namen ändern, Einträge hinzufügen und ausblenden. Mit **Speichern** gelten die Änderungen für alle Adressordner. Die erste Kategorie bleibt als Vorgabe aktiv. Alle Schalter lassen sich ausblenden.

Pro Adresse wird eine Kategorie gewählt. Die Standardwerte für `PAYLOAD.KATEGORIE` sind

| Wert | Bedeutung |
| ---: | --- |
| `0` | Nicht zugeordnet |
| `1` | Familie |
| `2` | Freund:in |
| `3` | Bekannte:r |
| `4` | Beruflicher Kontakt |
| `5` | Sonstige:r |

Standardmäßig gibt es drei boolesche Markierungen.

- `INFO`,
- `BEERDIGUNG`,
- `TRAUERFEIER`.

Neue Adressen starten mit aktivem Info-Schalter, sofern dieser eingeblendet ist. Neue eigene Schalter sind ausgeschaltet. Bei der Etikettenauswahl müssen alle ausgewählten Schalter zutreffen.

Die JSON-Prüfung akzeptiert nichtnegative ganzzahlige Kategorie-IDs und beliebig viele benannte Schalter mit `true` oder `false`. Neue Schalter erhalten einen stabilen Schlüssel mit Präfix `FLAG_`. Ein fehlender Schalter zählt als aus. Beim Umbenennen oder Ausblenden bleiben die gespeicherten Zuordnungen erhalten. Inaktive Kategorien bleiben bei bereits zugeordneten Adressen sichtbar. Die Bezeichnungen liegen in den lokalen Einstellungen. Bei einem Rechnerwechsel deshalb auch die Einstellungen sichern.

## Bedienung für Benutzerinnen und Benutzer

### Erster Start

Beim ersten Start lädt die App die gespeicherten Einstellungen. Wenn noch kein Standard-Adressordner hinterlegt ist, fordert die Anwendung zur Auswahl eines Ordners auf.

Dieser Ordner ist der zentrale Speicherort für neue Adressen. Er sollte an einem Ort liegen, der regelmäßig gesichert werden kann.

### Linkes Menü

Links befindet sich das schmale Lopsta-Menü. Es enthält Symbolbuttons für Navigation und Aktionen.

| Menüpunkt | Zweck |
| --- | --- |
| Home | Öffnet die Start- und Hilfeseite. |
| Dashboard | Zeigt statistische Kennzahlen zum aktiven Adressbestand. |
| Bearbeiten | Öffnet die Adressliste und das Bearbeitungsformular. |
| Drucken | Öffnet Filter, Vorlagen, Druck sowie HTML- und CSV-Export. |
| Ordner öffnen | Lädt einen anderen Ordner als aktiven Adressbestand. |
| Datei öffnen | Lädt eine einzelne JSON-Datei als aktiven Bestand. |
| Neue Adresse | Wechselt zur Bearbeitungsseite und legt einen neuen Entwurf an. |
| Einstellungen | Öffnet Standard-Adressordner und Etiketten-CSS. |
| App schließen | Beendet die Electron-Anwendung. |

Wenn ungespeicherte Änderungen vorhanden sind, fragt die App vor Seitenwechseln, Dateiwechseln, Ordnerwechseln und Schließen nach, ob die Änderungen verworfen werden sollen.

### Home

Die Home-Seite dient als Einstieg und Benutzerhilfe. Sie erklärt Zweck, lokale Speicherung, erste Einrichtung, Bearbeitung, Pflichtfelder, Etikettenausgabe, Datensicherung und Lizenzhinweise.

### Dashboard

Die Kennzahlen öffnen alle, vollständige oder zu prüfende Adressen. „Vollständig“ bedeutet, dass die Formularprüfung keine Hinweise liefert. Eine postalische Zustellbarkeit wird damit nicht bestätigt. Mehrere Hinweise derselben Adresse zählen in der Gesamtzahl nur einmal.

- Über die Prüfliste lassen sich fehlende oder auffällige Felder gezielt bearbeiten. Der Filter wird nach dem Speichern aktualisiert und lässt sich mit dem Kreuz über der Liste entfernen.
- Mögliche Dubletten haben übereinstimmende Namen, Firma, Straße, Hausnummer, PLZ und Ort. Die Zahl zählt betroffene Dateien. Die App löscht oder vereinigt keine Einträge automatisch.
- Fehlerhafte Dateien werden separat mit Dateinamen und Fehlergrund angezeigt.
- Die Etikettenvorschau übernimmt die ausgewählten Schalter gemeinsam. Auch unvollständige Adressen bleiben in der Auswahl. Die Bogenanzahl wird anhand des Etikettenlayouts geschätzt.
- Die Kategorien öffnen die passenden Adressen. „Zuletzt bearbeitet“ zeigt die fünf neuesten Dateien nach Änderungszeit, einschließlich externer Änderungen.
- Der vollständige Pfad steht im Tooltip des Bestandsnamens. Der Pfeil daneben lädt den Bestand neu.

### Bearbeiten

Die Bearbeitungsseite ist die zentrale Arbeitsfläche.

Links befinden sich:

- Refresh-Button zum erneuten Laden der Quelle,
- Button für eine neue Adresse,
- Kopierbutton für Adresstext,
- Liste aller geladenen Adressen,
- Suchfeld,
- Hinweis auf fehlerhafte Dateien.

Rechts befinden sich:

- Speichern,
- Löschen,
- Kopieren,
- Statusanzeige für Pflichtfelder und ungespeicherte Änderungen,
- Formularblöcke für Name, Kontakt, Payload und Notiz,
- großer Speichern-Button am Ende.

Die Suche berücksichtigt:

- Dateiname,
- Nachname,
- Vorname,
- Firma,
- Ort,
- E-Mail,
- Telefon.

### Adresse speichern

Beim Speichern erzeugt die App bei neuen Datensätzen automatisch eine Lopsta-UID, wenn noch keine `ID` vorhanden ist.

Der Dateiname wird aus den Namensfeldern abgeleitet:

- Nur Nachname: `nachname.json`
- Personenadresse: `nachname__vorname.json`
- Firmenadresse ohne Vorname: `nachname__firma.json`

Wenn der Dateiname bereits existiert, wird ein numerischer Zusatz verwendet, zum Beispiel:

```text
mueller__anna.json
mueller__anna__2.json
mueller__anna__3.json
```

Ändern sich Name oder Firma eines bestehenden Datensatzes, kann sich dadurch auch der Dateiname ändern. Die App schreibt dann die neue Datei und versucht, die alte Datei zu entfernen. Wenn das Entfernen nicht gelingt, bleibt die alte Datei erhalten und die App zeigt eine Warnung.

### Adresse löschen

Das Löschen entfernt die ausgewählte JSON-Datei endgültig. Vor dem Löschen fragt die App nach einer Bestätigung.

### Adresse kopieren

Die Kopierfunktion schreibt eine postalische Anschrift in die Zwischenablage. Payload-Felder und Notiz werden dabei nicht übernommen.

Beispiel für eine Firmenadresse:

```text
Lopsta GmbH
Abteilung Karten
Frau Dr. Anna Muster
Hauptstrasse 12
12345 Berlin
```

### Einstellungen

In den Einstellungen werden zentrale Pfade verwaltet:

- Standard-Adressordner,
- Etiketten-CSS-Datei.

Über die Einstellungen kann außerdem ein CSS-Template für Etiketten erzeugt werden. Dieses Template wird gespeichert und anschließend als aktive Etiketten-CSS-Datei hinterlegt.

## Datenhaltung und Dateiformat

### Grundprinzip

Jede Adresse ist eine eigene JSON-Datei. Dadurch bleibt der Bestand transparent, einfach sicherbar und bei einzelnen defekten Dateien robust.

Die App erwartet die Struktur aus `formate/json/adresse.template.json`.

### JSON-Struktur

```json
{
  "ID": "",
  "NAME": {
    "ANREDE": "",
    "NACHNAME": "",
    "VORNAME": "",
    "TITEL": ""
  },
  "KONTAKT": {
    "FIRMA": "",
    "FIRMA-ZUSATZ": "",
    "STRASSE": "",
    "HAUSNUMMER": "",
    "POSTLEITZAHL": "",
    "ORT": "",
    "TELEFON": "",
    "MOBILE": "",
    "EMAIL": ""
  },
  "PAYLOAD": {
    "KATEGORIE": 0,
    "INFO": true,
    "BEERDIGUNG": false,
    "TRAUERFEIER": false
  },
  "NOTIZ": ""
}
```

### Feldbedeutung

| Feld | Bedeutung |
| --- | --- |
| `ID` | Fachliche eindeutige Kennung im Lopsta-Format. |
| `NAME.ANREDE` | Auswahl für Herr, Frau, Familie, Eheleute, Firma oder ohne. |
| `NAME.NACHNAME` | Pflichtfeld und Bestandteil des Dateinamens. |
| `NAME.VORNAME` | Optionaler Vorname. |
| `NAME.TITEL` | Optionaler Titel für Anschrift und Etikett. |
| `KONTAKT.FIRMA` | Firma oder Organisation; macht den Datensatz zur Firmenadresse. |
| `KONTAKT.FIRMA-ZUSATZ` | Optionaler Zusatz für Firmenanschriften. |
| `KONTAKT.STRASSE` | Optionale Angabe für die Straßenzeile. |
| `KONTAKT.HAUSNUMMER` | Optionaler Teil der Straßenzeile. |
| `KONTAKT.POSTLEITZAHL` | Optionale Angabe für die Ortszeile. |
| `KONTAKT.ORT` | Optionale Angabe für die Ortszeile. |
| `KONTAKT.TELEFON` | Optionaler Such- und Kontaktwert. |
| `KONTAKT.MOBILE` | Optionaler Kontaktwert. |
| `KONTAKT.EMAIL` | Optionaler Such- und Kontaktwert. |
| `PAYLOAD.KATEGORIE` | Fachliche Gruppierung für Übersicht und Etikettenfilter. |
| `PAYLOAD.INFO` | Markierung für Informationsversand. |
| `PAYLOAD.BEERDIGUNG` | Markierung für Beerdigungsbezug. |
| `PAYLOAD.TRAUERFEIER` | Markierung für Trauerfeierbezug. |
| `NOTIZ` | Interne Notiz; wird nicht auf Etiketten ausgegeben. |

### UID-Format

Neue Adressen erhalten eine ID nach diesem Muster:

```text
Xxxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxxX
```

Die Zeichen innerhalb der Segmente stammen aus:

```text
lopsta0123456789
```

Die ID ist die fachliche Identität eines Datensatzes. Der Dateiname ist nur die technische Ablageform.

### Dateinamen-Normalisierung

Dateinamen werden automatisch normalisiert:

- Kleinschreibung,
- Umlaute als `ae`, `oe`, `ue`, `ss`,
- Leerzeichen als Unterstrich,
- Entfernung von Sonderzeichen,
- Zusammenfassung mehrfacher Unterstriche,
- Entfernung führender und abschließender Unterstriche.

## Etiketten, Druck und HTML-Export

### Etikettenseite

Die Seite `Drucken` erzeugt aus den geladenen gültigen Adressen eine HTML-basierte Druckausgabe.

Ohne Filter werden alle gültigen Adressen ausgegeben. Die Auswahl kann eingeschränkt werden nach:

- Kategorie,
- aktiven Schaltern (standardmäßig `INFO`, `BEERDIGUNG` und `TRAUERFEIER`).

Die Filter sind kombinierbar. Dadurch lassen sich zum Beispiel nur Familienadressen mit Markierung `TRAUERFEIER` ausgeben.

### Druckvorlagen

Auf der Seite **Drucken** stehen die bisherigen Etiketten (50 × 30 mm), größere Etiketten (90 × 34 mm) und eine A4-Adressliste zur Auswahl. Eine in den Einstellungen hinterlegte Etiketten-CSS bleibt die Vorgabe beim Öffnen und für die Bogenberechnung im Dashboard. Die Filter bleiben beim Wechsel der Druckvorlage erhalten.

**CSS hinzufügen** öffnet eine lokale Datei. Vergeben Sie einen Namen und wählen Sie den Typ. Die App speichert die Verknüpfungen in den Einstellungen. **Vorlage entfernen** löscht nur die Verknüpfung. Bei nicht lesbaren Vorlagen wählen Sie eine andere Vorlage oder verknüpfen die verschobene Datei neu.

- Etiketten verwenden eine vollständige CSS-Datei mit den Klassen `.blatt`, `.zeile`, `.etikett` und `.feld`. In den Einstellungen lässt sich eine Vorlage erzeugen.
- Für Listen ergänzt das eigene CSS die Grundgestaltung von `.adressliste` mit einer Tabelle. Die Spalten heißen `.empfaenger`, `.anschrift`, `.kontakt` und `.kategorie`. Zum Beispiel blendet `.kontakt { display: none; }` die Kontaktspalte im Ausdruck aus. Ausgeblendete Spalten bleiben im HTML-Quelltext enthalten.
- Verwenden Sie nur vertrauenswürdige CSS-Dateien. Externe Ressourcen wie Webfonts benötigen gegebenenfalls Internetzugang.

### CSV für Excel und Word

**CSV speichern** exportiert alle gefilterten Adressen unabhängig vom Layout als UTF-8 mit BOM, Semikolon und einer Kopfzeile. Enthalten sind Name und Anschrift in Einzelfeldern, Firma, Kontaktdaten, Kategoriename und aktive Schalter mit Ja/Nein. Interne Notizen und IDs bleiben lokal. Bei „ohne“ bleibt die Anredespalte leer. Potenzielle Tabellenformeln erhalten ein führendes Apostroph.

In Excel über **Daten → Aus Text/CSV** importieren und vor dem Laden PLZ, Hausnummer sowie Telefonnummern ausdrücklich als Text festlegen. So bleiben führende Nullen erhalten. Für einen Word-Serienbrief kann die importierte Excel-Arbeitsmappe als Empfängerliste verwendet werden.

### Vorschau

Die Vorschau wird in einem `iframe` über `srcDoc` gerendert. Vorschau, Druck und gespeicherte HTML-Datei verwenden denselben generierten HTML-Inhalt.

### Druck

Beim Drucken öffnet der Main-Prozess ein verstecktes Electron-Fenster, lädt den erzeugten HTML-Inhalt als Data-URL und startet den nativen Druckdialog.

### HTML-Export

Der HTML-Export schreibt eine eigenständige Datei. Der vorgeschlagene Dateiname enthält das Datum:

```text
lopsta-rouwkaart-etiketten-YYYY-MM-DD.html
```

Die exportierte Datei enthält:

- HTML-Gerüst,
- eingebettete CSS-Regeln,
- eingebettete Adressdaten als JSON,
- JavaScript zur Verteilung der Etiketten auf Zeilen und Seiten.

### Etiketten-CSS

Die Etikettengeometrie wird über CSS Custom Properties gesteuert:

| Variable | Zweck |
| --- | --- |
| `--page-width` | Seitenbreite, zum Beispiel DIN A4. |
| `--page-height` | Seitenhöhe. |
| `--page-padding-top` | Oberer Seitenrand. |
| `--page-padding-right` | Rechter Seitenrand. |
| `--page-padding-bottom` | Unterer Seitenrand. |
| `--page-padding-left` | Linker Seitenrand. |
| `--label-width` | Etikettenbreite. |
| `--label-height` | Etikettenhöhe. |
| `--column-gap` | Abstand zwischen Etiketten-Spalten. |
| `--row-gap` | Abstand zwischen Etiketten-Zeilen. |
| `--label-padding-top` | Innenabstand oben im Etikett. |
| `--label-padding-right` | Innenabstand rechts im Etikett. |
| `--label-padding-bottom` | Innenabstand unten im Etikett. |
| `--label-padding-left` | Innenabstand links im Etikett. |
| `--label-font-family` | Schriftfamilie. |
| `--label-font-size` | Schriftgröße. |
| `--label-color` | Schriftfarbe. |

Die Generatorlogik misst die gerenderten Größen im DOM und verteilt Etiketten entsprechend auf Zeilen und Seiten. Dadurch sind Vorschau und Export nicht auf eine fest verdrahtete Etikettenanzahl begrenzt.

## Technischer Aufbau

### Laufzeitarchitektur

Die Anwendung besteht aus drei Schichten:

1. Electron Main Process
2. Electron Preload Bridge
3. React Renderer

Der Renderer hat keinen direkten Zugriff auf Node.js oder das Dateisystem. Dateizugriffe und native Dialoge laufen über IPC-Kanäle im Main-Prozess.

### Electron Main Process

Datei: `electron/main.cjs`

Aufgaben:

- Erzeugen des Hauptfensters,
- Setzen von Fenstergröße, Icon und Anwendungstitel,
- Laden des Vite-Dev-Servers im Entwicklungsmodus,
- Laden von `dist/renderer/index.html` im Produktionsmodus,
- Speichern und Lesen der App-Einstellungen,
- Öffnen nativer Datei- und Ordnerdialoge,
- Laden, Speichern und Löschen von Adressdateien,
- Lesen von CSS-Textdateien,
- Speichern von Etiketten-HTML,
- Drucken von Etiketten-HTML,
- Erzeugen eines Etiketten-CSS-Templates,
- Beenden der Anwendung.

Das Browserfenster ist gehärtet konfiguriert:

- `contextIsolation: true`,
- `nodeIntegration: false`,
- `sandbox: true`,
- kein sichtbares Anwendungsmenü.

### Preload Bridge

Datei: `electron/preload.cjs`

Die Preload Bridge stellt im Renderer `window.lopsta` bereit. Sie validiert, ob IPC-Antworten dem erwarteten Ergebnisformat entsprechen.

Bereitgestellte Methoden:

- `getSettings`,
- `updateSettings`,
- `chooseAddressDirectory`,
- `chooseAddressFile`,
- `chooseLabelCss`,
- `loadAddressDirectory`,
- `loadAddressFile`,
- `saveAddress`,
- `deleteAddress`,
- `readFileText`,
- `saveHtmlFile`,
- `printHtml`,
- `generateLabelCss`,
- `closeApp`.

### IPC-Ergebnisformat

Datei: `electron/ipcResults.cjs`

IPC-Antworten werden einheitlich modelliert:

```ts
type IpcSuccess<T> = {
  ok: true;
  data: T;
  canceled: false;
};

type IpcFailure = {
  ok: false;
  canceled: boolean;
  error: {
    code: string;
    message: string;
    severity: 'info' | 'warning' | 'error' | 'critical';
    details?: string;
    path?: string;
  };
};
```

Benutzerabbrüche werden als nichtkritische Fehler mit `canceled: true` modelliert. Unerwartete Ausnahmen werden in strukturierte Fehlerobjekte umgewandelt, ohne Stacktraces an den Renderer zu geben.

### Dateispeicher

Datei: `electron/addressStore.cjs`

Der Dateispeicher ist für diese Aufgaben zuständig:

- UID-Erzeugung,
- Dateinamen-Normalisierung,
- Ableitung eindeutiger JSON-Dateinamen,
- Laden eines Ordners,
- Laden einer einzelnen Datei,
- Validierung der groben JSON-Adressstruktur,
- Speichern eines Datensatzes,
- Entfernen alter Dateien bei Dateinamenänderung,
- Löschen ausgewählter Dateien.

Ungültige JSON-Dateien werden als Fehlerobjekte zurückgegeben. Sie verhindern nicht, dass gültige Dateien desselben Ordners geladen werden.

### React Renderer

Der Renderer liegt unter `src/renderer`.

Wichtige Bestandteile:

| Datei | Aufgabe |
| --- | --- |
| `src/renderer/main.tsx` | Einstiegspunkt des React Renderers. |
| `src/renderer/App.tsx` | Router-Konfiguration und Initialdatenladung. |
| `src/renderer/components/AppShell.tsx` | Layout, Snackbar, Fehlerdialog, Seitenrahmen. |
| `src/renderer/components/LopstaMenu.tsx` | Linkes Symbolmenü mit Navigation und Aktionen. |
| `src/renderer/pages/HomePage.tsx` | Startseite, Hilfe, Lizenzhinweis. |
| `src/renderer/pages/DashboardPage.tsx` | Statistik und Datenfehler. |
| `src/renderer/pages/EditPage.tsx` | Adressliste und Formular. |
| `src/renderer/pages/LabelsPage.tsx` | Filter, Vorschau, Druck, HTML-Export. |
| `src/renderer/pages/SettingsPage.tsx` | Adressordner und Etiketten-CSS. |
| `src/renderer/services/lopstaApi.ts` | Zugriff auf die Preload Bridge. |
| `src/renderer/services/labelGenerator.ts` | Erzeugung der Etiketten-HTML-Datei. |
| `src/renderer/features/addressesSlice.ts` | Redux Toolkit Slice für Adressen, Einstellungen und Fehlerzustände. |

### Routing

Die App verwendet `createHashRouter` aus React Router. Die Routen sind:

| Route | Seite |
| --- | --- |
| `/` | Home |
| `/dashboard` | Dashboard |
| `/edit` | Bearbeiten |
| `/labels` | Etiketten |
| `/settings` | Einstellungen |

Unbekannte Routen leiten zurück auf `/`.

### Redux-Zustand

Der zentrale Slice `addressesSlice` verwaltet:

- Einstellungen,
- aktive Datenquelle,
- geladene Adressen,
- fehlerhafte Dateien,
- ausgewählten Datensatz,
- aktuellen Entwurf,
- ursprünglichen Entwurfszustand zur Dirty-Erkennung,
- Suche,
- Lade- und Speicherstatus,
- Benutzerhinweise,
- aktuellen strukturierten Fehler.

Asynchrone Operationen werden über `createAsyncThunk` umgesetzt. Dazu gehören:

- Initialdaten laden,
- Erstordner wählen,
- Ordner öffnen,
- Datei öffnen,
- Quelle aktualisieren,
- Entwurf speichern,
- ausgewählten Datensatz löschen,
- Einstellungen aktualisieren,
- Etiketten-CSS wählen,
- Etiketten-CSS erzeugen.

### Gemeinsames Datenmodell

Datei: `src/shared/address.ts`

Dieses Modul bündelt:

- TypeScript-Typen für Adressen,
- leeren Standarddatensatz,
- UID-Erzeugung im Renderer,
- Dateinamen-Normalisierung im Renderer,
- Pflichtfeldvalidierung,
- Kategorieoptionen,
- Formatierung für Etiketten,
- Formatierung für Zwischenablage.

Die Validierungslogik wird in der UI vor dem Speichern verwendet. Die Dateispeicherlogik im Main-Prozess prüft zusätzlich technische Speicherbedingungen.

### UI-Technologien

Die Oberfläche nutzt:

- React,
- MUI Material UI,
- Iconify-Icons,
- eigenes MUI Theme unter `src/renderer/styles/theme.ts`,
- globale CSS-Regeln unter `src/renderer/styles/global.css`.

Die primäre Markenfarbe ist:

```text
#ba020e
```

## Projektstruktur

```text
.
├── assets/
│   ├── Lizenz__001.md
│   ├── lopsta.ico
│   ├── moleskin__001.png
│   └── squirell__spalshscreen.gif
├── docs/
│   ├── concepts/
│   └── project-state/
├── electron/
│   ├── addressStore.cjs
│   ├── ipcResults.cjs
│   ├── main.cjs
│   └── preload.cjs
├── formate/
│   ├── html/
│   └── json/
├── src/
│   ├── renderer/
│   ├── shared/
│   └── tests/
├── forge.config.cjs
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

### Wichtige Verzeichnisse

| Pfad | Inhalt |
| --- | --- |
| `assets/` | Icons, Bilder, Splashscreen und Lizenzvorlage. |
| `docs/concepts/` | Fachkonzepte und Umsetzungsnotizen. |
| `electron/` | Electron Main Process, Preload Bridge und lokale Dateilogik. |
| `formate/json/` | JSON-Template für Adressdateien. |
| `formate/html/` | HTML-/CSS-Ausgangsformat für Etiketten. |
| `src/renderer/` | React-Oberfläche. |
| `src/shared/` | Gemeinsames Adressmodell und Formatierungslogik. |
| `src/tests/` | Vitest-Tests für Modell, Store, IPC und Electron Bridge. |
| `dist/renderer/` | Build-Ausgabe des Vite-Renderers. |
| `out/` | Electron-Forge-Package- und Installer-Ausgabe. |

## Installation und Entwicklung

### Voraussetzungen

Für Entwicklung und Build werden benötigt:

- Node.js,
- npm,
- Windows als primäre Zielplattform für Installer und App-Ausgabe.

Die App ist als Windows-Desktop-Anwendung konzipiert. Andere Plattformen sind im aktuellen Projektstand nicht das Distributionsziel.

### Abhängigkeiten installieren

```bash
npm install
```

### Entwicklungsmodus starten

```bash
npm run dev
```

Dieser Befehl startet:

1. den Vite-Dev-Server auf `127.0.0.1:5173`,
2. Electron mit `VITE_DEV_SERVER_URL=http://127.0.0.1:5173`.

Alternativ:

```bash
npm start
```

### Renderer-Build erstellen

```bash
npm run build
```

Der Renderer wird nach `dist/renderer` gebaut.

### Vite-Preview starten

```bash
npm run preview
```

Wichtig: Die reine Browser-Preview ist nicht die vollständige Desktop-App. Ohne Electron Preload Bridge ist `window.lopsta` nicht verfügbar. Für vollständige Dateidialoge, Speichern, Drucken und App-Schließen muss die App als Electron-Anwendung gestartet werden.

## Build, Packaging und Auslieferung

### Paket bauen

```bash
npm run package
```

Dieser Befehl baut zuerst den Renderer und erstellt anschließend ein Electron-Forge-Package.

### Installer erstellen

```bash
npm run make
```

Dieser Befehl baut zuerst den Renderer und erzeugt anschließend über Electron Forge einen Windows-Installer mit Squirrel.

Die Forge-Konfiguration liegt in `forge.config.cjs`.

Wichtige Einstellungen:

- App-Name: `lopsta-rouwkaart`,
- Executable: `lopsta-rouwkaart`,
- ASAR-Paketierung aktiviert,
- Icon: `assets/lopsta.ico`,
- Squirrel-Installer: `lopsta-rouwkaartSetup.exe`,
- Splashscreen: `assets/squirell__spalshscreen.gif`.

## Tests und Qualitätssicherung

### Tests ausführen

```bash
npm test
```

Das Projekt verwendet Vitest.

### Testbereiche

| Datei | Prüfumfang |
| --- | --- |
| `src/tests/address.test.ts` | Dateinamen-Normalisierung, Pflichtfeldvalidierung, Zwischenablageformat. |
| `src/tests/addressStore.test.ts` | Ordnerladen, ungültige JSON-Dateien, Speichern, UID-Erzeugung, Löschen. |
| `src/tests/addressesSlice.test.ts` | Redux-Fehlerpfade, Initialladen, Abbruchbehandlung, Bridge-Ausfälle, Speichern und Löschen. |
| `src/tests/ipcResults.test.ts` | Einheitliches IPC-Ergebnisformat, Fehlernormalisierung, Abbruchmodell. |
| `src/tests/electronBridgeSmoke.test.ts` | Smoke-Test der echten sandboxed Electron Preload Bridge. |

### Manuelle Prüfungen

Für Änderungen an der App sollten zusätzlich manuell geprüft werden:

- erster Start ohne gespeicherten Adressordner,
- Laden eines leeren Ordners,
- Laden eines Ordners mit gültigen und defekten JSON-Dateien,
- Anlegen und Speichern einer Personenadresse,
- Anlegen und Speichern einer Firmenadresse ohne Vorname,
- Dateinamenänderung nach Änderung von Name oder Firma,
- Suchfunktion,
- Löschbestätigung,
- Etikettenfilter,
- HTML-Export,
- Druckdialog,
- CSS-Template-Erzeugung,
- Verhalten bei fehlender oder ungültiger Etiketten-CSS-Datei.

## Sicherheit und Datenschutz

### Lokaler Betrieb

Die App speichert Adressdaten lokal. Es gibt keine eingebaute Übertragung an einen Server.

Die wichtigsten lokalen Speicherorte sind:

- der vom Benutzer gewählte Adressordner,
- die Electron-UserData-Einstellungen mit `lopsta-rouwkaart-settings.json`,
- exportierte HTML-Dateien,
- erzeugte Etiketten-CSS-Dateien.

### Electron-Härtung

Das Hauptfenster verwendet:

- isolierten Kontext,
- deaktivierte Node-Integration im Renderer,
- Sandbox-Modus,
- explizite Preload Bridge,
- strukturierte IPC-Antworten.

Der Renderer ruft Dateisystem- und Dialogfunktionen nicht direkt auf, sondern ausschließlich über die in `window.lopsta` freigegebenen Methoden.

### Umgang mit Adressdaten

Adressdaten können sensible personenbezogene Informationen enthalten. Benutzerinnen und Benutzer sollten:

- den Adressordner bewusst wählen,
- den Ordner regelmäßig sichern,
- Sicherungen vor unbefugtem Zugriff schützen,
- exportierte HTML-Dateien wie Adressdaten behandeln,
- vor Weitergabe von HTML-Exporten prüfen, welche Adressen enthalten sind,
- defekte oder alte JSON-Dateien nicht ungeprüft weiterverwenden.

## Lizenzhinweis und Nutzung auf eigenes Risiko

### Stand

Die zugrunde gelegten Lizenzhinweise haben den Stand 21. April 2026.

### Charakter der Software

`lopstaROUWKAART` wird als Testsoftware beziehungsweise experimentelle Version bereitgestellt. Die Software ist aus praktischer Arbeit heraus entstanden und nicht als professionell entwickeltes kommerzielles Softwareprodukt zu verstehen.

### Persönlicher Hintergrund

Die Software wird geteilt, weil sie in der praktischen Arbeit nützlich sein kann. Sie erhebt nicht den Anspruch, eine vollständig geprüfte, professionell gewartete Standardsoftware zu sein.

### Eigenverantwortung der Nutzerinnen und Nutzer

Wer `lopstaROUWKAART` nutzt, muss selbst prüfen, ob die Software für den konkreten fachlichen und technischen Einsatz geeignet ist.

Zur Eigenverantwortung gehört insbesondere:

- die Software vor produktiver Nutzung mit eigenen Testdaten zu prüfen,
- die erzeugten Adressdaten und Etiketten fachlich zu kontrollieren,
- Sicherungen des Adressordners anzulegen,
- Sicherheitsanforderungen des eigenen Einsatzumfelds zu bewerten,
- bei Bedarf eigene Anpassungen oder Erweiterungen vorzunehmen,
- vor Druck oder Versand zu prüfen, ob Auswahl, Adresse und Etikettenformat korrekt sind.

### Keine Gewährleistung

Für `lopstaROUWKAART` wird keine Gewährleistung übernommen. Die Nutzung erfolgt auf eigenes Risiko. Eine Haftung für Schäden, Folgeschäden, Datenverluste, fehlerhafte Ausgaben oder sonstige Nachteile aus Nutzung oder Nichtnutzung der Software wird ausgeschlossen, soweit dies rechtlich zulässig ist.

### Praktische Konsequenz

Vor ernsthafter Nutzung sollte immer ein Testlauf erfolgen:

1. Testordner mit Beispieladressen anlegen.
2. Personen- und Firmenadresse speichern.
3. Etikettenvorschau prüfen.
4. HTML-Export öffnen.
5. Ausdruck mit Testdaten kontrollieren.
6. Erst danach reale Adressdaten produktiv verwenden.

