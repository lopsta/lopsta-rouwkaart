# Aktueller Workflow-Stand

Phase: Home-Seite, Benutzeranleitung und Lizenzhinweis
Aktueller Schritt: Änderung umgesetzt, Security geprüft, QA geprüft, vollständiges Testgate mit bekanntem Electron-Umgebungsfehler blockiert

## Zusammenfassung

Das Fachkonzept `docs/concepts/2026-06-15_v04_home-benutzerdoku-lizenz.md` wurde für den angeforderten Änderungsschnitt erstellt und umgesetzt:

1. `src/renderer/pages/HomePage.tsx`: Startbild wird ohne feste Maximalhöhe und ohne Beschnitt angezeigt.
2. `src/renderer/pages/HomePage.tsx`: Technische Dokumentation wurde von der Home-Seite entfernt.
3. `src/renderer/pages/HomePage.tsx`: Benutzeranleitung wurde granularer in einzelne Hilfethemen gegliedert.
4. `src/renderer/pages/HomePage.tsx`: Lizenztext aus `assets/Lizenz__001.md` wird als Rohtext importiert, der Platzhalter `{{productName}}` wird durch `lopsta-rouwkaart` ersetzt und der Inhalt wird als MUI-Text, Überschriften und Liste gerendert.

Chat-Freigaben werden hier nicht protokolliert.

## Entscheidungen

- Der Lizenztext bleibt in `assets/Lizenz__001.md` die Inhaltsquelle für den Lizenzabschnitt.
- Markdown wird nicht als HTML ausgewertet; die Home-Seite rendert nur kontrollierte Textblöcke.
- Die technische Entwicklerdokumentation wird nicht mehr in der Benutzeroberfläche angezeigt.
- Das Bild verwendet `object-fit: contain`, `height: auto` und keine feste `maxHeight`, damit die volle Bildhöhe sichtbar bleibt.

## Prüfstand

- `npx tsc --noEmit`: erfolgreich.
- `npm run build`: erfolgreich.
- `npm test`: blockiert weiterhin durch `src/tests/electronBridgeSmoke.test.ts`, da Electron in dieser Umgebung den Renderer/GPU-Prozess nicht startet (`GPU process exited unexpectedly`, anschließend `ERR_FAILED (-2)` beim Laden der data-URL). 29 von 30 Tests waren erfolgreich.
- In-App-Browser gegen statisch ausgelieferten Build: Home-Seite geladen; granularer Benutzerabschnitt sichtbar; Lizenzabschnitt sichtbar; technische Dokumentation nicht vorhanden; Bild ohne `max-height` und mit `object-fit: contain` gerendert.
- In-App-Browser im schmalen Viewport `390x844`: kein horizontaler Overflow; Lizenzabschnitt sichtbar; technische Dokumentation nicht vorhanden.

## Security-Prüfung

- Keine neue IPC-Oberfläche.
- Kein neuer Dateisystemzugriff zur Laufzeit.
- Kein `dangerouslySetInnerHTML`.
- Keine externe Netzwerkquelle.
- Der Lizenztext aus dem Asset wird als statischer Build-Rohtext importiert und kontrolliert als React-/MUI-Komponenten gerendert.

## QA-Prüfung

- Build und TypeScript-Prüfung decken den neuen Markdown-Rohtextimport und die React-Komponente ab.
- Die visuelle Browserprüfung bestätigt die geforderten UI-Inhalte und die Entfernung der technischen Dokumentation.
- Die mobile Prüfung bestätigt, dass die neue granulare Dokumentation nicht horizontal überläuft.

## Offene Punkte

- Der bestehende Electron-Smoke-Test benötigt weiterhin eine separate Umgebungs-/Electron-GPU-Prüfung, weil er unabhängig von dieser Home-Änderung nicht startet.

## Nächster zulässiger Schritt

Keine weitere Codeänderung für diesen Änderungsschnitt geplant. Optional kann der bekannte Electron-Smoke-Test separat gehärtet oder die lokale Electron-Testumgebung untersucht werden.
