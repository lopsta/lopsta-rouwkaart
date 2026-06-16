# Fachkonzept: Project-Workflow-Skills

Version: v01
Datum: 2026-06-15

## Ziel

Das Projekt erhält einen projektlokalen Codex-Skill-Pack unter `.codex/skills/`, damit Planung, Klärung, Architektur, Umsetzung, Security, QA und Dokumentation dauerhaft nach einem einheitlichen, blockierenden Workflow erfolgen.

## Geltungsbereich

Der Skill-Pack gilt für diese lokale Electron/Vite/React-App mit React Router, Redux Toolkit, MUI und Vitest. Er verändert keine bestehenden App-Dateien und bereinigt keine vorhandenen Mojibake- oder ASCII-Umschreibungen.

## Rollenfolge

Die verbindliche Reihenfolge lautet:

1. `brainstormer`
2. `interrogator`
3. `business-analyst`
4. `architect`
5. `recap`
6. passender Developer pro Einzelschritt, danach `security-engineer`, danach `qa-engineer`
7. `technical-writer`

Code darf erst entstehen, wenn ein versioniertes Fachkonzept vorliegt und der Benutzer die Umsetzung im Chat ausdrücklich freigegeben hat.

## Skill-Struktur

Es werden zwölf Skills angelegt:

- `project-workflow`
- `brainstormer`
- `interrogator`
- `business-analyst`
- `architect`
- `recap`
- `frontend-developer`
- `backend-developer`
- `ui-designer`
- `qa-engineer`
- `security-engineer`
- `technical-writer`

Jeder Skill enthält eine `SKILL.md`, eine `agents/openai.yaml`, rollenspezifische Referenzen und wiederverwendbare Assets. Gemeinsame Regeln und Node.js-Skripte liegen zentral im `project-workflow`-Skill.

## Qualitätsgates

Ein Arbeitsschritt darf erst abgeschlossen werden, wenn Anforderungen dokumentiert, Umsetzung abgeschlossen, Security geprüft, QA geprüft, relevante Tests bestanden und Dokumentation erledigt sind. Chat-Freigaben werden nicht im Projektzustand protokolliert.

## Projektzustand

Der aktuelle Projektzustand liegt unter `docs/project-state/`. Fachkonzepte werden unter `docs/concepts/` nach dem Schema `YYYY-MM-DD_vNN_slug.md` gespeichert.
