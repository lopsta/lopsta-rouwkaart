# lopsta-rouwkaart

**lopsta-rouwkaart** ist eine lokale Desktop-App für die Adressverwaltung und den Versand von Trauerkarten. Sie können zunächst nur einen Nachnamen aufnehmen, die Anschrift später ergänzen und für verschiedene Anlässe Empfänger auswählen. Die App druckt Etiketten und A4-Adresslisten und exportiert HTML und CSV.

Jede Adresse liegt in einer eigenen JSON-Datei. Sie bestimmen den Speicherort. Für die Adressverwaltung sind weder ein Konto noch ein Datenbankserver erforderlich. Die App verschickt keine Nachrichten und führt keine Versandhistorie.

## Wegweiser

- [Schnellstart](#schnellstart)
- [Navigation und Adressbestand](#navigation-und-adressbestand)
- [Adressen bearbeiten](#adressen-bearbeiten)
- [Kategorien und Schalter](#kategorien-und-schalter)
- [Dashboard und Versand](#dashboard-und-versand)
- [Drucken und Exportieren](#drucken-und-exportieren)
- [Eigene Druckvorlagen](#eigene-druckvorlagen)
- [Datenschutz und Sicherung](#datenschutz-und-sicherung)
- [Fehlerhilfe](#fehlerhilfe)
- [Adressdateien](#adressdateien)
- [Einstellungen](#einstellungen)
- [Entwicklung und Tests](#entwicklung-und-tests)
- [Architektur](#architektur)
- [Windows-Pakete](#windows-pakete)
- [Lizenz und Eigenverantwortung](#lizenz-und-eigenverantwortung)

## Schnellstart

Für den Start aus dem Quellcode folgen Sie [Entwicklung und Tests](#entwicklung-und-tests). Liegt Ihnen `lopsta-rouwkaartSetup.exe` vor, führen Sie die Installationsdatei unter Windows aus und öffnen Sie die App.

1. Wählen Sie beim ersten Start einen beschreibbaren Ordner. Nutzen Sie für den ersten Durchgang einen eigenen Testordner.
2. Klicken Sie in der roten Leiste auf **Neue Adresse** (Plus). Füllen Sie **Nachname** aus und speichern Sie. Ergänzen Sie Anschrift, Anrede und Vorname und speichern Sie erneut.
3. Legen Sie eine zweite Testadresse an und aktivieren Sie nur bei einer der beiden den Schalter **Trauerfeier**.
4. Wählen Sie im **Dashboard** unter **Etiketten vorbereiten** den Schalter **Trauerfeier**. Bei den beiden Testadressen muss jetzt genau eine ausgewählt sein.
5. Öffnen Sie **Zur Etikettenvorschau**. Kontrollieren Sie Empfängergruppe, Empfänger und Druckvorlage. Drucken Sie vor dem Einsatz von Etikettenbögen eine Seite auf Normalpapier.

Die Startseite **Home** enthält eine aufklappbare Bedienungsanleitung. Die App speichert Adressen erst mit **Speichern**. Prüfen Sie vor dem Schließen, ob das Formular noch ungespeicherte Eingaben anzeigt.

## Navigation und Adressbestand

Die Symbole der roten Leiste zeigen beim Überfahren mit der Maus ihre Bezeichnung.

| Symbol oder Seite | Funktion |
| --- | --- |
| Home | Anleitung und Lizenzhinweis öffnen |
| Dashboard | Bestand prüfen, nach Gruppen arbeiten, Versand vorbereiten |
| Bearbeiten | Adressen suchen, auswählen, ändern, kopieren und löschen |
| Drucken | Empfänger filtern, Layout wählen, Vorschau, Druck, HTML und CSV aufrufen |
| Ordner öffnen | Einen Adressordner für die Sitzung laden |
| Datei öffnen | Eine einzelne JSON-Datei laden |
| Neue Adresse | Leeres Formular öffnen |
| Einstellungen | Standardordner, Hinweise, Kategorien, Schalter und Etiketten-CSS festlegen |
| App schließen | Anwendung beenden |

### Wo wird gespeichert?

| Situation | Ziel beim Speichern |
| --- | --- |
| Sie bearbeiten eine vorhandene Adresse. | Der Ordner der ausgewählten Datei bleibt erhalten. Der Dateiname kann sich ändern. |
| Sie erfassen im Ordnermodus eine neue Adresse. | Die App schreibt in den aktuell geöffneten Ordner. |
| Sie haben eine einzelne Datei geöffnet und erfassen eine neue Adresse. | Die App schreibt die neue Datei in den Standardordner. Die neue Datei ist anschließend das Ziel für „Refresh“. |

**Einstellungen → Adressordner → Ordner festlegen** speichert den Startordner und lädt ihn sofort. Ein über die Leiste geöffneter Ordner oder eine einzelne Datei ändert diese Vorgabe nicht. Prüfen Sie den aktiven Pfad im Dashboard, indem Sie auf den Bestandsnamen zeigen.

Die App liest reguläre Dateien mit der Endung `.json` direkt im Ordner. Groß- und Kleinschreibung der Endung sind unerheblich. Unterordner werden nicht durchsucht. Bewahren Sie fachfremde JSON-Dateien und die Einstellungsdatei außerhalb des Adressordners auf.

Änderungen in anderen Programmen erscheinen nach **Refresh** in der Adressliste oder nach einem Klick auf den kreisförmigen Pfeil im Dashboard. Vermeiden Sie parallele Bearbeitung derselben Datei. Beim Speichern gibt es keine automatische Zusammenführung.

## Adressen bearbeiten

Links stehen die nach Dateinamen sortierten Adressen, rechts das Formular. Die Suche findet Teilzeichenfolgen in Dateiname, Nachname, Vorname, Firma, Ort, E-Mail und Telefon unabhängig von Groß- und Kleinschreibung. Für die vollständige Liste leeren Sie das Suchfeld und schließen gegebenenfalls den Dashboard-Filter mit dem Kreuz.

- **Anlegen und ändern.** Wählen Sie das Plus oder eine Adresse. Das Diskettensymbol und die Schaltfläche unter dem Formular speichern denselben Entwurf.
- **Kopieren.** Beide Kopiersymbole übertragen die aktuelle Anschrift einschließlich noch nicht gespeicherter Eingaben als mehrzeiligen Text in die Zwischenablage. Mit Strg+V fügen Sie den Text ein. Dabei entsteht keine Datei.
- **Verwerfen.** Bei einer Rückfrage führt „Abbrechen“ zurück zum Entwurf. „Verwerfen“ gibt die gewählte Aktion frei. Ein Seitenwechsel allein kann den Entwurf im Speicher belassen. Um die gespeicherte Fassung erneut einzulesen, wählen Sie „Refresh“ und bestätigen die Rückfrage.
- **Löschen.** Kontrollieren Sie den angezeigten Pfad. Nach Bestätigung entfernt die App die ausgewählte Datei direkt vom Datenträger, ohne Papierkorb oder Rückgängig-Funktion.

Speichern Sie vor dem Wechsel des Standardordners und vor dem Schließen über das Fensterkreuz. Diese Aktionen können ohne Rückfrage zum Entwurf erfolgen.

### Pflichtfeld und Hinweise

**Nachname** ist das einzige Pflichtfeld im Formular, auch für Firmen. Ein leerer Wert oder ausschließlich Leerzeichen verhindern das Speichern. Nach der Korrektur können Sie sofort speichern.

| Feld | Prüfung für die Hinweisanzeige |
| --- | --- |
| Anrede | Einer der sechs Auswahlwerte. „Noch offen“ setzt einen leeren Wert. |
| Vorname | Mindestens ein Buchstabe. Erlaubt sind außerdem kombinierende Zeichen, Leerzeichen, Punkte, Apostrophe und Bindestriche. Bei „ohne“ entfällt die Prüfung. |
| Straße und Ort | Jeweils mindestens ein Buchstabe |
| Hausnummer | Beginnt mit einer Ziffer. Zusätze wie `12 a`, `4–6` oder `7/2` sind möglich. |
| Postleitzahl | Fünf Ziffern als deutscher Richtwert. Führende Nullen bleiben im Textfeld erhalten. |

Unter **Einstellungen → Hinweispanel im Adressformular** stehen **Immer anzeigen**, **Nur bei Hinweisen** (Vorgabe) und **Nie anzeigen** zur Wahl. Die Einstellung betrifft die Anzeige im Formular. Dashboard und Nachnamenprüfung bleiben aktiv. Hinweise sind Plausibilitätsprüfungen. Auch eine als vollständig gezählte Anschrift kann postalisch falsch sein.

### Personen, Firmen und gemeinsame Anschriften

Die Anreden stehen in der Reihenfolge **Herr**, **Frau**, **Familie**, **Eheleute**, **Firma**, **ohne** zur Verfügung.

| Gewünschte Ausgabe | Eingabe |
| --- | --- |
| Einzelperson | Titel, Vorname und Nachname getrennt eintragen. Titel ist optional. |
| Eheleute Müller | „Eheleute“ wählen und „Müller“ unter Nachname eintragen. Ein fehlender Vorname kann einen Hinweis auslösen. |
| Zwei Personen mit unterschiedlichen Namen | „ohne“ wählen. Zum Beispiel „Herrn Hans Müller und Frau Dr. Henriette Mayer“ vollständig unter Nachname eintragen. Titel und Vorname leer lassen. |
| Firma mit Kontaktperson | Firma und ggf. Firma-Zusatz ausfüllen. Den Namen der Kontaktperson in die Namensfelder eintragen. |
| Organisation ohne Kontaktperson | Für eine einzelne Empfängerzeile „ohne“ wählen und den Organisationsnamen unter Nachname eintragen. Firma und Firma-Zusatz leer lassen. |

Bei **ohne** wird ein leeres Vornamensfeld ausgeblendet. Ein eingetragener Vorname bleibt sichtbar und wird weiterhin ausgegeben, bis Sie ihn löschen. „ohne“ selbst erscheint in keiner Anschrift.

**Etiketten** verwenden Titel, Vorname und Nachname. Nur „Eheleute“ wird als separate Anrede vorangestellt. Ist Firma oder Firma-Zusatz ausgefüllt, erscheinen die Firmenzeilen vor der Kontaktperson mit „z. Hd.“. Straße und Hausnummer sowie Postleitzahl und Ort bilden jeweils eine Zeile. Prüfen Sie lange Angaben auf abgeschnittenen Text.

**Zwischenablage und Adressliste** enthalten die gewählte Anrede außer „ohne“. Die Zwischenablage enthält nur die Anschrift. **Notiz** ist für interne Angaben bestimmt und bleibt in der JSON-Datei. Sie ist weder Teil der kopierten Anschrift noch der Druck- und Exportdaten.

## Kategorien und Schalter

Eine Adresse hat **eine Kategorie** und beliebig viele gleichzeitig wählbare Schalter. Kategorien gruppieren Kontakte, Schalter kennzeichnen beispielsweise die Empfänger eines bestimmten Schreibens.

| Kategorie-ID | Vorgabe |
| ---: | --- |
| 0 | Nicht zugeordnet |
| 1 | Familie |
| 2 | Freund:in |
| 3 | Bekannte:r |
| 4 | Beruflicher Kontakt |
| 5 | Sonstige:r |

Neue Einträge beginnen mit Kategorie 0. Der Schalter **Info** ist aktiviert, sofern er eingeblendet ist. **Beerdigung**, **Trauerfeier** und selbst angelegte Schalter beginnen ausgeschaltet.

1. Öffnen Sie **Einstellungen → Kategorien und Schalter → Auswahl bearbeiten**.
2. Ändern Sie Namen oder wählen Sie **Kategorie hinzufügen** bzw. **Schalter hinzufügen**. Namen müssen innerhalb ihrer Gruppe eindeutig und ausgefüllt sein. Groß- und Kleinschreibung sowie Leerzeichen am Rand unterscheiden Namen nicht.
3. Blenden Sie Einträge bei Bedarf aus oder ein. Kategorie 0 bleibt aktiv. Sie können alle Schalter ausblenden.
4. Klicken Sie auf **Speichern**. Die Auswahl gilt für sämtliche Adressordner dieses Benutzerprofils.

Die Zuordnung erfolgt über feste Kennungen. Umbenennen verändert die Beschriftung auch für vorhandene Zuordnungen. Ausblenden lässt die Daten in den Dateien bestehen. Bereits zugeordnete inaktive Kategorien bleiben mit dem Zusatz „(inaktiv)“ sichtbar. Unbekannte Kategorien erscheinen mit ihrer Nummer. Ein fehlender Schalter gilt als ausgeschaltet. Ausgeblendete Schalter stehen für Auswahl und CSV nicht zur Verfügung.

## Dashboard und Versand

Das Dashboard wertet den geladenen, gespeicherten Bestand aus. Es zeigt keine ungespeicherten Formulareingaben.

| Bereich | Was Sie dort tun können |
| --- | --- |
| Adressen | Alle erfolgreich geladenen Adressen öffnen |
| Vollständig | Einträge ohne Formularhinweis öffnen |
| Zu prüfen | Adressen mit mindestens einem Hinweis öffnen. Jede Adresse zählt einmal. |
| Prüfliste | Fehlende Straßen, PLZ oder Orte, Hausnummern, Empfängerangaben und auffällige Formate gezielt bearbeiten |
| Fehlerhafte Dateien | Dateinamen und Fehlergründe aufrufen. Diese Dateien sind von den Adresszahlen und der Ausgabe ausgeschlossen. |
| Kategorien | Über einen Balken die Adressen dieser Kategorie öffnen |
| Zuletzt bearbeitet | Eine der fünf Dateien mit dem jüngsten Änderungszeitpunkt öffnen. Auch externe Änderungen zählen. |

Eine Adresse kann in mehreren Prüfzeilen stehen. Der jeweilige Filter berechnet sich nach dem Speichern neu. Fehlt bei drei Adressen die Straße und Sie ergänzen eine, bleiben zwei Treffer. Ein Klick auf das Kreuz über der Liste hebt den Filter auf.

**Mögliche Dubletten** sind Dateien mit übereinstimmenden Werten für Nachname, Vorname, Firma, Straße, Hausnummer, PLZ und Ort. Der Vergleich vereinheitlicht Unicode-Schreibweise, Groß- und Kleinschreibung und Leerraum. Die Zahl bezeichnet betroffene Dateien, keine Paare. Titel, Anrede, Zusatz, Kontaktnummern und Notizen können unterschiedlich sein. Prüfen Sie die Einträge einzeln. Die App löscht keine Dubletten automatisch. Eine mögliche Dublette kann vollständig sein.

Unter **Etiketten vorbereiten** wählt „Alle“ den gesamten geladenen Bestand. Mehrere Schalter gelten gemeinsam. Die Anzeige trennt die Auswahl nach vollständigen und zu prüfenden Adressen. Die Bogenzahl ergibt sich aus der Auswahl und der Kapazität der voreingestellten Etikettenvorlage. Das Dashboard verwendet bei einem Lesefehler das Standardlayout für die Schätzung. **Zur Etikettenvorschau** überträgt die Schalter auf die Druckseite.

## Drucken und Exportieren

Auf **Drucken** wählen Sie eine Vorlage, eine einzelne Kategorie oder alle Kategorien und beliebig viele Schalter. Eine Adresse muss die Kategorie und alle gesetzten Schalter erfüllen. „Alle Kategorien“ hebt die Kategorieeinschränkung auf. Entfernen Sie alle Häkchen für eine Auswahl ohne Schalterbedingung. Die Suche und die Prüfliste aus „Bearbeiten“ schränken den Druck nicht ein.

**Auch unvollständige Adressen werden ausgegeben.** Vergleichen Sie die Angabe „ausgewählt“ mit der erwarteten Anzahl. Ohne Treffer sind Druck und Export deaktiviert. Ein Vorlagenwechsel lässt die Filter stehen.

| Vorlage | Inhalt |
| --- | --- |
| Etiketten · 50 × 30 mm | A4 mit drei Spalten und neun Zeilen, bis zu 27 Adressen |
| Etiketten · 90 × 34 mm | A4 mit zwei Spalten und acht Zeilen, bis zu 16 Adressen |
| Adressliste · A4 | Tabelle mit Empfänger, Anschrift, Kontakt einschließlich Telefon, Mobil und E-Mail sowie Kategorie. Die Kopfzeile wiederholt sich beim Seitenumbruch. |
| Vorgabe oder eigene Druckvorlage | Layout aus der ausgewählten CSS-Datei |

**Drucken** öffnet den Systemdruckdialog. Prüfen Sie Papierformat, Ränder und Skalierung. Vergleichen Sie einen Probeausdruck bei 100 % mit dem Etikettenbogen. Der Druckertreiber kann die Position beeinflussen.

**HTML speichern** schreibt die aktuelle Druckansicht mit eingebettetem CSS in eine eigenständig zu öffnende Datei. Etiketten benötigen JavaScript für den Seitenaufbau. Externe Schriftarten können eine Internetverbindung benötigen. Etiketten-HTML enthält intern die Datensatz-IDs und die Adresszeilen. Listen-HTML enthält auch solche Spalten, die CSS nur optisch ausblendet.

### CSV für Excel und Word

**CSV speichern** verwendet dieselben gefilterten Adressen unabhängig vom Layout. Die Datei enthält eine Kopfzeile und je Adresse einen Datensatz. Spalten sind Anrede, Titel, Vorname, Nachname, Firma, Firmenzusatz, Straße, Hausnummer, PLZ, Ort, Telefon, Mobil, E-Mail und Kategorie. Darauf folgt pro aktivem Schalter eine Spalte mit dem Präfix `Schalter_` und dem Wert `Ja` oder `Nein`. IDs und Notizen fehlen bewusst. „ohne“ ergibt ein leeres Anredefeld.

1. Öffnen Sie in Excel **Daten → Aus Text/CSV** und wählen Sie die exportierte Datei.
2. Stellen Sie UTF-8 und Semikolon ein. Wählen Sie bei Bedarf **Daten transformieren**. Legen Sie PLZ, Hausnummer, Telefon und Mobil vor der automatischen Zahlenumwandlung als Text fest. Kontrollieren Sie etwa `01067` und internationale Rufnummern.
3. Laden Sie die Daten und speichern Sie die Arbeitsmappe. Wählen Sie sie für einen Word-Serienbrief unter **Sendungen → Empfänger auswählen → Vorhandene Liste verwenden**. Ordnen Sie die Seriendruckfelder zu und prüfen Sie die Vorschau.

Die Datei verwendet UTF-8 mit BOM, Semikolon und CRLF. Alle Zellen sind in doppelte Anführungszeichen eingeschlossen. Enthaltene Anführungszeichen werden verdoppelt. Zum Schutz vor Tabellenformeln setzt der Export vor Werte, die nach führendem Leerraum mit `=`, `+`, `-` oder `@` beginnen, ein Apostroph. Dieses kann auch vor einer Rufnummer mit Landesvorwahl sichtbar sein.

## Eigene Druckvorlagen

### Vorgabe und Auswahl

Unter **Einstellungen → Etiketten-CSS** legt **CSS laden** die Vorgabe für die Druckseite und die Schätzung im Dashboard fest. **CSS-Template erzeugen** speichert eine vollständige Etikettenvorlage und setzt deren Pfad als Vorgabe. Ohne eigenen Pfad ist das Format 50 × 30 mm voreingestellt.

Auf der Seite **Drucken** können Sie über **CSS hinzufügen** weitere Dateien verknüpfen. Vergeben Sie einen Namen, wählen Sie **Etiketten** oder **Adressliste** und bestätigen Sie mit **Hinzufügen**. Der Name muss eindeutig sein. Derselbe Pfad kann je Ausgabetyp nur einmal als zusätzliche Vorlage gespeichert werden. Die App merkt sich die Verknüpfungen. Beim Öffnen der Seite ist die Vorgabe ausgewählt.

**Vorlage entfernen** entfernt die ausgewählte zusätzliche Verknüpfung. Die CSS-Datei auf dem Datenträger bleibt erhalten. Ist eine Datei leer oder unlesbar, erscheint auf der Druckseite eine Warnung. Wählen Sie eine andere Vorlage oder verknüpfen Sie die Datei erneut. Der CSV-Export ist unabhängig davon verfügbar.

### Etiketten gestalten

Eine Etiketten-CSS liefert das vollständige Layout. Erzeugen Sie zuerst ein Template und bearbeiten Sie eine Kopie. Die Ausgabe verwendet `.blatt` für eine Seite, `.zeile` für eine Etikettenreihe, `.etikett` für eine Adresse und `.feld` für eine Textzeile.

| Variablen im Template | Bedeutung |
| --- | --- |
| `--page-width`, `--page-height` | Papierformat |
| `--page-padding-top`, `--page-padding-right`, `--page-padding-bottom`, `--page-padding-left` | Seitenränder |
| `--label-width`, `--label-height` | Größe eines Etiketts |
| `--column-gap`, `--row-gap` | Abstand zwischen Spalten und Reihen |
| `--label-padding-top`, `--label-padding-right`, `--label-padding-bottom`, `--label-padding-left` | Innenränder |
| `--label-font-family`, `--label-font-size`, `--label-color` | Schrift und Farbe |

Das Layoutskript misst ein Probeetikett und eine Zeile im Browser. Es berechnet Spalten und Zeilen anhand der verfügbaren Fläche und der Abstände. Lassen Sie die messbaren Größen auch am Bildschirm wirksam. Verwenden Sie `@media print` beispielsweise zum Ausblenden der Hilfslinien. Zu große Schriften und zu geringe Etikettenhöhen können Inhalte abschneiden.

### Adresslisten gestalten

Die Listen-CSS ergänzt die eingebaute Tabellengestaltung. Die Tabelle liegt in `main.adressliste`. Die Klassen `.empfaenger`, `.anschrift`, `.kontakt` und `.kategorie` gelten für Kopf- und Datenzellen. Dieses Beispiel verkleinert die Schrift und blendet die Kontaktspalte im Ausdruck und in der Vorschau aus.

```css
.adressliste table { font-size: 9pt; }
.adressliste .kontakt { display: none; }
.adressliste th { color: #222; }
```

## Datenschutz und Sicherung

Die App verarbeitet Adressen lokal und betreibt keinen eigenen Synchronisationsdienst. JSON, HTML, CSV und Einstellungen sind lesbare Dateien ohne anwendungseigene Verschlüsselung. Der gewählte Ordner kann seinerseits durch Windows, ein Netzwerk oder einen Cloud-Dienst synchronisiert werden. Die Zwischenablage kann auf weiteren Geräten verfügbar sein.

Verwenden Sie nur vertrauenswürdige CSS-Dateien. Die Standardetiketten und die erzeugte CSS-Vorlage können die Schrift „The Girl Next Door“ über Google Fonts laden. Für einen Betrieb ohne externe Schriftabrufe verwenden Sie eine lokale Schrift und entfernen Sie externe Importe und Ressourcen aus eigenen Vorlagen.

### Sicherung und Wiederherstellung

1. Speichern Sie Ihre Entwürfe und schließen Sie die App. Kopieren Sie alle verwendeten Adressordner und separat bearbeiteten Einzeldateien.
2. Sichern Sie auch `lopsta-rouwkaart-settings.json` aus dem Benutzerprofil und sämtliche verknüpften CSS-Dateien. Die Adressdateien allein enthalten keine vollständige Zuordnung der eigenen Kategorienamen und Schalterbeschriftungen.
3. Bewahren Sie die Kopien zugriffsgeschützt und getrennt vom Arbeitsordner auf. Ein HTML- oder CSV-Export enthält nur einen Teil der Daten.
4. Zum Wiederherstellen schließen Sie die App und sichern zunächst den Zielbestand. Kopieren Sie die Daten und Einstellungen an ihre jeweiligen Speicherorte. Prüfen Sie beim Start die Pfade. Wählen Sie verschobene Ordner und CSS-Dateien erneut aus.
5. Kontrollieren Sie die Anzahl der Adressen, einzelne Zuordnungen und eine Druckvorschau. Testen Sie die Wiederherstellung zuerst mit einer Kopie.

## Fehlerhilfe

| Beobachtung | Vorgehen |
| --- | --- |
| Der Startdialog erscheint. | Prüfen Sie, ob der Standardordner existiert und das Laufwerk erreichbar ist. Wählen Sie einen lesbaren, beschreibbaren Ordner. |
| Eine Adresse fehlt. | Prüfen Sie den aktiven Pfad, Suchtext und Dashboard-Filter. Laden Sie den Bestand neu und öffnen Sie „Fehlerhafte Dateien“. Unterordner werden nicht gelesen. |
| Eine JSON-Datei wird abgewiesen. | Legen Sie eine Kopie an. Prüfen Sie die Syntax und die gemeldeten Felder anhand des Beispiels. Korrigieren Sie die Datei außerhalb der App und laden Sie sie erneut. |
| Speichern schlägt fehl. | Prüfen Sie Nachname, Zielpfad, Schreibrechte und freien Speicher. Kontrollieren Sie vor dem Schließen, ob die Datei tatsächlich gespeichert wurde. |
| Beim Umbenennen bleiben zwei Dateien erhalten. | Falls das Entfernen der Quelldatei fehlschlägt, meldet die App dies. Vergleichen Sie beide Dateien und sichern Sie sie vor dem Bereinigen. |
| Die Druckauswahl ist leer. | Wählen Sie „Alle Kategorien“ und entfernen Sie die Häkchen. Prüfen Sie, ob der Bestand gültige Adressen enthält. |
| Etiketten sind versetzt oder unvollständig. | Kontrollieren Sie das gewählte CSS, Papierformat, Druckränder, Skalierung und Zeilenhöhe. Prüfen Sie besonders lange gemeinsame Anschriften. |
| Eine CSS-Datei fehlt. | Wählen Sie die Vorgabe in den Einstellungen erneut oder ersetzen Sie die zusätzliche Verknüpfung unter „Drucken“. |
| Die Electron-Schnittstelle fehlt. | Starten Sie die Desktop-App. Eine im Browser geöffnete Vite-Seite hat keine Verbindung zum lokalen Electron-Hauptprozess. |
| Der Entwicklungsserver kann nicht starten. | Prüfen Sie Node.js und ob Port 5173 bereits belegt ist. Beenden Sie gegebenenfalls eine laufende Entwicklungsinstanz. |

## Adressdateien

Jede UTF-8-Datei enthält genau ein JSON-Objekt. Ein gültiges Beispiel mit den Standardfeldern folgt hier. Eine leere ID wird beim Speichern durch die App ergänzt.

```json
{
  "ID": "",
  "NAME": {
    "ANREDE": "Frau",
    "TITEL": "Dr.",
    "VORNAME": "Anna",
    "NACHNAME": "Müller"
  },
  "KONTAKT": {
    "FIRMA": "",
    "FIRMA-ZUSATZ": "",
    "STRASSE": "Musterstraße",
    "HAUSNUMMER": "12 a",
    "POSTLEITZAHL": "01067",
    "ORT": "Dresden",
    "TELEFON": "",
    "MOBILE": "",
    "EMAIL": "anna@example.org"
  },
  "PAYLOAD": {
    "KATEGORIE": 1,
    "INFO": true,
    "BEERDIGUNG": false,
    "TRAUERFEIER": true
  },
  "NOTIZ": "Beispieldatensatz"
}
```

### Prüfung beim Lesen und Schreiben

Die Anwendung verwendet `checkAddress` in [electron/addressStore.cjs](electron/addressStore.cjs). Die [JSON-Vorlage](formate/json/adresse.template.json) liefert die Feldnamen für Name und Kontakt. Sie ist eine leere Eingabevorlage und muss vor dem Laden als Adresse mindestens einen Nachnamen enthalten. Ein separater JSON-Linter ist nicht Teil des Projekts.

- `NAME`, `KONTAKT` und `PAYLOAD` müssen Objekte sein. Arrays und `null` sind unzulässig.
- `NAME.NACHNAME` muss nach Entfernen von Leerraum am Rand Text enthalten. Bekannte Namens- und Kontaktfelder sowie `ID` und `NOTIZ` sind Zeichenketten. Fehlende Textfelder werden beim Lesen intern mit leeren Zeichenketten ergänzt. Zahlen in PLZ oder Hausnummer müssen in Anführungszeichen stehen.
- `PAYLOAD.KATEGORIE` ist eine nichtnegative, in JavaScript sicher darstellbare ganze Zahl. Die Kategorie muss nicht in den lokalen Einstellungen bekannt sein.
- Alle weiteren Schlüssel von `PAYLOAD` müssen einen nicht leeren Namen und einen booleschen Wert haben. Zulässig sind `true` und `false` ohne Anführungszeichen. Die Standardschlüssel heißen `INFO`, `BEERDIGUNG` und `TRAUERFEIER`. Eigene Schalter tragen den Präfix `FLAG_` und eine UUID.
- Die Dateiprüfung entscheidet über die Aufnahme in den Bestand. Die zusätzlichen Plausibilitätsregeln im Formular liefern Hinweise. Ungültige Dateien werden einzeln mit Pfad, Dateiname, Fehlercode und Meldung erfasst.

### Identität und Dateiname

Die App erzeugt IDs aus fünf zufälligen Segmenten der Längen 8, 4, 4, 4 und 12, getrennt durch Bindestriche und eingerahmt von `X`. Das Alphabet lautet `lopsta0123456789`. Vorhandene nicht leere IDs bleiben beim Speichern erhalten. Die Dateiprüfung verlangt weder ein bestimmtes ID-Muster noch globale Eindeutigkeit. Die Auswahl im Formular erfolgt über den Dateipfad.

Für den Dateinamen normalisiert die App den Nachnamen und ergänzt, falls verfügbar, den Vornamen, sonst die Firma. Aus „Anna Müller“ wird `mueller__anna.json`. Ohne Zusatz entsteht `mueller.json`. Die Normalisierung wandelt Großbuchstaben in Kleinbuchstaben, Umlaute in `ae`, `oe` oder `ue`, ß in `ss` und Leerraum in Unterstriche um. Sie entfernt kombinierende Akzente und Zeichen außerhalb von `a–z`, `0–9` und Unterstrich. Eine leere normalisierte Nachnamenskomponente wird zu `adresse`. Reservierte Windows-Gerätenamen ohne Zusatz erhalten einen führenden Unterstrich.

Bei Namenskollisionen sucht die App freie Varianten mit `__2`, `__3` und weiteren Nummern. Sie darf den bisherigen Pfad des bearbeiteten Eintrags wiederverwenden. Vor dem Schreiben prüft sie die Daten. Sie schreibt die Zieldatei direkt und entfernt bei einem Pfadwechsel anschließend die Quelldatei. Danach liest sie das Ziel zur Kontrolle ein. Der Vorgang ist nicht atomar. Eine externe Sicherung bleibt erforderlich.

## Einstellungen

Electron legt `lopsta-rouwkaart-settings.json` unter `app.getPath('userData')` ab. Der übliche Windows-Pfad ist `%APPDATA%\lopsta-rouwkaart\lopsta-rouwkaart-settings.json`. Installationen mit demselben App-Namen können dieses Profil gemeinsam verwenden. Ein separater Projektordner trennt die Datenprofile nicht automatisch.

| Schlüssel | Bedeutung |
| --- | --- |
| `addressDirectory` | Standardordner beim Start |
| `labelCssPath` | Dateipfad der voreingestellten Etiketten-CSS |
| `hintMode` | `always`, `auto` oder `never`. Ohne Angabe gilt `auto`. |
| `payloadConfig.categories` | Liste aus numerischem `value`, `label` und optionalem `hidden` |
| `payloadConfig.switches` | Liste aus textlichem `value`, `label` und optionalem `hidden` |
| `printStyles` | Zusätzliche Verknüpfungen mit `name`, `path` und `kind`. Der Typ ist `labels` oder `list`. |

Ohne eigene Konfiguration gelten die Vorgaben aus [src/shared/payload.ts](src/shared/payload.ts). Die Einstellungen speichern Pfade und Beschriftungen. Sie enthalten keine Kopien der verknüpften Dateien. Bei fehlender oder nicht lesbarer Einstellungsdatei startet die App mit leeren Pfaden. Sicherungen sollten vor dem Festlegen eines neuen Ordners geprüft werden.

## Entwicklung und Tests

### Voraussetzungen und Start

Verwenden Sie für die Windows-Entwicklung Node.js 24 LTS mit npm und eine lokale Arbeitskopie des Projekts. Das im Lockfile festgelegte Electron-Paket verlangt mindestens Node.js 22.12.0. Öffnen Sie PowerShell im Projektverzeichnis mit `package.json`. Für die Installation ist der Download von npm-Paketen und der Electron-Laufzeit erforderlich.

```powershell
node --version
npm --version
npm ci
npm run dev
```

`npm ci` installiert die Abhängigkeiten aus `package-lock.json` und ersetzt einen vorhandenen `node_modules`-Ordner. `npm run dev` startet Vite auf `127.0.0.1:5173` und nach dessen Bereitschaft Electron. Das Terminal bleibt während der Entwicklung geöffnet. Beenden Sie die laufenden Prozesse mit Strg+C. `npm start` ist ein Alias für `npm run dev`.

### Befehle

| Befehl | Zweck |
| --- | --- |
| `npx tsc --noEmit` | TypeScript separat prüfen |
| `npm test` | Vitest einschließlich Electron-Integrationstest ausführen |
| `npm run build` | Renderer mit Vite nach `dist/renderer/` bauen |
| `npx electron .` | Gebauten Stand ohne Entwicklungsserver öffnen, sofern `VITE_DEV_SERVER_URL` nicht gesetzt ist |
| `npm run preview` | Renderer-Build im Browser bereitstellen. Electron-Funktionen erfordern den Desktop-Prozess. |
| `npm run package` | Renderer bauen und die App über Electron Forge paketieren |
| `npm run make` | Renderer bauen, App paketieren und die konfigurierten Installationsartefakte erzeugen |

### Qualitätssicherung

Die Tests in [src/tests](src/tests) prüfen Adresslogik, Dateispeicher, konfigurierbare Felder, Dashboard-Gruppen, Exportformate, Redux und IPC-Ergebnisse. Der Integrationstest startet einen echten Electron-Prozess und kontrolliert die Methoden der Preload-Schnittstelle. Er benötigt eine funktionierende grafische Laufzeitumgebung mit den erforderlichen Systembibliotheken und Sandbox-Berechtigungen.

Für einen manuellen Funktionstest verwenden Sie einen getrennten Testbestand.

1. Speichern Sie einen Nachnamen, ergänzen Sie die Adresse nach erneutem Laden und kontrollieren Sie ID und Dateiname. Testen Sie auch eine zweite gleichnamige Person.
2. Lassen Sie den Nachnamen leer, versuchen Sie zu speichern, korrigieren Sie das Feld und wechseln Sie den Datensatz. Prüfen Sie auch „Abbrechen“ und „Verwerfen“.
3. Legen Sie eine eigene Kategorie und einen Schalter an. Speichern Sie eine Zuordnung, benennen Sie beide um und kontrollieren Sie sie nach dem Neustart.
4. Prüfen Sie die Dashboard-Zahlen mit einer unvollständigen Adresse und einer ungültigen JSON-Datei. Korrigieren Sie einen Eintrag und laden Sie den Ordner neu.
5. Vergleichen Sie die gefilterte Trefferzahl mit Vorschau, HTML und CSV. Testen Sie eine eigene CSS-Datei, eine mehrseitige Liste und einen Probeausdruck auf dem Zielgerät.

## Architektur

| Bereich | Verantwortung |
| --- | --- |
| [electron/main.cjs](electron/main.cjs) | Fenster, Betriebssystemdialoge, Einstellungen, Dateizugriff, Ausgabe und IPC-Handler |
| [electron/preload.cjs](electron/preload.cjs) | Stellt die definierten Methoden über `window.lopsta` bereit und prüft das Antwortformat |
| [electron/ipcResults.cjs](electron/ipcResults.cjs) | Fehlercodes, Schweregrade und Ergebnisse für Erfolg, Abbruch oder Fehler |
| [electron/addressStore.cjs](electron/addressStore.cjs) | Dateinamen, Prüfung, Lesen, Schreiben und Löschen von Adressdateien |
| [src/renderer/App.tsx](src/renderer/App.tsx) | React-Router mit Hash-Navigation, Startdaten und Dialog zur Ordnerwahl |
| [src/renderer/features/addressesSlice.ts](src/renderer/features/addressesSlice.ts) | Redux Toolkit für Bestand, Quelle, Entwurf, Suche, Einstellungen, Meldungen und asynchrone Aktionen |
| [src/renderer/components](src/renderer/components) | Seitenrahmen, Navigation, Bestätigungen, Konfiguration und Ersteinrichtung |
| [src/renderer/pages](src/renderer/pages) | Home (`/`), Dashboard (`/dashboard`), Bearbeiten (`/edit`), Drucken (`/labels`) und Einstellungen (`/settings`) |
| [src/renderer/services](src/renderer/services) | Schnittstellenprüfung, Etiketten-HTML, Layoutmessung, Adresslisten und CSV |
| [src/shared](src/shared) | Adressmodell, Hinweise, Ausgabezeilen, Kategorien, Schalter, Filter und Dashboard-Gruppen |
| [formate](formate) | JSON-Feldvorlage und HTML-/CSS-Beispiele. Den Druckinhalt erzeugen die Renderer-Dienste. |

Das Hauptfenster startet mit 1000 × 800 Pixeln als Mindestgröße. Die Oberfläche verwendet React, TypeScript, Material UI, Emotion und lokal definierte Iconify-Symbole. Der Hauptprozess öffnet im Entwicklungsmodus die in `VITE_DEV_SERVER_URL` angegebene URL und lädt sonst `dist/renderer/index.html`. Setzen Sie diese Variable ausschließlich für einen vertrauenswürdigen lokalen Entwicklungsserver.

Das Hauptfenster verwendet `contextIsolation: true`, `nodeIntegration: false` und `sandbox: true`. Der Renderer greift über die Preload-Schnittstelle auf die IPC-Handler zu. Die Schnittstelle deckt Einstellungen, Dateiauswahl, Adressoperationen, das Lesen von CSS, HTML- und CSV-Ausgabe, Druck, Vorlagenerzeugung und Schließen ab. Erfolgsantworten enthalten `ok: true` und `data`. Bei Fehlern enthält `error` mindestens Code und Meldung. `canceled: true` kennzeichnet einen Abbruch.

Das Dashboard ermittelt die Bogenkapazität in einem isolierten Messrahmen. Die Druckseite rendert die generierte Ausgabe in einem `iframe` mit `srcDoc`. Der Hauptprozess lädt dasselbe HTML als Daten-URL in ein verborgenes Fenster und öffnet über `webContents.print` den Systemdruckdialog.

## Windows-Pakete

Die [Forge-Konfiguration](forge.config.cjs) verwendet ASAR und den Squirrel-Maker für Windows. Das Verzeichnis `assets/` ist in [.gitignore](.gitignore) ausgeschlossen. Stellen Sie lokal benötigte Dateien vor dem Build im Projektstamm bereit.

| Pfad | Verwendung |
| --- | --- |
| `assets/moleskin__001.png` | Optionales Bild auf Home. Ohne Datei entfällt das Bild. |
| `assets/Lizenz__001.md` | Lokaler Lizenztext für Home. Ohne Datei erscheint ein Hinweis. |
| `assets/lopsta.ico` | Fenster-, Programm- und Setup-Symbol |
| `assets/squirell__spalshscreen.gif` | Squirrel-Ladebild. Die Schreibweise muss exakt der Forge-Konfiguration entsprechen. |

Für den Windows-Installer müssen die in Forge referenzierten Bilddateien vorhanden sein. Erstellen Sie das Paket auf dem Windows-Zielsystem mit `npm run package` oder direkt den Installer mit `npm run make`. Die Ausgabe liegt unter `out/`, bei Windows x64 üblicherweise unter `out/make/squirrel.windows/x64/`. Die Setup-Datei heißt `lopsta-rouwkaartSetup.exe`.

Prüfen Sie vor der Weitergabe das Paket auf enthaltene Dateien. Verwahren Sie private Adressen, eigene Exporte und Sicherungen außerhalb des Projektordners. Testen Sie Installation, ersten Start, Dateizugriff, Druck und Deinstallation mit Testdaten.

## Lizenz und Eigenverantwortung

lopsta-rouwkaart wird als experimentelle Testsoftware bereitgestellt. Prüfen Sie vor dem produktiven Einsatz die Eignung für Ihren Zweck, die Sicherheitsanforderungen, die Sicherung Ihrer Daten und die Richtigkeit der erzeugten Ausgaben. Beachten Sie die mit der Anwendung bereitgestellten Lizenzhinweise unter **Home**.

Für lopsta-rouwkaart wird keine Gewährleistung übernommen. Die Nutzung erfolgt auf eigenes Risiko. Eine Haftung für Schäden, Folgeschäden, Datenverluste, fehlerhafte Ausgaben oder sonstige Nachteile aus Nutzung oder Nichtnutzung der Software wird ausgeschlossen, soweit dies rechtlich zulässig ist.
