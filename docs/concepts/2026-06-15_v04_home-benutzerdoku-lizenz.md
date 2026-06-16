# Fachkonzept v04: Home, Benutzerdokumentation und Lizenzhinweis

## 1. Ziel

Die Home-Seite soll als Einstiegs- und Hilfeseite für Benutzer:innen dienen. Sie soll keine technische Entwicklerdokumentation mehr anzeigen. Stattdessen soll sie:

- das vorhandene Startbild über die volle Bildhöhe sichtbar machen,
- die Bedienungsanleitung granularer und detaillierter erklären,
- den Lizenz- und Risiko-Hinweis aus `assets/Lizenz__001.md` inhaltlich aufnehmen.

## 2. Ausgangslage

Die Home-Seite `src/renderer/pages/HomePage.tsx` enthält aktuell:

- ein Bild mit begrenzter Höhe und `object-fit: cover`, wodurch Bildbereiche abgeschnitten werden können,
- eine kompakte Benutzeranleitung,
- eine technische Dokumentation zu Electron, Renderer, IPC, Redux und Etikettengenerator.

Der Lizenztext liegt bereits als Markdown-Datei unter `assets/Lizenz__001.md` vor und ist nicht auf der Home-Seite sichtbar.

## 3. Anforderungen

### 3.1 Bilddarstellung

- Das Bild wird weiterhin aus `assets/moleskin__001.png` geladen.
- Das Bild soll in seiner vollen Bildhöhe sichtbar sein.
- Es darf nicht durch `object-fit: cover` oder eine feste maximale Höhe beschnitten werden.
- Die Darstellung bleibt responsiv und überschreitet nicht die verfügbare Seitenbreite.

### 3.2 Benutzeranleitung

Die Benutzeranleitung wird detaillierter gegliedert. Sie soll mindestens erklären:

- Zweck der Anwendung,
- lokaler Charakter der Speicherung,
- erster Start und Standard-Adressordner,
- Öffnen von Ordnern und einzelnen JSON-Dateien,
- Anlegen, Auswählen, Kopieren, Bearbeiten und Speichern von Adressen,
- Pflichtfelder und Anrede-Auswahl,
- Umgang mit Personen- und Firmenadressen,
- Bedeutung von Kategorie, Info, Beerdigung, Trauerfeier und Notiz,
- Adressliste, Suche und aktive Datenquelle,
- Etikettenfilter, Vorschau, Druck und HTML-Export,
- sinnvolle Sicherung des Adressordners.

### 3.3 Entfernen technischer Dokumentation

- Der Abschnitt "Technische Dokumentation" wird von der Home-Seite entfernt.
- Technische Details zu Electron, IPC, Redux, Dateimodell und Generatorlogik werden nicht mehr in der Benutzeroberfläche angezeigt.

### 3.4 Lizenzhinweis

- Der Inhalt aus `assets/Lizenz__001.md` wird in die Home-Seite übernommen.
- Der Platzhalter `{{productName}}` wird für die Anzeige durch `lopsta-rouwkaart` ersetzt.
- Der Hinweis bleibt für Benutzer:innen verständlich und sichtbar.
- Die Lizenz ersetzt die technische Dokumentation als zweiter Hauptabschnitt.

## 4. Umsetzung

Es wird ein einzelner Frontend-Schritt umgesetzt:

1. `HomePage.tsx` anpassen:
   - Bild-Styles auf vollständige Höhe ändern,
   - technische Dokumentation entfernen,
   - granulare Benutzeranleitung einfügen,
   - Lizenzabschnitt mit Inhalt aus `assets/Lizenz__001.md` einfügen.

Es werden keine neuen IPC-Schnittstellen, Dateizugriffe oder Persistenzpfade eingeführt.

## 5. Akzeptanzkriterien

- Das Startbild ist vollständig in der Höhe sichtbar und wird nicht beschnitten.
- Die Home-Seite enthält keine technische Dokumentation mehr.
- Die Benutzeranleitung ist deutlich detaillierter und in kleine, scanbare Abschnitte gegliedert.
- Der Lizenzhinweis aus `assets/Lizenz__001.md` ist in der Home-Seite sichtbar.
- Die App baut erfolgreich mit `npm run build`.
- Bestehende relevante Tests bleiben erfolgreich, soweit die lokale Umgebung sie ausführen kann.

## 6. Security-Prüfung

- Keine neue externe Datenquelle.
- Keine neue IPC-Oberfläche.
- Keine Markdown-Auswertung zur Laufzeit und kein `dangerouslySetInnerHTML`.
- Der Lizenztext wird als normaler React-/MUI-Text gerendert.

## 7. QA-Prüfung

- TypeScript-/Build-Prüfung ausführen.
- Home-Seite per lokaler Preview oder In-App-Browser visuell prüfen, wenn ein lokaler Server verfügbar ist.
- Falls ein vollständiges Testgate an bekannten Electron-Umgebungsproblemen scheitert, wird das als bestehende Einschränkung dokumentiert.

## 8. Freigabe

Der Benutzer hat diese Änderung im Chat konkret angefordert. Der Umsetzungsschnitt bleibt auf die hier beschriebene Home-/Dokumentationsänderung begrenzt.
