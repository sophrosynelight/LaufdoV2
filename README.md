# Laufdo

Trainingstagebuch für FIT-Dateien. Läuft im Browser, auch ohne Internet. Alle Trainingsdaten bleiben auf dem eigenen Gerät. In diesem Ordner sind nur Programmdateien.

## Auf GitHub Pages veröffentlichen

Einmalig, am besten am Computer.

1. Auf github.com ein kostenloses Konto erstellen. Der Benutzername erscheint später in der Adresse.
2. Oben rechts auf **+** und **New repository**. Name: `laufdo`. Sichtbarkeit: **Public**. Dann **Create repository**.
3. Auf der neuen Seite den Link **uploading an existing file** wählen.
4. Dieses ZIP entpacken und alle 11 Dateien daraus ins Browserfenster ziehen, die Dateien selbst und nicht den Ordner. Unten **Commit changes** wählen.
5. **Settings**, links **Pages**. Bei «Source» **Deploy from a branch** wählen, bei «Branch» **main** und **/ (root)**, dann **Save**.
6. Einige Minuten warten. Die Adresse lautet `https://BENUTZERNAME.github.io/laufdo/`. Nur über diese Adresse lässt sich die App installieren.

Zum Ausprobieren geht auch ein Doppelklick auf `index.html`. Dann fehlt aber die Installation, und die Daten sind von der Webadresse getrennt.

Trainings-Backups gehören nie in diesen Ordner auf GitHub: Er ist öffentlich.

## Installieren

- **Android:** Adresse in Chrome öffnen, Menü mit den drei Punkten, «Zum Startbildschirm hinzufügen» oder «App installieren».
- **Windows:** Adresse in Edge oder Chrome öffnen, Installationssymbol rechts in der Adresszeile.
- **Ubuntu:** gleich wie Windows, mit Chrome oder Chromium. In Firefox läuft die App als normale Webseite.

Danach auf jedem Gerät unter «Daten» das Backup einlesen.

## Mehrere Geräte abgleichen

1. Gerät A: Backup erstellen und in die Cloud legen.
2. Gerät B: Backup einlesen, «Zusammenführen». Danach auf B ein Backup erstellen.
3. Gerät A: das Backup von B einlesen, «Zusammenführen».

## Neue Version einspielen

Neue Dateien im Repository über **Add file**, **Upload files** hochladen und die alten damit überschreiben. Die App meldet die neue Version selbst. Die Trainingsdaten bleiben erhalten. Zur Sicherheit vorher ein Backup machen.

Wichtig: Die Daten gehören zur Adresse. Wer die App an eine andere Adresse zügelt, braucht ein Backup, um die Daten mitzunehmen.

Steht dauerhaft «Wird geladen …», fehlt meist `laufdo.js` auf der Webseite, oder der Browser zeigt noch die alte Version: mit Ctrl und F5 neu laden.

## Karte offline nutzen

Die Landeskarte von swisstopo geht auch ohne Internet. Unter «Daten», «Karte» lädst du die ganze Schweiz in der gewählten Genauigkeit, dazu auf Wunsch sehr feine Karten rund um deine Routen. Mit «Nur gespeicherte Karten nutzen» fragt die App beim Ansehen keinen Server mehr. Die Karten sind nicht Teil des Backups, lade sie auf jedem Gerät einmal.

OpenStreetMap für Routen im Ausland braucht Internet, die Webadresse oder die Android-App und deine Zustimmung. Fehlt der Kartenhintergrund, steht der Grund unter der Karte.

## Orte

Unter jeder Aktivität steht, wo sie begann und endete. Die App bestimmt den Ort auf dem Gerät, mit einem eingebauten Ortsverzeichnis. Dafür werden keine Positionen versendet. Unter «Daten», «Orte» lässt sich das einschränken oder ausschalten, und der eigene Wohnort kann als «Zuhause» erscheinen.

## Karten und Schrift

Karten: © swisstopo, swisstopo.admin.ch. © OpenStreetMap-Mitwirkende, openstreetmap.org/copyright. Orte: amtliches Ortschaftenverzeichnis, © swisstopo. Städte ausserhalb der Schweiz: Natural Earth, gemeinfrei. Schrift: Roboto, siehe Schrift-Lizenz.txt.
