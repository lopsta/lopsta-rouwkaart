# Fachkonzept: Robuste Fehlerpfade und testbare IPC-Ergebnisse

Version: 2026-06-15_v02  
Status: geplant, noch nicht zur Umsetzung freigegeben  
Betroffene App: lopsta-rouwkaart  

## 1. Ausgangslage

Die App verwaltet Adressdatensätze lokal als einzelne JSON-Dateien und nutzt Electron Main-Prozess, Preload-Bridge, React, React Router, Redux Toolkit, MUI und Vitest. Die QA-Prüfung hat ergeben, dass Audit, Tests, TypeScript, Build und Squirrel-Make aktuell erfolgreich laufen, aber robuste Fehlerpfade und breitere Tests für Datei-, IPC- und UI-nahe Fehlerfälle fehlen.

Kritische Grenzen der App sind:

- gespeicherter Standard-Adressordner
- Laden einzelner JSON-Dateien
- Laden ganzer Adressordner
- Speichern und Löschen von Adressdateien
- HTML-Export für Etiketten
- CSS-Erzeugung für Etiketten
- Drucken über verstecktes BrowserWindow
- Preload-Bridge zwischen Renderer und Electron Main

## 2. Ziel

Die App soll Fehler an diesen Grenzen deterministisch behandeln. Benutzer:innen sollen verständlich erfahren, was passiert ist und was als Nächstes zu tun ist. Technische Fehler sollen strukturiert, testbar und ohne rohe Stacktraces in der normalen UI verarbeitet werden.

## 3. Festgelegter Lösungsweg

Gewählt wurde der bevorzugte Weg aus der Brainstorming-Phase:

1. Einheitlicher IPC-Result-Vertrag.
2. Robuste Fehlerpfade für Datei-, Dialog-, Druck- und Exportfunktionen.
3. Unmittelbar notwendige Vitest-Tests.
4. Breitere UI- und E2E-Tests erst in späteren, separat geplanten Schritten.

## 4. Fachliche Anforderungen

### 4.1 Muss-Anforderungen

- Alle relevanten IPC-Antworten verwenden den Vertrag `{ ok, data?, error?, canceled? }`.
- Erfolgreiche fachliche Daten liegen unter `data`.
- Fehler liegen unter `error`.
- `error` enthält mindestens `code` und `message`.
- `error` kann `details`, `path` und `severity` enthalten.
- Benutzerabbrüche werden mit `canceled: true` modelliert.
- Ein ungültiger oder nicht lesbarer Standard-Adressordner darf die App nicht abstürzen lassen.
- Der Startdialog erscheint auch, wenn der gespeicherte Standard-Adressordner ungültig oder nicht lesbar ist.
- Ungültige JSON-Dateien verhindern nicht das Laden gültiger Dateien im selben Ordner.
- Speichern ohne gültigen Zielordner wird blockiert.
- Lösch-, Speicher-, Export-, CSS- und Druckfehler werden nicht verschluckt.
- Kritische Fehler werden getrennt von normalen Snackbar-Hinweisen behandelt.
- Der Redux-State erhält einen strukturierten Fehlerzustand `currentError`.
- Der IPC-Result-Vertrag wird technisch dokumentiert.

### 4.2 Nicht-Ziele

- Keine neue UI-Testbibliothek im ersten Umsetzungsschritt.
- Keine breite E2E-Testinfrastruktur im ersten Umsetzungsschritt.
- Keine Änderung des JSON-Adressdatenformats.
- Keine automatische Bereinigung bestehender Encoding- oder Mojibake-Artefakte.
- Keine Änderung der fachlichen Speicherung als einzelne JSON-Dateien.

## 5. Technischer Zielvertrag

Der geplante IPC-Vertrag lautet konzeptionell:

```ts
type IpcResult<T> =
  | { ok: true; data: T; canceled?: false }
  | { ok: false; canceled?: boolean; error: AppError };

type AppError = {
  code: string;
  message: string;
  details?: string;
  path?: string;
  severity?: 'info' | 'warning' | 'error' | 'critical';
};
```

Dieser Vertrag bleibt serialisierbar und ist für die Electron-Preload-Grenze geeignet. Die Preload-Bridge soll weiterhin nur konkrete Methoden freigeben und keinen direkten Zugriff auf `ipcRenderer` oder Node-APIs im Renderer ermöglichen.

## 6. Fehlerklassen

Geplant ist ein kleiner Fehlercode-Katalog. Der genaue Katalog wird in der Umsetzung finalisiert, mindestens jedoch:

- `ADDRESS_DIRECTORY_NOT_FOUND`
- `ADDRESS_DIRECTORY_READ_FAILED`
- `ADDRESS_FILE_INVALID`
- `ADDRESS_FILE_READ_FAILED`
- `ADDRESS_SAVE_TARGET_MISSING`
- `ADDRESS_SAVE_FAILED`
- `ADDRESS_DELETE_FAILED`
- `LABEL_HTML_SAVE_FAILED`
- `LABEL_PRINT_CANCELED`
- `LABEL_PRINT_FAILED`
- `LABEL_CSS_GENERATE_FAILED`
- `LABEL_CSS_READ_FAILED`
- `SETTINGS_READ_FAILED`
- `SETTINGS_WRITE_FAILED`

## 7. Geplante Architektur

### 7.1 Electron Main

Der Main-Prozess bleibt zuständig für Dateisystem, Dialoge und Druck. Die IPC-Handler in `electron/main.cjs` sollen keine rohen Exceptions an den Renderer weitergeben, sondern ausschließlich `IpcResult<T>` zurückliefern.

### 7.2 Testbare Hilfsmodule

Dateisystemnahe Logik darf aus `electron/main.cjs` ausgelagert werden, damit sie mit Vitest ohne echten Electron-Prozess getestet werden kann. Geeignete neue Module sind:

- `electron/ipcResults.cjs` für Result-Helfer und Fehlerobjekte
- `electron/addressStore.cjs` für Adressordner-, Datei-, Speicher- und Löschlogik

### 7.3 Preload

`electron/preload.cjs` bleibt eine konkrete, schmale API-Oberfläche. Es werden keine generischen IPC-Sender exportiert.

### 7.4 Renderer und Redux

`addressesSlice.ts` erhält einen strukturierten Fehlerzustand, z. B. `currentError`. Normale Hinweise bleiben in `message`. Kritische Fehler werden getrennt ausgewertet.

### 7.5 UI

`AppShell.tsx` bleibt zentrale Stelle für globale Rückmeldungen. Snackbar wird für kurze Hinweise genutzt. Kritische Fehler erhalten eine deutlichere Anzeige mit Hauptmeldung und optionaler Detailzeile für Fehlercode und Pfad, aber ohne Stacktrace.

`FirstRunDialog.tsx` soll auch bei ungültigem oder nicht lesbarem Standard-Adressordner angezeigt werden.

## 8. Kleinteiliger Umsetzungsplan

### Schritt 1: Fehlervertrag und Hilfsfunktionen

Betroffene Dateien:

- neues Modul `electron/ipcResults.cjs`
- `src/renderer/vite-env.d.ts`
- neue Tests unter `src/tests/`

Inhalt:

- `ok(data)`
- `fail(error)`
- `cancel()`
- einheitliche Fehlerform
- erste Fehlercodes

Gate:

- `npm test`
- `npx tsc --noEmit`

### Schritt 2: Dateisystemlogik auslagern

Betroffene Dateien:

- neues Modul `electron/addressStore.cjs`
- `electron/main.cjs`
- neue Tests unter `src/tests/`

Inhalt:

- Ordner lesen
- einzelne JSON-Datei lesen
- Datei speichern
- Datei löschen
- ungültige JSON-Dateien als Warnungen sammeln
- nicht lesbaren Ordner als kritischen Fehler behandeln

Gate:

- Tests für gültige und ungültige Ordner-/Dateifälle
- `npm test`
- `npx tsc --noEmit`

### Schritt 3: IPC-Handler migrieren

Betroffene Dateien:

- `electron/main.cjs`
- `electron/preload.cjs`
- `src/renderer/vite-env.d.ts`

Inhalt:

- alle relevanten IPC-Handler liefern `IpcResult<T>`
- Dialogabbrüche liefern `canceled: true`
- technische Fehler liefern `error`

Gate:

- keine alten uneinheitlichen Rückgabeformen an migrierten IPC-Grenzen
- `npm test`
- `npx tsc --noEmit`
- `npm run build`

### Schritt 4: Redux-State und Thunks anpassen

Betroffene Dateien:

- `src/renderer/features/addressesSlice.ts`

Inhalt:

- `currentError` ergänzen
- `clearCurrentError` ergänzen
- `ok`, `canceled`, `error` auswerten
- `rejected`-Fälle behandeln
- Speichern ohne Zielordner blockieren

Gate:

- Tests für Renderer-Reaktion auf Erfolg, Abbruch und Fehler
- keine hängenden Lade-/Speicherzustände

### Schritt 5: UI-Fehleranzeige

Betroffene Dateien:

- `src/renderer/components/AppShell.tsx`
- `src/renderer/components/FirstRunDialog.tsx`
- optional neue kleine Fehlerkomponente

Inhalt:

- Snackbar für Hinweise
- kritische Fehler sichtbar anzeigen
- Startdialog bei ungültigem Standardordner öffnen
- Fehlercode und Pfad optional anzeigen

Gate:

- manuelle Smoke-Prüfung
- `npm run build`

### Schritt 6: Label-, CSS- und Druckpfade härten

Betroffene Dateien:

- `electron/main.cjs`
- `src/renderer/pages/LabelsPage.tsx`
- `src/renderer/services/labelGenerator.ts`

Inhalt:

- HTML-Speichern: Erfolg, Abbruch, Fehler
- Drucken: Erfolg, Abbruch, Fehler
- CSS-Erzeugen: Erfolg, Abbruch, Fehler
- CSS-Lesen: Fallback und Hinweis sauber trennen

Gate:

- Tests für Abbruch und Fehler
- keine stillen Fehler

### Schritt 7: Technische Dokumentation

Betroffene Datei:

- `docs/technical/ipc-result-contract.md`

Inhalt:

- Vertrag
- Fehlercodes
- Beispiele für neue IPC-Handler
- Regeln für Renderer-Auswertung

Gate:

- Dokumentation passt zum implementierten Code

### Schritt 8: Gesamtprüfung

Automatisiert:

```powershell
npm audit
npm test
npx tsc --noEmit
npm run build
npm run make
```

Manuell:

- Start mit fehlendem Standardordner
- neuen Ordner wählen
- Adresse anlegen und speichern
- ungültige JSON-Datei im Ordner laden
- Speichern ohne Zielordner blockieren
- Etiketten-HTML speichern
- Druck abbrechen
- App schließen

## 9. Risiken

- Teilmigration kann Renderer-Aufrufer brechen, wenn Rückgabeformen uneinheitlich bleiben.
- Zu breite Änderung in einem Schritt kann Speicher- und Ladeflüsse destabilisieren.
- Tests für Electron-nahe Logik benötigen klare Trennung zwischen reiner Hilfslogik und IPC-Registrierung.
- Kritische Fehleranzeigen dürfen die normale Bedienung nicht unnötig blockieren.

## 10. Qualitätsgate für Umsetzungsfreigabe

Vor Codeumsetzung muss der Benutzer die Umsetzung ausdrücklich freigeben. Danach darf jeweils nur der nächste geplante Einzelschritt umgesetzt werden. Ein Schritt ist erst abgeschlossen, wenn:

- Anforderungen erfüllt sind,
- Fehlerpfade geprüft sind,
- Tests ergänzt oder aktualisiert wurden,
- Security-Aspekte der IPC-Grenze beachtet wurden,
- `npm test`, `npx tsc --noEmit` und relevante Build-Prüfungen erfolgreich sind,
- Dokumentation für den Schritt aktualisiert wurde.

## 11. Quellen und Herstellerbezug

- Electron Context Isolation: https://www.electronjs.org/docs/latest/tutorial/context-isolation
- Electron contextBridge: https://www.electronjs.org/docs/latest/api/context-bridge
- Redux Toolkit `createAsyncThunk`: https://redux-toolkit.js.org/api/createAsyncThunk
- Vitest Mocking: https://vitest.dev/guide/mocking.html
- MUI Snackbar: https://mui.com/material-ui/react-snackbar/

## 12. Nächster zulässiger Schritt

Nach diesem Recap ist der nächste zulässige Schritt die ausdrückliche Benutzerfreigabe zur Umsetzung. Ohne diese Freigabe werden keine App-Codeänderungen vorgenommen.
