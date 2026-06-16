# Fachkonzept: Anrede als verpflichtende Auswahl

Version: 2026-06-15_v03  
Status: geplant, noch nicht zur Umsetzung freigegeben  
Betroffene App: lopsta-rouwkaart  

## 1. Ausgangslage

Die Seite "Bearbeiten" enthält im Adressformular aktuell ein freies Texteingabefeld für `NAME.ANREDE`. Der Wert wird als String im bestehenden JSON-Adressdatensatz gespeichert und unter anderem beim Kopieren der Adresse in die Zwischenablage verwendet.

Das freie Eingabefeld soll durch eine kontrollierte Auswahl ersetzt werden. Dadurch sollen Adressdaten konsistenter werden und ungültige Anredewerte früh sichtbar sein.

## 2. Ziel

`NAME.ANREDE` wird fachlich verpflichtend und darf nur noch einen der folgenden Werte enthalten:

- `Herr`
- `Frau`
- `Familie`
- `Firma`

Das bestehende JSON-Feld bleibt ein String. Es wird kein neues Datenformat eingeführt.

## 3. Fachliche Anforderungen

### 3.1 Muss-Anforderungen

- Das Formular auf der Seite "Bearbeiten" zeigt für `NAME.ANREDE` eine Select-Auswahl statt eines freien Textfelds.
- Die Auswahl enthält genau die Werte `Herr`, `Frau`, `Familie` und `Firma`.
- Eine leere Auswahl ist fachlich nicht zulässig.
- `validateAddress` prüft `NAME.ANREDE` als Pflichtfeld und als Wertebereich.
- Wenn `NAME.ANREDE` leer ist, liefert die Validierung einen fachlichen Fehler.
- Wenn `NAME.ANREDE` einen anderen Wert enthält, liefert die Validierung einen fachlichen Fehler.
- Bestehende Adressdateien mit leerer oder ungültiger Anrede werden beim Öffnen in der UI als ungültig erkennbar.
- Solange die Anrede nicht auf einen gültigen Auswahlwert geändert wird, wird Speichern hart verhindert.
- Die Dokumentation bzw. das Fachkonzept wird aktualisiert, damit die neue Regel nachvollziehbar ist.

### 3.2 Nicht-Ziele

- Keine automatische Migration bestehender JSON-Dateien.
- Keine stillschweigende Umwandlung freier Altwerte.
- Keine Legacy Bridge für bisherige freie Anredewerte.
- Keine Änderung des JSON-Feldnamens `NAME.ANREDE`.
- Keine Änderung der Dateinamenslogik.
- Keine Änderung der Payload-Kategorieauswahl.

## 4. Randfälle

- Neuer Datensatz: `NAME.ANREDE` startet weiterhin leer, ist dadurch aber bis zur Auswahl ungültig und nicht speicherbar.
- Bestehender Datensatz mit leerer Anrede: Der Datensatz kann geöffnet werden, ist aber nicht speicherbar, bis ein gültiger Wert gewählt wurde.
- Bestehender Datensatz mit freiem Altwert, z. B. `Eheleute`: Der Datensatz kann geöffnet werden, ist aber nicht speicherbar, bis ein gültiger Wert gewählt wurde.
- Bestehender Datensatz mit gültigem Wert: Der Wert wird im Select angezeigt und bleibt speicherbar.

## 5. Datenanforderungen

Das Datenmodell bleibt:

```ts
NAME: {
  ANREDE: string;
  NACHNAME: string;
  VORNAME: string;
  TITEL: string;
}
```

Empfohlen wird eine zentrale Optionsliste im Shared-Modul, damit UI und Validierung denselben Wertebereich verwenden. Die Werte bleiben einfache Strings, damit bestehende JSON-Dateien mit gültigen Werten kompatibel bleiben.

## 6. Architektur und Umsetzung

### Schritt 1: Shared-Regel für Anrede

Betroffene Datei:

- `src/shared/address.ts`

Inhalt:

- Zentrale Optionsliste für gültige Anreden ergänzen.
- `validateAddress` um Pflichtfeld- und Wertebereichsprüfung für `NAME.ANREDE` erweitern.
- Tests für gültige, leere und ungültige Anrede ergänzen.

Gate:

- `npm test`
- `npx tsc --noEmit`

### Schritt 2: Formularfeld auf Select umstellen

Betroffene Datei:

- `src/renderer/pages/EditPage.tsx`

Inhalt:

- Freies `TextField` für "Anrede" durch MUI `FormControl`, `InputLabel`, `Select` und `MenuItem` ersetzen.
- Optionen aus der zentralen Optionsliste rendern.
- Der bestehende Redux-Updatepfad `update(['NAME', 'ANREDE'], value)` bleibt erhalten.
- Layout im Abschnitt "Name" bleibt grundsätzlich unverändert.

Gate:

- Sichtprüfung im Formular.
- Ungültiger leerer Wert blockiert Speichern.
- Gültige Auswahl erlaubt Speichern, sofern keine weiteren Pflichtfelder fehlen.

### Schritt 3: Dokumentation aktualisieren

Betroffene Dateien:

- `__prompts/fachkonzept-vorlaeufig.md`
- optional `src/renderer/pages/HomePage.tsx`, falls die eingeblendete Hilfedokumentation die Anrede weiterhin als optional beschreibt

Inhalt:

- `NAME.ANREDE` als Pflichtfeld dokumentieren.
- Erlaubte Werte dokumentieren.
- Hinweis entfernen oder anpassen, dass "Anrede" optional sei.

Gate:

- Dokumentation widerspricht der Validierung nicht.

## 7. Security-Bewertung

Die Änderung betrifft keine neue IPC-Oberfläche und keinen direkten Dateisystemzugriff im Renderer. Die harte Prüfung in `validateAddress` reduziert inkonsistente Daten, ersetzt aber keine Backend-Schemahärtung. Da das Backend aktuell JSON-Dateien mit grober Strukturprüfung lädt, wird die fachliche Ungültigkeit im Renderer über die zentrale Validierung sichtbar und speicherblockierend behandelt.

## 8. QA-Anforderungen

Zu prüfen sind mindestens:

- Neuer Datensatz ohne Anrede zeigt Validierungsfehler und speichert nicht.
- Neuer Datensatz mit `Herr`, `Frau`, `Familie` oder `Firma` kann bei ansonsten gültigen Pflichtfeldern gespeichert werden.
- Bestehender Datensatz mit leerer Anrede wird geöffnet, aber Speichern wird blockiert.
- Bestehender Datensatz mit ungültiger Anrede wird geöffnet, aber Speichern wird blockiert.
- Bestehender Datensatz mit gültiger Anrede wird im Select korrekt angezeigt.
- Kopieren in die Zwischenablage nutzt die gewählte Anrede unverändert.

Automatisierte Gates:

```powershell
npm test
npx tsc --noEmit
npm run build
```

## 9. Akzeptanzkriterien

- Im Formular ist "Anrede" kein freies Texteingabefeld mehr.
- Es gibt keine leere Select-Option als fachlich gültige Auswahl.
- Nur `Herr`, `Frau`, `Familie` und `Firma` bestehen die Validierung.
- `validateAddress` verhindert Speichern leerer oder ungültiger Anreden.
- Bestehende ungültige Datensätze werden nicht automatisch verändert.
- Die Dokumentation nennt die neue Pflicht- und Auswahlregel.
- Es wurden keine Umgehungen, Hacks oder Legacy Bridges eingeführt.

## 10. Nächster zulässiger Schritt

Nach diesem Fachkonzept ist der nächste zulässige Schritt die ausdrückliche Benutzerfreigabe zur Umsetzung. Ohne diese Freigabe werden keine App-Codeänderungen vorgenommen.
