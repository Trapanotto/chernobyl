# Tschernobyl · Block 4 und Prypjat

[Rundgang auf GitHub Pages starten](https://trapanotto.github.io/chernobyl/) und ins Bild klicken. Für den Offline-Betrieb [Block-04.html herunterladen](https://github.com/Trapanotto/chernobyl/releases/latest/download/Block-04.html) und lokal im Browser öffnen. Die einzelne Datei enthält die Engine, Geometrie, Beschriftungen und Texturen. Sie kann auf einen anderen Rechner kopiert werden. Benötigt wird ein Browser mit WebGL2, aktiviertem Hardware-Rendering und der Erweiterung `EXT_color_buffer_float`. Die Steuerung funktioniert mit Tastatur und Maus oder per Touch. Für die verlustfreie Dekomprimierung des Himmels in der Offline-Datei muss der Browser auch `DecompressionStream` unterstützen. Getestet wurde mit Microsoft Edge und einer GeForce RTX 3080.

**Kompaktversion** · [Block-04-Kompakt.html](https://github.com/Trapanotto/chernobyl/releases/latest/download/Block-04-Kompakt.html) enthält dieselben Orte, Zeitstände und Funktionen. Die aktuellen Dateien im Ordner [dist](dist/) belegen rund 9,4 MiB für die Kompaktversion und 46,9 MiB für die Vollversion. In der Kompaktversion haben Texturen und Himmel die halbe Kantenlänge. Beide Versionen speichern ihr jeweiliges Himmelspanorama verlustfrei. Das spart Speicher, feine Oberflächendetails sind aus der Nähe weniger scharf. Beide Dateien funktionieren einzeln ohne Internet. Die Steuerung richtet sich in beiden Varianten nach dem Gerät. Für den lokalen Server lädt `?compact` die kleineren Texturen auch mit Maus und Tastatur.

**Schnellstart** · Sobald **Erkunden** erscheint, kannst du losgehen. Alle Webprofile einschließlich HD starten mit demselben rund 69 KiB großen Vorschaupaket für Texturen und Himmel. Im Web-Build beginnt der Browser bereits während des Programmdownloads mit der Shader-Kompilierung. Während das Spiel die 3D-Szene aufbaut, lädt es nach Möglichkeit schon die Farbtexturen. Im Freien bekommen die Blätter früh mehr Details. Mit aktiviertem Datensparen beginnt das Nachladen erst nach dem ersten spielbaren Bild. Meldet der Browser beim Nachladen eines Texturpakets einen Verbindungsabbruch und ist das Gerät offline, bleibt die Vorschau spielbar. Sobald der Browser wieder online ist, versucht das Spiel einmal, das Paket erneut zu laden. Die Schärfe kannst du unter **Kamera & Licht** anpassen, auch in den beiden Offline-Versionen.

**Meine Orte** öffnest du mit **9** oder über den gleichnamigen Knopf. Der Rundgang speichert alle fünf Sekunden und beim Verlassen der Seite, sobald die Position stabil ist. Öffne die [Startseite](https://trapanotto.github.io/chernobyl/) ohne Ortslink zum Fortsetzen. Ein direkter Link hat Vorrang. Spielstand, Türstellungen, Besuche und Favoriten bleiben im jeweiligen Browserprofil. Bei gesperrtem Speicher stehen die Orte nur während der Sitzung zur Verfügung. Das Löschen der Websitedaten entfernt die gespeicherten Daten.

- Mit **Merken** speicherst du bis zu 100 Orte einschließlich eigener Pins. **Link kopieren** teilt Position, Blickrichtung, Zeitstand und Flugmodus. Eigene Namen und Listen bleiben privat.
- In Prypjat im Freien öffnet **J** den Stadtplan. Wähle **Pin setzen**, klicke auf einen Ort und gib ihm einen Namen. Über **Ziel** kannst du dich dorthin führen lassen. Besuchte Gebäude sind farbig markiert und tragen in der Gebäudesuche (**U**) ein Häkchen.
- Unter **Meine Orte** kannst du automatisches Speichern ausschalten, Spielstand, Besuche und Suchverlauf löschen, Vollbild umschalten und Tasten neu belegen. Standard-Gamepads steuern Bewegung und Blick mit den beiden Sticks. Die Tastenübersicht steht im Menü.
- Auf der Website lädt **Offline sichern** die Kompaktversion einmalig in den Browserspeicher. Öffne danach dieselbe Startseite auch ohne Verbindung. Nach einem Update wähle **Offline aktualisieren**. Die Installation als App hängt vom Browser ab. Der Browser kann den Offline-Speicher bei Platzmangel freigeben.

**Texturen und Leistung** · Der [automatische Webstart](https://trapanotto.github.io/chernobyl/) verwendet zunächst kleine Texturen. Auf geeigneten Desktop-Geräten lädt er größere Farbkarten für Oberflächen in der Nähe nach. Auf Mobilgeräten, bei aktiviertem Datensparen oder erkennbar schwacher Verbindung bleibt er kompakt. Unter **Kamera & Licht** (I) kannst du [Kompakt](https://trapanotto.github.io/chernobyl/?compact) oder [HD](https://trapanotto.github.io/chernobyl/?hd) erzwingen. Der Wechsel der Texturen startet den aktuellen Link neu. Gehposition und offene Türen gehen dabei verloren.

**Bildschärfe** · Unter **Kamera & Licht** siehst du die aktuelle Renderauflösung in Pixeln. Der Regler **Bildschärfe** verändert den Kantenkontrast im laufenden Bild. 100 % behält die bisherige Anpassung an dein Gerät bei. 0 % schaltet das Nachschärfen aus. Die Einstellung bleibt beim nächsten Besuch erhalten. Für mehr echte Bilddetails kannst du die **Renderauflösung** erhöhen, wenn das Spiel flüssig läuft.

**Integrierte Grafik** · [Zentralplatz mit iGPU starten](https://trapanotto.github.io/chernobyl/?igpu=1#zentrum-2019) oder mit **I → iGPU** auswählen. Das Profil behält den Auflösungsregler und die Kantenglättung bei. Es vereinfacht Pflanzen und Dunst und deaktiviert die nachträgliche Berechnung von indirektem Licht, Spiegelungen im Bildraum und Bewegungsunschärfe. Beim Webstart lädt iGPU zunächst ein Vorschaupaket für Texturen und Himmel. Nach dem ersten spielbaren Bild folgen die größeren Texturpakete und die dekorativen Details der Straßen in Prypjat. Die Auswahl HD lädt direkt die großen Texturen. Der Direktlink wählt das Profil beim Öffnen aus. Mit der Wahl eines Detailgrads verschwindet der Startparameter.

**Sparen** · Der zusätzliche Detailgrad verringert die Renderauflösung, begrenzt den Szenenspeicher und deaktiviert aufwendige Spiegelungen und Bewegungsunschärfe. Wenn du ihn gespeichert hast, verwendet der nächste Start auch einen kleineren Beschriftungsatlas. Mit **Auto** und **Zurücksetzen** kannst du die Standardwerte wiederherstellen.

**Direkte Einstiege** · [Block 4](https://trapanotto.github.io/chernobyl/#block-4) · [Leitwarte 4](https://trapanotto.github.io/chernobyl/#leitwarte) · [Pumpensaal](https://trapanotto.github.io/chernobyl/#pumpensaal) · [Unfallnacht](https://trapanotto.github.io/chernobyl/#unfallnacht) · [Krankenhaus Nr. 126](https://trapanotto.github.io/chernobyl/#notaufnahme) · [Kraftwerksgelände](https://trapanotto.github.io/chernobyl/#gelaende) · [Stadtplan](https://trapanotto.github.io/chernobyl/#stadtplan) · [Riesenrad 1986](https://trapanotto.github.io/chernobyl/#prypjat) · [Riesenrad 2019](https://trapanotto.github.io/chernobyl/#prypjat-2019)

### Fototour und interaktiver Rundgang in Version 1.11

Öffne den [Zeitvergleich in Leitwarte 4](https://trapanotto.github.io/chernobyl/#leitwarte) mit **X**. Unter **Motive** kannst du die **25 Fotomotive** nach Ort filtern und mit **Noch offen** die fehlenden Aufnahmen finden. **Freie Sicht → Lupe** vergrößert beide Jahre gemeinsam bis auf das Vierfache. Mit **Ausschnitt ↓** speicherst du den Vergleich als JPEG.

Für einen geführten Rundgang wähle **0 → Interaktiv**. Zehn Stationen verteilen sich auf fünf Gebäude. **Fortsetzen** führt zur ersten offenen Station, sofern dein Browser den Fortschritt speichern konnte.

- Im Hotel Polissja wechselst du mit **E** zwischen [Teewagen](https://trapanotto.github.io/chernobyl/#samowar) und Speisesaal.
- Am [Sprungbrett](https://trapanotto.github.io/chernobyl/#sprungbrett) führt **E** zum [Stellrad](https://trapanotto.github.io/chernobyl/#stellrad), weiter zur Seitenansicht des Turms und zurück zum Brett. Über **Q → Becken** erreichst du alle drei Ansichten für jedes Datum. Die Schilder mit 3 und 5 Metern zeigen die geschätzten Plattformhöhen im Modell. Das Stellrad und die Führungsschienen sind frei gestaltet.

Im [Lehrbecken](https://trapanotto.github.io/chernobyl/#lehrbecken) führt **E** zu den Möwen, weiter zur Sonne im Fliesenbild und zurück ans Becken.
- An der [Kasse des Energetik](https://trapanotto.github.io/chernobyl/#kasse) öffnet **E** den Saalplan. Wähle einen der drei Schalter und folge der Karte mit **E** zur Sitzreihe. **Q** zeigt im Gang deinen Standort.
- Im [Dienstzimmer von Krankenhaus 126](https://trapanotto.github.io/chernobyl/#dienstzimmer) führt **E** im Jahr 1986 vom Rufsignal zum Zimmer, weiter zum Taster am Bett und zurück. Über **Q** wählst du die Etage. 2019 bleibt die Anzeige dunkel.

Die Ausstattung und die Wege zwischen den Ansichten sind frei gestaltet. Beide HTML-Dateien enthalten den vollständigen Rundgang und funktionieren einzeln offline.

Ein Häkchen markiert besuchte Stationen im Menü **0 → Interaktiv**. Über **9 → Besuche löschen** setzt du ihn zusammen mit den Gebäudebesuchen zurück. Auch nach dem Wechsel zum Projektor, zur Tasse, zur Rezeption, zu Zimmer 106 oder zum Rettungsring findest du mit **0** den nächsten Halt.

### Fotogalerie und Filmtisch in Version 1.10

Die [Fototour](https://trapanotto.github.io/chernobyl/#leitwarte) umfasste in Version 1.10 **20 Motive**. Öffne den Zeitvergleich mit **X**, speichere ein Motiv und wähle **Fotos ansehen**. Mit den Pfeiltasten oder einer Wischgeste blätterst du durch die Galerie. **Zum Ort** bringt dich zum Ausgangspunkt des Motivs.

- In Leitwarte 4 wechselst du mit **E** zwischen [Schichtbuch](https://trapanotto.github.io/chernobyl/#schichtbuch) und Tasse. Vergleiche das Mittelpult an den drei Daten. Die Einträge sind frei gestaltet.
- Im Hotel Polissja führt **E** vom [Nachttisch in Zimmer 414](https://trapanotto.github.io/chernobyl/#reisewecker) zur Rezeption.
- Am [Filmtisch im Energetik](https://trapanotto.github.io/chernobyl/#filmtisch) zeigt **4** in beiden Zeitständen von 1986 die selbst gezeichnete Flussfahrt „Auf dem Prypjat“. Die 96 Einzelbilder lassen sich abspielen oder einzeln betrachten.
- Im [Krankenhaus 126](https://trapanotto.github.io/chernobyl/#dienstzimmer) erreichst du über **Q** die Dienstzimmer auf vier Etagen. Die Rufanzeige führt 1986 mit **E** zum sechsten Zimmer der Etage. Alle 36 Zimmeransichten zeigen jetzt die Betten.
- Im Lasurnyj führt **E** von der [Sitzbank mit Schwimmausrüstung](https://trapanotto.github.io/chernobyl/#sporttasche) zum Rettungsring und zurück.

### Rundgang und Nahansichten in Version 1.9

Über **0 → Interaktiv** erreichst du den Rundgang, der in Version 1.9 mit fünf Stationen begann. Öffne die Stationen erneut, um vor- oder zurückzuspringen.

- In [Leitwarte 4](https://trapanotto.github.io/chernobyl/#schreiber) vergrößerst du mit **E** die Papierstreifen der Kurvenschreiber. Die Kurven sind frei gestaltet.
- Im [Hotel Polissja](https://trapanotto.github.io/chernobyl/#flussbild) führt **E** vom Flussbild zum Schiffsanleger. Mit **Q** kommst du zurück.
- Auf der Bühne des Energetik siehst du [Orgel](https://trapanotto.github.io/chernobyl/#buehnenorgel) und [Schlagzeug](https://trapanotto.github.io/chernobyl/#schlagzeug) aus der Nähe. Mit **E** kehrst du in den Mittelgang zurück.
- Im [Eingriffsraum](https://trapanotto.github.io/chernobyl/#behandlung) schaltest du die OP-Leuchte mit **E**. Über **Q** kannst du den Instrumentenwagen 1986 und 2019 vergleichen.
- Im Lasurnyj hältst du an der [Trainingsuhr](https://trapanotto.github.io/chernobyl/#trainingsuhr) mit **4** Zwischenzeiten fest. Öffne über **Q** den Trainertisch und lies mit **E** die letzten zwölf Abschnitts- und Gesamtzeiten ab.

### Fünf interaktive Orte in Version 1.8

Bei den [Kurvenschreibern](https://trapanotto.github.io/chernobyl/#schreiber) vergrößerst du mit **E** oder per Touch einen der sechs Papierstreifen. Die Kurven sind frei gestaltet. In der [Ansicht von 2019](https://trapanotto.github.io/chernobyl/#schreiber-2019) fehlen zwei Geräte.

Am Eingang der Leitwarte führt **E** vom [Wandtelefon](https://trapanotto.github.io/chernobyl/#wandtelefon) zum [Feuerlöscher](https://trapanotto.github.io/chernobyl/#feuerloescher), weiter zum [Aktenregal](https://trapanotto.github.io/chernobyl/#aktenregal) und zurück. Über **Q → Leitwarte & Turbinen** wählst du das Datum. Im Modell von 2019 sind vom Telefon noch die Halterung und ein Stück Kabel zu sehen. Ausstattung und Position sind frei gestaltet.

Am [Plantisch der Leitwarte](https://trapanotto.github.io/chernobyl/#plantisch) öffnet **E** die Raumskizze. Wähle eines der drei Pulte oder eine der drei Instrumententafeln, lies den Hinweis und wähle den Zeitstand. Über **Quellen** gelangst du zu den Modellangaben. Die Auswahl bleibt beim Zurückwechseln erhalten.

Im Hotel kannst du den [Fernseher](https://trapanotto.github.io/chernobyl/#hotelfernseher) umschalten. Im Energetik steuerst du das [Bühnenlicht](https://trapanotto.github.io/chernobyl/#lichtbruecke), im Krankenhaus den [Leuchtkasten](https://trapanotto.github.io/chernobyl/#leuchtkasten) und im Lasurnyj die [Trainingsuhr](https://trapanotto.github.io/chernobyl/#trainingsuhr). Die vier Geräte sind im Zeitstand 2019 außer Betrieb.

### Ortsauswahl und Zeitstände

Drücke **E** direkt am Pult oder Schalter, um die Auswahl zu öffnen. Mit **Q** erreichst du das Quellenfenster auch von anderen Standorten aus. Auf dem Touchscreen tippst du auf den gewünschten Standort. Zimmernummern, Blickrichtungen und Arbeitsunterlagen sind Modellannahmen.

| Einstieg | Auswahl |
| --- | --- |
| [Leitwarte 4](https://trapanotto.github.io/chernobyl/#leitwarte) | Drei Pulte mit Diagrammen, Schichtbuch und Mappen sowie drei Nahansichten der Instrumentenwand |
| [Hotelrezeption](https://trapanotto.github.io/chernobyl/#gaestebuch) | 80 Zimmer auf fünf Etagen |
| [Kasse im Energetik](https://trapanotto.github.io/chernobyl/#kasse) | 20 Sitzreihen mit je drei Blickwinkeln von den Gängen |
| [Krankenhausaufnahme](https://trapanotto.github.io/chernobyl/#empfang) | 36 Krankenzimmer auf vier Etagen |
| [Beckenrand im Lasurnyj](https://trapanotto.github.io/chernobyl/#bahn-3-uhr) | Acht Startblöcke, Sprungturm, Sprungbrett und Stellrad |


**Weitere Einstiege** · [Barboter 012/6](https://trapanotto.github.io/chernobyl/#barboter-1986) · [Separatoren 804/4](https://trapanotto.github.io/chernobyl/#separatoren) · [Filterstation 7001](https://trapanotto.github.io/chernobyl/#filterstation-1986) · [Entgaser 617/4](https://trapanotto.github.io/chernobyl/#deaerator-1986) · [Zuluft 915/4](https://trapanotto.github.io/chernobyl/#zuluft-1986) · [Filterhalle 504/4](https://trapanotto.github.io/chernobyl/#filterhalle-1986) · [Fujiyama 15. OG](https://trapanotto.github.io/chernobyl/#hochhaus) · [Großbäckerei](https://trapanotto.github.io/chernobyl/#brotfabrik) · [Okean](https://trapanotto.github.io/chernobyl/#okean) · [Sportwaren](https://trapanotto.github.io/chernobyl/#sportwaren) · [Stadtdruckerei](https://trapanotto.github.io/chernobyl/#druckerei)

Mit **0** öffnest du jederzeit die **Stationen und Zeitstände** mit **75 kuratierten Einstiegen** (104 gestaltete Gebäude, inkl. Live-Suche & Zeitstand-Filter) vom 25. April 1986 über die Unfallnacht und Evakuierung bis 2019. Der Filter **Interaktiv** führt direkt zu Plantisch, Fernseher, Lichtbrücke, Leuchtkasten und Trainingsuhr. Öffne dort erneut **Stationen** mit **0**, um mit **Weiter** und **Zurück** zwischen den fünf Orten zu wechseln.

In der Stationssuche (**0**) und der Gebäudesuche (**U**) kannst du Begriffe kombinieren, etwa `2019 moebelhaus` oder `312 Mebli`. Die Reihenfolge ist egal. Mit **↓** und **↑** wählst du einen Treffer aus. **Enter** öffnet ihn oder direkt im Suchfeld den ersten Treffer. Im Gebäudeplan durchsucht das zweite Feld alle Etagen des ausgewählten Hauses. Suche zum Beispiel im Hotel Polissja nach `301` oder in der Stadtverwaltung nach `Krisenstab`. Ein Klick auf den Treffer bringt dich direkt in den Raum. **Esc** führt aus der Trefferliste zurück ins Suchfeld und leert dort die Eingabe.

Bei einem Grafikfehler öffnet **Neu laden** die aktuelle Adresse erneut. Verlinkte Stationen bleiben dabei erhalten. Eine frei erlaufene Position wird beim Neustart zurückgesetzt.

[Analyse von Grafik, Bedienung und Leistung](ANALYSE.md)

## Krankenhaus Nr. 126 (МСЧ-126)

[Zufahrt](https://trapanotto.github.io/chernobyl/#krankenhaus) · [Unfallnacht](https://trapanotto.github.io/chernobyl/#notaufnahme) · [Aufnahme](https://trapanotto.github.io/chernobyl/#empfang) · [Sanitärschleuse](https://trapanotto.github.io/chernobyl/#schleuse) · [Poliklinik-Foyer](https://trapanotto.github.io/chernobyl/#klinikfoyer) · [Eingriffsraum](https://trapanotto.github.io/chernobyl/#behandlung) · [Instrumentenwagen](https://trapanotto.github.io/chernobyl/#instrumentenwagen) · [Röntgen](https://trapanotto.github.io/chernobyl/#roentgen) · [Bettenstation](https://trapanotto.github.io/chernobyl/#klinik)

Das Krankenhaus verbindet den eingeschossigen Empfangsbau mit dem fünfgeschossigen Hauptbau über eine begehbare Verbindungstür (**E**). In der Ansicht vom 26. April 1986 stehen zwei Krankenwagen unter dem beleuchteten Vordach `МСЧ-126`; in Aufnahme und Sanitärschleuse liegen Trage, Messkoffer und Einsatzkleidung bereit. **Q** öffnet die [Quellennotizen und Grundriss-Skizze](SOURCES.md#krankenhaus-nr-126-мсч-126-im-detail). Der reale Keller ist im Modell nicht begehbar.

## Café Prypjat & Flusshafen

[Gastraum](https://trapanotto.github.io/chernobyl/#cafe) · [Obergeschoss](https://trapanotto.github.io/chernobyl/#cafegalerie) · [Uferterrasse](https://trapanotto.github.io/chernobyl/#uferpromenade) · [Schiffsanleger](https://trapanotto.github.io/chernobyl/#anleger) · [Flusshafen](https://trapanotto.github.io/chernobyl/#flusshafen)

Am Ufer verbinden Terrasse und ein 28 Meter langer, begehbarer Landungssteg Café Prypjat mit dem Flusshafen. 1986 liegt dort ein weiß-blaues Tragflächenboot (*Raketa*) vor Anker; 2019 ist der Steg verwittert und leer. Im Inneren führen die farbigen Glasfenster durch den zweigeschossigen Gastraum mit Theke und Saftspendern.

## Freizeitpark Prypjat

[Parkweg](https://trapanotto.github.io/chernobyl/#parkweg-2019) · [Riesenrad](https://trapanotto.github.io/chernobyl/#riesenrad-2019) · [Gondel](https://trapanotto.github.io/chernobyl/#gondel) · [Karussell](https://trapanotto.github.io/chernobyl/#karussell-2019) · [Bootsschaukeln](https://trapanotto.github.io/chernobyl/#schaukeln-2019) · [Autoscooter](https://trapanotto.github.io/chernobyl/#autoscooter-2019) · [Lenkrad](https://trapanotto.github.io/chernobyl/#lenkrad)

| 25. April 1986 | 2019 |
| --- | --- |
| ![Einstieg am Riesenrad](dist/Gondel.jpg) | ![Gondel mit freiliegendem Dachring](dist/Gondel-2019.jpg) |
| ![Fahrfläche mit Stromnetz](dist/Autoscooter.jpg) | ![Autoscooter mit offenem Dachstuhl](dist/Autoscooter-2019.jpg) |

**E** setzt dich am Ende der Treppe in die unterste Gondel oder auf der Fahrfläche in den Wagen vor dir. Mit der Maus kannst du dich umsehen. **X** vergleicht beide Jahre vom selben Sitz aus. Mit **E** oder **WASD** steigst du wieder aus. Die Fahrgeschäfte bleiben in allen Zeitständen stehen.

**Q** öffnet die [Maßskizze mit neun Sprungzielen](dist/Freizeitpark-Quellen.jpg), **M** den Stadtplan. Die [Quellennotizen](SOURCES.md#freizeitpark-prypjat) erklären den Unterschied zwischen fotografischen Befunden, heutigen Kartenmaßen und geschätzten Details.

## Kulturpalast Energetik am Zentralplatz

An der [Kasse](https://trapanotto.github.io/chernobyl/#kasse) öffnet **E** den Saalplan. Wähle eine der 20 Reihen und den linken, mittleren oder rechten Gang. Von [Reihe 6 im Mittelgang](https://trapanotto.github.io/chernobyl/#saal-6-mitte) aus siehst du die Bühne mit Schlagzeug, elektrischer Orgel und Verstärker. Schau dir die [Orgel](https://trapanotto.github.io/chernobyl/#buehnenorgel) und das [Schlagzeug](https://trapanotto.github.io/chernobyl/#schlagzeug) aus Sicht der Musiker an. **E** bringt dich in den Mittelgang zurück. Über **Q** kommst du zum [Vorführraum](https://trapanotto.github.io/chernobyl/#filmraum) mit zwei Projektoren. Sobald du im Gang stehst, zeigt **Q** deine Reihe und markiert deinen Standort im Saalplan.

Über **Kasse 1–3** im Saalplan kommst du direkt an die Schalter. Dort bringt dich **E** in Reihe 3 am linken Gang, Reihe 8 in der Mitte oder Reihe 16 rechts. Die nummerierten Karten sind frei gestaltet. Im Modell von 2019 fehlen sie, die Wege bleiben verfügbar.

[Platzansicht 1986](https://trapanotto.github.io/chernobyl/#kulturpalast) · [Platzansicht 2019](https://trapanotto.github.io/chernobyl/#kulturpalast-2019) · [Zeitungskiosk](https://trapanotto.github.io/chernobyl/#kioske) · [Freitreppe](https://trapanotto.github.io/chernobyl/#palastportal) · [Foyer](https://trapanotto.github.io/chernobyl/#palastfoyer) · [Kasse](https://trapanotto.github.io/chernobyl/#kasse) · [Zuschauersaal](https://trapanotto.github.io/chernobyl/#energetik)

Vom [Fotostandpunkt](https://trapanotto.github.io/chernobyl/#kulturpalast) führt der Weg geradeaus über den Platz und die Freitreppe zum Eingang. **C** wechselt zum normalen Blickfeld. Mit **E** trittst du ein. Die Kasse liegt links im Foyer. **Q** öffnet den [Vergleich mit den Quellen](dist/Energetik-Quellen.jpg). Die zehn Ziele am unteren Rand führen direkt zu den Standorten im Modell. Mit **U** siehst du den [Etagenplan](dist/Palastplan.jpg) und kannst einzelne Räume wählen.

Im Modell hat das Haus **40 Bereiche auf drei Ebenen**. Die Raumverteilung ist eine [Interpretation anhand von Fotos und heutigen Kartendaten](SOURCES.md#kulturpalast-energetik-im-detail). **X** vergleicht zwei Zeitstände am selben Standort.

| April 1986 im Modell | 2019 im Modell |
| --- | --- |
| [![Platzfassade](dist/Kulturpalast.jpg)](https://trapanotto.github.io/chernobyl/#kulturpalast) | [![Bewuchs und fehlende Fenster](dist/Kulturpalast-2019.jpg)](https://trapanotto.github.io/chernobyl/#kulturpalast-2019) |
| [![Haupttreppe](dist/Palastfoyer.jpg)](https://trapanotto.github.io/chernobyl/#palastfoyer) | [![Foyer 2019](dist/Palastfoyer-2019.jpg)](https://trapanotto.github.io/chernobyl/#palastfoyer-2019) |
| [![Bühne vom Mittelgang](dist/Energetik.jpg)](https://trapanotto.github.io/chernobyl/#energetik) | [![Abgebaute Bestuhlung](dist/Energetik-2019.jpg)](https://trapanotto.github.io/chernobyl/#energetik-2019) |
| [![Tanzsaal](dist/Tanzsaal.jpg)](https://trapanotto.github.io/chernobyl/#tanzsaal) | [![Tanzsaal 2019](dist/Tanzsaal-2019.jpg)](https://trapanotto.github.io/chernobyl/#tanzsaal-2019) |
| [![Sporthalle](dist/Sporthalle.jpg)](https://trapanotto.github.io/chernobyl/#sporthalle) | [![Beschädigter Hallenboden](dist/Sporthalle-2019.jpg)](https://trapanotto.github.io/chernobyl/#sporthalle-2019) |

[Sporttribüne](https://trapanotto.github.io/chernobyl/#tribuene) · [Kleinbecken](https://trapanotto.github.io/chernobyl/#kleinbecken) · [Boxraum](https://trapanotto.github.io/chernobyl/#boxen) · [Bibliothek](https://trapanotto.github.io/chernobyl/#bibliothek)

## Zentralplatz und Hotel Polissja

Im [Speisesaal](https://trapanotto.github.io/chernobyl/#restaurant) wechselst du mit **E** zwischen Mittelgang und [Teewagen am Fenster](https://trapanotto.github.io/chernobyl/#samowar). Mit **X** vergleichst du den Messingsamowar und das Teeservice von 1986 mit dem leeren Wagen im Modell von 2019. Die Einrichtung ist frei gestaltet.

An der [Rezeption](https://trapanotto.github.io/chernobyl/#gaestebuch) öffnest du mit **E** die Zimmerwahl. Im Hotel erreichst du sie auch über **Q**. Wähle eine der fünf Etagen und ein Zimmer auf der Platz- oder Rückseite. Alle 80 Modellzimmer haben eigene Links, zum Beispiel [Zimmer 516](https://trapanotto.github.io/chernobyl/#zimmer-516) und [Zimmer 516 im Jahr 2019](https://trapanotto.github.io/chernobyl/#zimmer-516-2019).

[Platz 1986](https://trapanotto.github.io/chernobyl/#hotelplatz) · [Platz 2019](https://trapanotto.github.io/chernobyl/#hotelplatz-2019) · [Kolonnade](https://trapanotto.github.io/chernobyl/#kolonnade) · [Rezeption](https://trapanotto.github.io/chernobyl/#polissja) · [Speisesaal](https://trapanotto.github.io/chernobyl/#restaurant) · [Flur](https://trapanotto.github.io/chernobyl/#hotelflur) · [Zimmer 414](https://trapanotto.github.io/chernobyl/#hotelzimmer) · [Flussbild und Sprung zum Anleger mit E](https://trapanotto.github.io/chernobyl/#flussbild) · [Dachterrasse 1986](https://trapanotto.github.io/chernobyl/#dachterrasse) · [Dachterrasse 2019](https://trapanotto.github.io/chernobyl/#dachterrasse-2019)

Die Platzansicht beginnt mit 1,8-facher Vergrößerung. Mit **C** wechselst du ins normale Blickfeld. Geh durch die Kolonnade zum Eingang und drücke **E**. An der Rezeption öffnet **E** die Hotelgeschichte mit sechs Zielorten. Über die Treppe kommst du bis auf die Dachterrasse. **U** zeigt die Etagen und Zimmer. Mit **X** vergleichst du 1986 und 2019 vom selben Standort.

**Q** zeigt im Hotel und am Platz eine gezeichnete Fassadenansicht mit öffentlichen Quellen. Die fünf Reihen großer Fenster sind auf Fotos erkennbar. Die Verteilung der 80 Modellzimmer, die Höhen und die Einrichtung sind [begründete Annahmen](SOURCES.md#hotel-polissja-im-detail).

[![Zeitvergleich am Zentralplatz](dist/Hotel-Vergleich.jpg)](https://trapanotto.github.io/chernobyl/#hotelplatz)

| April 1986 im Modell | 2019 im Modell |
| --- | --- |
| ![Platz mit Kolonnade](dist/Hotelplatz.jpg) | ![Bewuchs vor dem Hotel](dist/Hotelplatz-2019.jpg) |
| ![Zimmer 414](dist/Hotelzimmer.jpg) | ![Verlassenes Gästezimmer](dist/Hotelzimmer-2019.jpg) |
| ![Ausblick von der Dachterrasse](dist/Dachterrasse.jpg) | ![Dachterrasse über den Baumkronen](dist/Dachterrasse-2019.jpg) |

[Rezeption](dist/Polissja.jpg) · [Speisesaal](dist/Hotelrestaurant.jpg) · [Etagenplan](dist/Zimmerplan.jpg) · [Fassade und Belege](dist/Hotelquellen.jpg)

## Lasurnyj und die Quellenansicht

Im [Lehrbecken](https://trapanotto.github.io/chernobyl/#lehrbecken) führt **E** zu den Möwen im Fliesenbild, weiter zur Sonne und zurück zum Beckenrand. Unter **Q → Nebenräume** kannst du beide Nahansichten direkt für alle drei Zeitstände wählen. Das Fliesenbild, die Tauchreifen und die Schwimmleine sind frei gestaltete Modelldetails.

[Am Beckenrand starten](https://trapanotto.github.io/chernobyl/#schwimmbad) · [Galerie](https://trapanotto.github.io/chernobyl/#badegalerie) · [Lehrbecken](https://trapanotto.github.io/chernobyl/#lehrbecken) · [Am Sprungturm](https://trapanotto.github.io/chernobyl/#sprungturm) · [Fotoblick 2019](https://trapanotto.github.io/chernobyl/#fensterfront-2019)

Mit **Q** öffnest du die Quellenansicht. Sie zeigt einen Längsschnitt des Beckens und trennt veröffentlichte Angaben von geschätzten Maßen. Über die Reiter gelangst du zu weiteren Räumen, zum Kulturpalast und ins Café. Am Sprungturm und unter der Uhr kannst du die Angaben auch mit **E** aufrufen, wenn du zum Objekt blickst. Die Quellenlinks benötigen Internet. Texte und Zeichnung funktionieren offline.

| [Modellgrundriss](dist/Lasurnyj-Plan.jpg) | [Öffentliche Angaben und Annahmen](SOURCES.md#lasurnyj-im-detail) |
| --- | --- |
| ![Beide Becken im Erdgeschoss](dist/Lasurnyj-Plan.jpg) | ![Schnitt des Schwimmbeckens](dist/Quellen.jpg) |
| ![Blick von der Galerie](dist/Badegalerie.jpg) | ![Lehrschwimmbecken](dist/Lehrbecken.jpg) |

## Wetter und Licht

Am [Zentralplatz](https://trapanotto.github.io/chernobyl/#zentrum) kannst du mit **Z** zwischen **Trocken**, **Regen**, **Wechselnd**, **Nebel** und **Böen** umschalten. Unter **I** wählst du das Wetter direkt und siehst Windstärke und Bodennässe. Bei wechselndem Wetter folgen auf Frühnebel ein Schauer und eine trockene Phase. Das Pflaster bleibt nach dem Regen noch eine Weile nass.

**Lichtwechsel** unter **I** lässt Tag und Nacht in sechs Minuten ineinander übergehen. **L** beendet den Zyklus und schaltet die Beleuchtung manuell um. Für die Unfallnacht und Evakuierung bleibt die Automatik aus, damit du den Wechsel zwischen dem 26. und 27. April selbst bestimmst. Wetter und Licht sind gestalterische Simulationen. Die Prozentwerte sind relative Intensitäten. Der lokale Spielstand speichert die aktuelle Wetterphase.

**Neue Klangwelt** · Der Ton startet beim Erkunden und lässt sich mit **K** umschalten. Die Webversion lädt dafür einmalig rund 1,6 MiB. Beide Offline-Ausgaben enthalten dieselben 51 Klangbausteine. Am [Zentralplatz](https://trapanotto.github.io/chernobyl/#zentrum) hörst du im belebten Prypjat einen eigens komponierten Walzer aus einem Lautsprecher. Im [Pumpensaal](https://trapanotto.github.io/chernobyl/#pumpensaal) kommen die Maschinen aus zwei Richtungen. In der [Unfallnacht](https://trapanotto.github.io/chernobyl/#unfallnacht) sind Feuer, eine entfernte Sirene und das Klicken des Dosimeters zu hören.

 Wind bewegt Baumkronen, Gräser, Wolken und Wasser. Regen und Wind werden in Gebäuden gedämpft. An einer offenen Eingangstür dringen sie stärker nach innen. Schritte klingen auf nassem Pflaster, Erde und Stahl unterschiedlich.

### Ausrüstung am Beckenrand

Unter der Galerie wechselst du mit **E** zwischen der [Sitzbank](https://trapanotto.github.io/chernobyl/#sporttasche) und dem [Rettungsring](https://trapanotto.github.io/chernobyl/#rettungsring). Vergleiche die Sporttasche, die Schwimmbrille und den Spindschlüssel mit der [leeren Bank 2019](https://trapanotto.github.io/chernobyl/#sporttasche-2019). Die Gegenstände sind frei gestaltet.

### Trainingsuhr im Lasurnyj

An der [Trainingsuhr](https://trapanotto.github.io/chernobyl/#trainingsuhr) startest und stoppst du die Messung mit **E**. Mit **4** nimmst du währenddessen eine Zwischenzeit. Die letzte Zwischenzeit bleibt nach dem Stoppen sichtbar. Erneutes Drücken von **E** setzt beide Zeiten zurück. Auf dem Touchscreen verwendest du die beiden Schaltflächen unter der Uhr. Über **Q** wechselst du zum [Trainertisch](https://trapanotto.github.io/chernobyl/#trainertisch) direkt unter der Uhr. Im selben Zeitstand läuft die Messung dabei weiter. Am Tisch öffnest du mit **E** das Trainingsprotokoll mit den letzten zwölf Zwischenzeiten und der Dauer jedes Abschnitts. Beim Zurücksetzen der Uhr wird das Protokoll geleert.

### OP-Leuchte und Leuchtkasten im Krankenhaus

Im [Eingriffsraum](https://trapanotto.github.io/chernobyl/#behandlung) kannst du die sieben Lichtfelder über dem OP-Tisch mit **E** oder per Touch gemeinsam ein- und ausschalten. Über **Q** wechselst du zum [Instrumentenwagen](https://trapanotto.github.io/chernobyl/#instrumentenwagen) und vergleichst die Ausstattung von 1986 mit dem verrosteten Wagen von 2019. In der verlassenen Klinik bleibt die Leuchte aus.

Im [Dienstzimmer des Krankenhauses 126](https://trapanotto.github.io/chernobyl/#dienstzimmer) leuchtet 1986 die sechste Rufanzeige. Mit **E** gelangst du zu Zimmer 106. Über **Q** kannst du die Etage auswählen und das Dienstzimmer oder den Nachttisch in Zimmer 06 der jeweiligen Etage direkt öffnen. Auf den weiteren Etagen führen die Anzeigen zu Zimmer 206, 306 und 406. Mit **E** gelangst du vom Zimmer zum [Ruftaster am Bett](https://trapanotto.github.io/chernobyl/#ruftaster-1) und von dort zurück ins Dienstzimmer derselben Etage. Rufanlage und Stationsbuch sind frei gestaltet. In der Ansicht von 2019 fehlen Telefon und Akten, die Anzeige bleibt dunkel.

Am [Leuchtkasten im Röntgenraum](https://trapanotto.github.io/chernobyl/#leuchtkasten) wechselst du mit **E** oder per Touch zwischen den beiden schematischen Filmen. Die Kontrolllampen zeigen, welche Seite eingeschaltet ist. Du kannst auch beide Seiten gleichzeitig beleuchten oder ausschalten. Im Jahr 2019 fehlen die Filme und das Gerät hat keinen Strom.

### Bühnenlicht im Energetik

Im Vorführraum des Energetik wechselst du mit **E** zwischen dem [Filmtisch](https://trapanotto.github.io/chernobyl/#filmtisch) und dem [Projektor](https://trapanotto.github.io/chernobyl/#projektor). Über **Q** kannst du beide Ansichten für alle drei Zeitstände öffnen. Am Filmtisch öffnest du 1986 mit **4** oder **Film ansehen** die Filmauswahl. Wähle „Auf dem Prypjat“ oder „Das Riesenrad“. Beide frei gezeichneten Szenen haben 96 Einzelbilder. Wähle das Tempo von 0,25× bis 2×. Mit **Wiederholen** läuft der Film in einer Schleife. Mit dem Regler kannst du die Fahrt anhalten und die Aufhängung der Gondeln Bild für Bild verfolgen. Die Ausstattung ist frei gestaltet.

Öffne die [Lichtbrücke](https://trapanotto.github.io/chernobyl/#lichtbruecke) oder die [Bandprobe](https://trapanotto.github.io/chernobyl/#bandprobe). Im Mittelgang wechselst du mit **E** oder per Touch zwischen Warmweiß, Blau und Sololicht. Der Pfeil am unteren Bildrand zeigt vom aktuellen Licht zum nächsten. Die Beleuchtung ist eine Modellannahme und bleibt im Zeitstand 2019 ausgeschaltet.

## Zeitvergleich und Fototour

Öffne die [Schwimmhalle](https://trapanotto.github.io/chernobyl/#schwimmbad) und drücke **X**. Während der Vorbereitung kannst du den Vergleich mit **Esc** oder **Abbrechen** schließen. Mit **Freie Sicht** blendest du die Fototour aus und kannst direkt zwischen **1986**, **Geteilt** und **2019** wechseln. Mit **Abspielen** wandert die Trennlinie zwischen den Jahren hin und her. **Pause** hält den Vergleich an. Du kannst die Linie jederzeit selbst ziehen. Mit **Fototour** holst du die Bildleiste zurück. Ziehe die Trennlinie mit der Maus oder verschiebe sie mit den Pfeiltasten. Beide Bilder verwenden dieselbe Kameraposition und Blickrichtung bei Tageslicht. Links siehst du den 25. April 1986, rechts das Modell von 2019. Mit **X** oder **Esc** kehrst du zu deinem vorherigen Zeitstand zurück.

[![Geteilter Blick auf das Schwimmbecken in zwei Zeitständen](dist/Zeitvergleich.jpg)](https://trapanotto.github.io/chernobyl/#schwimmbad)

Mit **Freie Sicht → Lupe** siehst du denselben Ausschnitt beider Jahre. Wähle eine Vergrößerung von **1,5× bis 4×**. Beim Wechsel der Vergrößerung und beim Drehen des Geräts bleibt der gewählte Bildpunkt möglichst in der Mitte. Ziehe eines der Bilder oder nutze die Pfeiltasten, um beide Ansichten gemeinsam zu verschieben. **Zentrieren** oder **Pos1** bringt dich zur Bildmitte. Im Hochformat steht 1986 oben und 2019 unten. **Ausschnitt ↓** speichert genau diese beiden Bildausschnitte mit Datum und Ortsnamen als gemeinsames JPEG. Die Lupe vergrößert die vorhandene Aufnahme.

Über die Bildleiste kannst du 30 Motive ansteuern. **Motive** zeigt alle Ziele als Übersicht. Wenn ein Motiv den Tastaturfokus hat, wechselst du mit den Pfeiltasten zwischen den Bildern. **Pos1** und **Ende** springen zum ersten und letzten Bild der Auswahl. **Enter** öffnet den Ort. Im Auswahlmenü kannst du die Motive nach Ort filtern. Die Zahlen zeigen, wie viele Aufnahmen du dort schon gesammelt hast. Wähle einen Ort mit gespeicherten Aufnahmen. Mit **Ansehen** blätterst du nur durch die Fotos dieses Ortes. **Zurück** behält den Ortsfilter bei. **Zum Ort** bringt dich zum gezeigten Motiv. Ein Klick auf **Ortsalbum ↓** lädt alle bisherigen Fotos dieses Ortes als ein JPEG herunter. Die ursprünglichen Motivnummern bleiben erhalten. Wähle **Noch offen**, um nur die fehlenden Aufnahmen zu sehen und direkt zum gewünschten Ort zu springen. Die Motive 26 bis 30 zeigen das Wandtelefon, den Schlüssel zu Zimmer 414, die Eintrittskarte am mittleren Schalter, den Ruftaster in Zimmer 106 und die Sonne im Fliesenbild. Deine bisherigen Aufnahmen behalten ihre Plätze. Gehe dort frei umher, suche dir einen Bildausschnitt und drücke **X**. **Ins Album** speichert ein kleines Vorschaubild pro Motiv im lokalen Browserspeicher, sofern dieser verfügbar ist. Mit **Fotos ansehen** öffnest du die Galerie. Wische seitlich oder nutze die Pfeiltasten, um durch deine Aufnahmen zu blättern. **Zum Ort** bringt dich zum Ausgangspunkt des angezeigten Motivs. **Zurück** führt wieder zum offenen Vergleich. **Bild speichern** lädt den gewählten Bildvergleich in Renderauflösung mit Ortsangabe als JPEG herunter. **Album ↓** lädt alle gespeicherten Vorschaubilder als ein gemeinsames JPEG mit Ortsnamen herunter. Die Bilder bleiben auf deinem Gerät.

An der [Hotelrezeption](https://trapanotto.github.io/chernobyl/#zimmerschluessel) liegt 1986 neben der Glocke ein Ersatzschlüssel auf einem roten Tablett. Mit **E** gelangst du zum Nachttisch in Zimmer 414 und mit einem weiteren **E** zurück an die Rezeption. Über **Q → Polissja → Schlüssel** kannst du alle drei Zeitstände vergleichen. 2019 bleiben das beschädigte Tablett, der Sockel der Glocke und die leeren Rahmen der Schlüsselbretter. Diese Details sind frei gestaltet.

In der [Nahansicht des Nachttischs](https://trapanotto.github.io/chernobyl/#reisewecker) siehst du den Reisewecker und den Schlüssel zu Zimmer 414. Mit **E** gelangst du zur Rezeption. Über **Q → Reisewecker** kehrst du zum Nachttisch zurück. Das ausgewählte Datum bleibt erhalten. Die persönlichen Gegenstände und die Uhrzeit sind frei gestaltet.

Probiere auch den [Röhrenfernseher](https://trapanotto.github.io/chernobyl/#fernseher). Auch im [Zimmer 414 des Polissja](https://trapanotto.github.io/chernobyl/#hotelfernseher) steht ein Gerät. Schau darauf und drücke **E** zum Ein- oder Ausschalten. Mit **4** oder der Schaltfläche **Umschalten** wechselst du zwischen Farbbalken, Schwarz-Weiß-Prüfraster und Bildrauschen. Das [Testbild](dist/Fernseher.jpg) und der Ton sind szenische Ergänzungen. 2019 ist das Gerät im Modell stromlos.

## Prypjat von innen

[Gebäude und Etagen durchsuchen](https://trapanotto.github.io/chernobyl/#gebaeude) · [Schwimmhalle](https://trapanotto.github.io/chernobyl/#schwimmbad) · [Kulturpalast Energetik](https://trapanotto.github.io/chernobyl/#energetik) · [Hotel Polissja](https://trapanotto.github.io/chernobyl/#polissja) · [Wohnung](https://trapanotto.github.io/chernobyl/#wohnung) · [Schule](https://trapanotto.github.io/chernobyl/#schule) · [Poliklinik](https://trapanotto.github.io/chernobyl/#klinik) · [Café](https://trapanotto.github.io/chernobyl/#cafe) · [Kino Prometej](https://trapanotto.github.io/chernobyl/#kino) · [Musikschule](https://trapanotto.github.io/chernobyl/#musikschule) · [Feuerwache](https://trapanotto.github.io/chernobyl/#feuerwache) · [Busbahnhof](https://trapanotto.github.io/chernobyl/#wartehalle) · [Postamt](https://trapanotto.github.io/chernobyl/#schalterhalle) · [Kaufhaus](https://trapanotto.github.io/chernobyl/#verkaufshalle) · [Gastronom](https://trapanotto.github.io/chernobyl/#gastronom) · [Apotheke](https://trapanotto.github.io/chernobyl/#apotheke) · [Olympia](https://trapanotto.github.io/chernobyl/#olympia) · [Werk Jupiter](https://trapanotto.github.io/chernobyl/#werkhalle) · [Krisenstab](https://trapanotto.github.io/chernobyl/#krisenstab) · [Awanhard](https://trapanotto.github.io/chernobyl/#awanhard) · [Bahnhof Janow](https://trapanotto.github.io/chernobyl/#bahnhof) · [Kindergarten](https://trapanotto.github.io/chernobyl/#kindergarten) · [Gewächshaus](https://trapanotto.github.io/chernobyl/#gewaechshaus) · [Entbindung](https://trapanotto.github.io/chernobyl/#entbindung) · [Kinderklinik](https://trapanotto.github.io/chernobyl/#kinderklinik)

1. Drücke **J** und klicke auf einen Gebäudeumriss. **U** öffnet direkt das [Gebäudeverzeichnis](dist/Gebaeude.jpg). Suche nach Name, Modellnummer oder einer erfassten Adresse. Wähle rechts eine Etage und klicke im Grundriss auf einen Raum.
2. Für den Weg von der Straße wähle **Draußen vor dem Eingang** und drücke **E**. Das Haus lädt als eigene Szene. **E** öffnet Innentüren und bringt dich an der Ausgangstür zurück auf die Straße. **M** zeigt den Grundriss mit deiner Position. Auf deiner Etage blendest du mit **Zum Ausgang**, **Zur Treppe** oder **Zur Etagenwahl** den Weg durch die Türen ein. Die gestrichelte Linie berücksichtigt keine Möbel.
3. Gehe über die Treppe oder wähle mit **U** direkt ein Geschoss. Mit **1**, **2** und **3** vergleichst du die Zeitstände vom selben Standort. Mit **Y** schaltest du die Taschenlampe ein, mit **F** den Flugmodus.

Das Stadtmodell enthält 702 geschlossene Gebäudeumrisse mit insgesamt 1.967 begehbaren Modelletagen einschließlich der Dachterrasse des Hotels. In 257 der 261 mehrgeschossigen Umrisse gibt es begehbare Treppen. Bei vier schmalen Verbindungsbauten erfolgt der Etagenwechsel über den Plan. Die übrigen 53 Umrisse im Kartenausschnitt sind offene Überdachungen und ein Durchgang.

**Historische Einordnung** · Die Außenkonturen stammen aus heutigen Kartendaten. Raumfolgen, Wohnungseinteilungen, Möbel und Schäden sind größtenteils automatisch erzeugte Annäherungen. Die [Quellen und Modellgrenzen](SOURCES.md#innenräume-in-prypjat) erläutern die konkret belegten Details.

| [Lasurnyj im Modell von 1986](https://trapanotto.github.io/chernobyl/#schwimmbad) | [Derselbe Blick 2019](https://trapanotto.github.io/chernobyl/#schwimmbad-2019) |
| --- | --- |
| ![Große Schwimmhalle mit Sprungturm](dist/Schwimmhalle.jpg) | ![Leeres Schwimmbecken](dist/Schwimmhalle-2019.jpg) |
| ![Kulturpalast Energetik](dist/Energetik.jpg) | ![Rezeption im Hotel Polissja](dist/Polissja.jpg) |
| [![Wohnzimmer](dist/Wohnung.jpg)](dist/Wohnung-2019.jpg) | ![Klassenzimmer](dist/Schule.jpg) |
| ![Café Prypjat](dist/Cafe.jpg) | ![Krankenzimmer](dist/Poliklinik.jpg) |

## Orientierung

**Richtung und Abbiegehinweise** · Der türkise Pfeil unter der Minikarte zeigt relativ zu deiner Blickrichtung zum nächsten Wegpunkt. In Gebäuden siehst du zusätzlich die Entfernung zur nächsten Tür oder zum Durchgang. Draußen kündigt die Anzeige deutliche Kurven bis zu 40 Meter im Voraus an. Links und rechts beziehen sich auf den Verlauf des Fußwegs. Bei „Luftlinie“ weist der Pfeil direkt auf das Ziel.

**Von Haus zu Haus** · Du kannst schon im Hotelzimmer mit **U** den Kulturpalast Energetik suchen und dort über **Raum als Ziel** den Lesesaal auswählen. Die Minikarte zeigt zuerst den Weg zur Treppe und im Erdgeschoss zum Ausgang. Sobald du auf die Straße trittst, übernimmt der Stadtplan die Wegführung. Betrittst du unterwegs ein anderes Gebäude, führt dich die Minikarte wieder zum Ausgang. Mit **Ziel löschen** im aktuellen Grundriss beendest du die gesamte Route.

**Von der Straße bis ins Zimmer** · Öffne in Prypjat mit **U** das Gebäudeverzeichnis, wähle ein Haus und tippe auf **Raum als Ziel**. Suche zum Beispiel im Hotel Polissja nach `301`. Draußen zeigt die Minikarte den berechneten Fußweg zum Eingang. Du kannst auch mit **Draußen vor dem Eingang** direkt vor die Tür wechseln. Öffne sie mit **E** oder per Fingertipp und gehe hindurch. Im Gebäude führt die Karte automatisch zur richtigen Etage und dann zum Zimmer. Mit **Ziel löschen** im Stadtplan beendest du die Wegführung draußen.

**Ein Zimmer zu Fuß finden** · Öffne im Gebäude mit **M** den Grundriss. Tippe auf **Raum als Ziel** und wähle einen Raum im Plan, in der Liste oder über die Suche. Dein Standort bleibt unverändert. Liegt das Ziel auf einer anderen Etage, zeigt die Minikarte zunächst den Weg zur Treppe oder zum Aufzug und die gewünschte Ebene. Nach dem Etagenwechsel führt sie weiter zum Raum. Beim Betreten endet die Wegführung. Mit **Ziel löschen** im aktuellen Grundriss kannst du sie abbrechen. Ohne Zielwahl springst du wie bisher direkt zum gewählten Raum.

**Wegführung im Gebäude** · Öffne mit **M** oder durch Antippen der Minikarte den aktuellen Grundriss. Wähle **Zum Aufzug** in Block 4 oder **Zur Treppe**, **Zur Etagenwahl** oder **Zum Ausgang** in Prypjat. Schließe den Plan und folge der türkisen Linie auf der Minikarte. Der Ring markiert das nächste Zwischenziel. Liegt es außerhalb der Minikarte, zeigt ein Pfeil die Richtung. Die Linie führt durch Türen und um Möbel und Wände herum. Öffne geschlossene Türen selbst. Steht im Hinweis „Richtung“, konnte mindestens ein Abschnitt nicht als freier Weg bestätigt werden. Die Linie dient dort nur zur Orientierung. Nach einem Umweg berechnet die Karte den Weg vom neuen Raum aus. In Prypjat wechselt das Ziel im Erdgeschoss zum Ausgang. Dieselbe Schaltfläche im Grundriss beendet die Wegführung.

- **O** öffnet die [Grundrisse von Block 4 und dem Zwischenbau](dist/Blockplan.jpg). Wähle links eine Höhe und klicke im Plan oder rechts in der Liste auf einen Raum. Auf deiner aktuellen Ebene zeigt **Zum Aufzug** den Weg durch die Türen zum Aufzugsvorraum. Die Linie berücksichtigt keine Einrichtung. Dort öffnet **E** die Ebenenauswahl. Das Suchfeld findet Räume auf allen 18 Ebenen, etwa mit `402/4` oder `Pumpen Nord 12,5`. **Enter** öffnet den ersten Treffer. Wähle für einen ersten Vergleich **+12,50 m → 402/4 · Pumpenmotoren Nord** und wechsle am selben Standort mit **1** und **3** die Zeit.
- **J** öffnet den [Stadtplan von Prypjat](dist/Stadtplan.jpg). Wähle eines der 18 Ziele oder klicke auf eine freie Fläche. Im Stadtplan und in den Grundrissen kannst du mit dem Mausrad oder mit zwei Fingern zoomen. **◎** zentriert den Plan auf deinen Standort, sofern er auf der Karte angezeigt wird. **⌂** zeigt wieder die ganze Karte. Ziehen verschiebt den Ausschnitt.
- **M** öffnet die Karte der aktiven Szene. Oben wechselst du zwischen Grundrissen, Rundgang, dem Kraftwerksgelände und Prypjat. Drücke **Esc**, um die Maus freizugeben. Klicke nach der Zielwahl wieder ins Bild.
- **P** öffnet den Rundgang mit der Galerie und dem durchgehenden Treppenhaus. **R** bringt dich aus allen Szenen zur Galerie zurück.

| Pumpensaal auf +12,50 m | Busbahnhof in Prypjat |
| --- | --- |
| ![Motorenhalle](dist/Pumpensaal.jpg) | ![Vorplatz mit Bussen](dist/Busbahnhof.jpg) |
| Vergnügungspark im Modell von 1986 | Gleicher Blick im Modell von 2019 |
| ![Riesenrad](dist/Prypjat.jpg) | ![Überwachsener Platz](dist/Prypjat-2019.jpg) |

Die Planstudie enthält 381 begehbare Bereiche auf 13 Ebenen von Block 4 und 81 auf fünf Ebenen des gemeinsamen Zwischenbaus mit Block 3. Die Zählung schließt Gänge und Aufzugsvorräume ein. Schraffuren zeigen ausgesparte Volumen und hohe Säle auf anderen Ebenen. Die Karte verlinkt die große Halle auf +35,50 m mit dem Rundgang. Die Kombination der Szenen bildet keinen durchgehend vermessenen Gebäudekomplex. Die [Quellen und Modellgrenzen](SOURCES.md) beschreiben, welche Details rekonstruiert und welche ergänzt wurden.

Unter der Galerie führt die mit „КОРИДОР“ beschriftete Tür neben der mittleren Doppeltür mit **E** zum Transportgang der Planstudie. Für den Rückweg schau die Tür „ЦЗ – 4“ an und drücke **E**. Am Aufzug öffnet **E** die Ebenenwahl. Auch der Wechsel zwischen dem westlichen Standort bei Block 4 und der Ortseinfahrt von Prypjat ist ein Szenenwechsel mit **E**. Die Strecke dazwischen ist ausgelassen.

## Rundgang

Beim Laden zeigt ein Balken den Fortschritt in Prozent. **WASD** bewegt dich, **Umschalt** lässt dich rennen, die **Leertaste** hüpfen (auch über Geländer) und **F** schaltet den Flugmodus um (**Leertaste** hoch, **Umschalt** runter). Im Flugmodus sind Reaktorhalle, Block-4-Grundrisse, das Kraftwerksgelände und Prypjat inkl. aller 702 Gebäude nahtlos miteinander verbunden: Fliegst du aus einem Gebäude oder über den Roten Wald hinaus, lädt automatisch der angrenzende Außenbereich. **M** öffnet die Karte der aktiven Szene. Türen öffnest du mit **E** und gehst hindurch in den nächsten Bereich. Zwischen Kraftwerk und Stadt sowie am Aufzug bleibt es bei einem Szenenwechsel.

**Flugtempo und Landung** · Wähle im Flug mit **4** präzise Bewegungen, mit **5** das normale Tempo oder mit **6** einen schnellen Überflug. Unter der Minikarte siehst du die Stufe, die Blickrichtung in Grad und die Geschwindigkeit. Beim senkrechten Flug durch Prypjats Gebäude wechseln die sichtbare Etage und die Minikarte automatisch. Die Tempoanzeige nennt auch das Geschoss. Fliegst du über das Dach oder seitlich hinaus, gelangst du in den Luftraum der Stadt. **F** leitet die Landung ein. Ist die Fläche blockiert, bleibst du in der Luft und kannst einen anderen Platz suchen. Für Türen und andere Aktionen mit **E** landest du zuerst.

**Ein Ziel in Prypjat markieren** · Öffne draußen in der Stadt mit **J** oder über die Minikarte den Stadtplan. Wähle **Ziel markieren** und dann einen Listeneintrag, ein Gebäude oder eine freie Fläche. Bei Gebäuden führt die Markierung zum Eingang. Du kannst auch mit **U** nach einem Gebäude suchen, es auswählen und unter der Gebäudeliste **Ziel markieren** drücken. Dort siehst du schon vorab die Entfernung zum Eingang. Zu Fuß zeigt die türkise Linie auf der Minikarte und im Stadtplan einen Weg um Gebäude, Gewässer und Hindernisse. Die Wegsuche nutzt die begehbaren Flächen des Modells, auch abseits der Straßen. Bei Umwegen und Zeitwechseln berechnet sie die Strecke neu. Das Zeichen **≈** steht für die geschätzte Weglänge. Im Flug oder wenn die Suche keinen Weg findet, zeigt die Karte die **Luftlinie**. Ein gewöhnliches Ziel verschwindet bei weniger als acht Metern Abstand. Ein Zimmerziel bleibt am Hauseingang erhalten. Mit **Ziel löschen** kannst du es vorher entfernen. Ohne Markiermodus funktionieren die bisherigen Direkteinstiege weiter.

**Auf dem Handy** · Links bewegt ein Stick die Figur, rechts drehst du den Blick mit dem Finger. Tippe direkt auf die eingeblendete Aktion, um zum Beispiel eine Tür zu öffnen oder einen Aufzug zu benutzen. Kurzes Tippen rechts funktioniert ebenfalls. Über das Menü oben rechts erreichst du Ton und Teleansicht sowie in Prypjat und auf dem Kraftwerksgelände die Nachtansicht. Türkis markiert aktive Einstellungen. Mit dem Pfeil rechts startest und landest du. Halte im Flug die Tasten für Hoch oder Runter gedrückt und tippe auf die Tempoanzeige, um die Stufe zu wechseln. `node serve.mjs --lan` gibt den Server im eigenen WLAN frei und nennt die Adresse fürs Handy. Ohne `--lan` ist er nur auf diesem Rechner erreichbar. `?mobile` und `?desktop` erzwingen die jeweilige Fassung.

Du startest auf der Galerie. **I** öffnet [Kamera und Licht](dist/Kamera.jpg). Hier kannst du Renderauflösung, Bildwinkel, Schrittbewegung, Korn, Belichtung, Seitenlicht, Lichtstrahlen, indirektes Licht, Lichtschein und Bewegungsunschärfe einstellen. Wenn dein System weniger Bewegung verlangt, starten Schrittbewegung und Bewegungsunschärfe bei 0 %. Der Browser speichert die Einstellungen lokal, sofern lokaler Speicher verfügbar ist. „Zurücksetzen“ stellt die Ausgangswerte wieder her.

Mit **B** wechselst du zwischen einer dezenten Bodycam und ruhiger Augenhöhe. Für einen ganz ruhigen Blick wähle „Augenhöhe“ und setze „Schrittbewegung“ auf 0 %. Mit **P** öffnest du die [Etagenübersicht](dist/Etagen.jpg). Du kannst neun Ebenen und acht weitere Ziele anwählen. Klicke anschließend wieder ins Bild.

Geöffnete Türen in Block 4 und in den Gebäuden von Prypjat bleiben beim Etagenwechsel und bei der Rückkehr geöffnet. Beim Neuladen der Seite werden die Türstellungen zurückgesetzt.

Die Minimap oben links dreht sich mit dem Blick. Der gelbe Pfeil zeigt deinen Standort, **N** am Rand die Nordrichtung. Goldene Striche markieren geschlossene Türen, türkise Striche geöffnete Türen. **↕** steht für den Aufzug und **↔** für einen Szenenwechsel. Die Minimap zeigt die aktive Etage und zoomt im Treppenhaus näher heran. Ein Klick darauf öffnet die große Karte, sobald die Maus freigegeben ist.

![Rundgang mit Minimap](dist/Minimap.jpg)

### Zu Fuß von Block 4 zum Haupteingang

1. Geh rechts die Galerietreppe hinunter und um den Treppenfuß herum. Geh zurück zur Wand unter der Galerie. Öffne die mittlere Doppeltür mit **E**.
2. Hinter der Tür beginnt das Treppenhaus. In Blickrichtung vom Hallenboden aus liegt der Abstieg rechts und der Aufzug links. Geh über die Zwischenpodeste bis +10 m oder wähle mit **E** am Aufzug die Etage. Der Aufzug bringt dich direkt auf das Podest.
3. Durch den Gang auf +10 m erreichst du links die Leitwarte und rechts die Pumpenhalle. Die Tür geradeaus führt in den Goldenen Korridor. Nach links geht es in Richtung Block 3. Eine kurze Treppe rechts im Korridor führt vor Block 3 zur Maschinenhalle.
4. Folge dem Korridor vorbei an den Zugängen zur Leitwarte von Block 3, zum Schulungsraum in Block 2 und zum Messraum in Block 1. Am Ende geht es rechts die Treppe hinunter zum Haupteingang. **E** wechselt auf den Vorplatz.

Über das Erdgeschoss des Treppenhauses erreichst du einen zweiten Ausgang. Geh dafür im Werksgang nach links und am Ende erneut nach links bis zur Außentür an Block 3. Die Ebene −5 m führt in den Rohrstollen.

**G** führt direkt zur Nordseite von Block 4. Mit **M** öffnest du den [Geländeplan](dist/Gelaendeplan.jpg). Wähle einen der zwölf Standorte, dann klicke wieder ins Bild. Mit zwei Fingern oder dem Mausrad kannst du den Geländeplan vergrößern. Bei „Strecke messen“ setzt du zwei Punkte auf die Karte. Zwischen beiden Punkten kannst du den Ausschnitt verschieben oder zoomen. Unter [„Maße & Belege“](dist/Masse.jpg) zeigt ein Klick auf markierte Gebäude, wie die Abmessungen hergeleitet wurden. Die Strecke ist die Luftlinie im Modell.

| Taste | Aktion |
| --- | --- |
| C | Zwischen normalem Blickfeld und Teleansicht wechseln (1,59× am Fotostandpunkt des Kulturpalasts, sonst 1,8×) |
| I | Kamera, Licht, Wetter und Auflösung einstellen |
| Z | Außenwetter wechseln |
| Q | Quellen, Beckenschnitt und zugehörige Orte |
| B | Bodycam oder Augenhöhe |
| O | Planstudie von Block 4 und Zwischenbau öffnen |
| J | Stadtplan von Prypjat |
| U | Gebäude suchen, Etage und Raum wählen |
| P | Etagen und Räume des Rundgangs auswählen |
| M | Karte, Standortwahl, Messwerkzeug und Quellen |
| N | Minimap ein- und ausblenden |
| G | Zur Nordseite von Block 4 |
| L | In Prypjat und auf dem Kraftwerksgelände zwischen Tag und Nacht wechseln. In Prypjat zeigt der Tag im zweiten Zeitstand die Evakuierung am 27. April 1986 |
| Leertaste | Hüpfen (auch über Geländer) / im Flugmodus hoch |
| F | Flugmodus starten / landen |
| 4 / 5 / 6 | Im Flug präzise / normal / schnell |
| Y | Taschenlampe umschalten |
| W A S D | Gehen |
| Maus oder Pfeiltasten | Umsehen |
| Umschalt | Schneller gehen / im Flugmodus runter |
| E | Tür, Aufzug, Gebäudeeingang oder Fernseher bedienen |
| X | Bildvergleich und Fototour öffnen oder schließen |
| T | Zum nächsten Zeitstand wechseln |
| 1 · 2 · 3 | 25. April 1986, 26. April 1986 oder 2019 |
| H | Steuerung einblenden oder schließen |
| R | Zur Galerie zurückkehren |
| K | Ton umschalten |
| V | Vollbild umschalten |
| Esc | Maus freigeben |

Die horizontale Position und Blickrichtung bleiben beim Zeitwechsel erhalten. Die Augenhöhe folgt dem Untergrund, auch auf der gekippten Platte. Die räumliche Geräuschkulisse beginnt nach dem ersten Klick.

| 25. April 1986 | 26. April 1986 | 2019 |
| --- | --- | --- |
| ![Blick von der Galerie](dist/Galerie.jpg) | ![Rauch und Trümmer](dist/Unfallnacht.jpg) | ![Späte Innenansicht](dist/Jahrzehnte-spaeter.jpg) |

| Treppenhaus | Goldener Korridor | Leitwarte von Block 3 |
| --- | --- | --- |
| ![Treppenpodest](dist/Treppenhaus.jpg) | ![Goldener Korridor](dist/Goldener-Korridor.jpg) | ![Gebogene Instrumentenwand](dist/Leitwarte-3.jpg) |

| Rohrstollen 1986 | Rohrstollen 2019 |
| --- | --- |
| ![Stollen und Reflexionen](dist/Rohrstollen.jpg) | ![Späte Innenansicht](dist/Rohrstollen-2019.jpg) |

## Einordnung

| Außengelände 1986 | Maschinenhalle | Schutzhülle 2019 |
| --- | --- | --- |
| ![Ruine am 26. April 1986 bei Tageslicht](dist/Ruine-Tag.jpg) | ![Ruine in der Unfallnacht](dist/Ruine-Nacht.jpg) | |
| ![Block 4 im Freien](dist/Gelaende.jpg) | ![Blick entlang der Turbogeneratoren](dist/Maschinenhalle.jpg) | ![Außenansicht der Schutzhülle](dist/Schutzhuelle.jpg) |

Der Rundgang verbindet eine begehbare Reaktorhalle und ausgewählte Räume mit einem weitläufigen Außenmodell. Du kannst die Maschinenhalle durchqueren, über die Kanäle gehen und die Baustelle der Blöcke 5 und 6 erkunden. Die meisten Nebengebäude sind Außenmodelle. Die neun Modellhöhen und der Abschnitt des Goldenen Korridors bilden einen begehbaren Ausschnitt. Die Nebenräume und der Rohrstollen sind gestalterische Ergänzungen. Die Lage vieler Gebäude, Innenräume, Aufzug, Zugänge, Unfallfolgen und späte Innenansicht sind angenähert oder frei gestaltet. Der Kühlteich ist nur teilweise dargestellt. Die Anzeigen sind Kulisse. Eine physikalische Reaktorsimulation ist nicht enthalten.

[Quellen, Grenzen des Maßstabs und nächste Ausbauschritte](SOURCES.md) dokumentieren die Maßangaben und einen Vergleich der Gebäudeabmessungen mit dem schematischen Lageplan.

### Leben in Stadt und Kraftwerk

Der Rundgang zeigt Stadt und Kraftwerk ohne Menschen. Am 25. April 1986 fahren Autos, Busse und Lastwagen, Tauben sitzen auf dem Platz. Gedeckte Tische, offene Hefte und Werkzeug lassen den Alltag erkennen. Am 27. April stehen Busse und Gepäck vor den Häusern.

| [Zentralplatz](https://trapanotto.github.io/chernobyl/#zentrum) am 25. April 1986 | Evakuierung am 27. April 1986 |
| --- | --- |
| ![Zentralplatz mit Kwasswagen](dist/Zentralplatz.jpg) | ![Buskolonne und Gepäck](dist/Evakuierung.jpg) |

Für die Evakuierung wähle in Prypjat mit **2** den zweiten Zeitstand und schalte mit **L** auf Tag. [Belege und Annahmen](SOURCES.md#alltag-und-evakuierung) stehen in den Quellennotizen.

Als visuelle Vorlagen dienten die [Fotogalerie des Kraftwerks](https://chnpp.gov.ua/en/infocenter/photos/category/26-chornobilska-aes-3), Aufnahmen der [Halle und Leitwarte von Block 2](https://carlwillis.wordpress.com/2017/01/18/chernobyl-unit-2-november-2016-part-2/) und der [Pumpenhallen](https://carlwillis.wordpress.com/tag/chernobyl/). Die Aufnahmen aus anderen Blöcken sind Vergleichsmaterial. Es wurden keine Fotos in die Räume projiziert.

Der [Zentralplatz](dist/Zentralplatz.jpg), das Riesenrad, das Stadion und weitere markante Bauten haben eigene Modelle. Der übrige Stadtraum nutzt 755 Umrisse und 628 Weg- und Straßenabschnitte aus [OpenStreetMap](https://www.openstreetmap.org/copyright) mit vereinfachten Fassaden. Die drei Zeitstände teilen sich dieselbe heutige Kartengrundlage.

## Technik

**Leistung** · Unter **I → Kamera & Licht** zeigt das Spiel die aktive Grafikstufe und die Renderauflösung an. Auto passt beides an die gemessenen Bildzeiten an. Auf Laptops mit höchstens vier gemeldeten Prozessorkernen oder höchstens 4 GB Arbeitsspeicher beginnt Auto bei iGPU und 85 % der Standardauflösung oder einer niedrigeren gespeicherten Stufe. Bei anhaltend langsamen Bildern kann es schon nach 16 Bildern zwei Schritte zurückgehen. Auf schnellen Mobilgeräten kann Auto nach längerer flüssiger Darstellung bis Hoch steigen. Die Bedienelemente bleiben unabhängig davon in voller Auflösung.

**Ultra** · Auf leistungsfähigen Desktops kann Auto nach mehreren Sekunden stabiler Bildzeiten von Hoch auf Ultra wechseln. Ultra verdoppelt die Abtastungen an weichen Schattenkanten, erweitert die Reichweite detaillierter Bäume und zeichnet planare Spiegelungen mit 75 % der Kantenlänge. Für maximale Texturdetails lässt sich zusätzlich **HD** auswählen. Bei 100 % Renderauflösung liegt die Obergrenze auf dem Desktop bei rund 2,41 Millionen Bildpunkten für die unteren Stufen, 3,69 Millionen für Hoch und 8,29 Millionen für Ultra (3840 × 2160). Auf dem Handy gelten kleinere Grenzen. Der Regler wirkt zusätzlich auf beide Kantenlängen. Bei 75 % sinkt die Pixelzahl um rund 44 %.

**Sparen und iGPU** · Beide Stufen verzichten auf indirektes Licht im Bildraum, aufwendige Spiegelungen und Bewegungsunschärfe. Sie verwenden kleinere Schattenkarten, einen reduzierten Bewegungspuffer und eine vereinfachte zeitliche Kantenglättung. Die Belichtung wird direkt im Bild gemessen. Sparen reduziert zusätzlich die Auflösung.

**Bildaufbau** · Das HDR-Panorama beleuchtet die Szene und liefert die Umgebungsspiegelung. Alle Materialien nutzen Farb-, Normalen- und Rauheitskarten. Danach folgen Umgebungsverdeckung mit indirektem Licht, Kontaktschatten, Spiegelungen im Bildraum, Dunst nach Entfernung, zeitliche Kantenglättung, Bewegungsunschärfe aus Geschwindigkeitsvektoren, Lichtschein und eine filmische Tonwertkurve. Die aktive Grafikstufe entscheidet, welche dieser Effekte berechnet werden.

Beim Start werden nur die Shader des ersten Bereichs übersetzt, die übrigen folgen im Hintergrund. Oberflächen sind in Gruppen geteilt, jede Gruppe hat einen eigenen kleinen Shader. Die Übersetzung läuft dadurch nebeneinander und dauert beim ersten Besuch nur einen Bruchteil der Zeit. Online entstehen Formen und Pflanzen in zwei Workern, während das Hauptprogramm die Stadt aufbaut. Beide Offline-Dateien enthalten einen eigenen Worker für die Pflanzen. Falls der Browser Worker blockiert oder sie nach zwölf Sekunden noch nicht antworten, übernimmt das Hauptprogramm die Berechnung. Die Spiegelung im Wasser wird nur gezeichnet, solange tatsächlich Wasser zu sehen ist. In allen Webprofilen bleibt die Vorschau spielbar, während Farben, Pflanzen, Gelände und der Himmel nachladen. Die Engine verarbeitet den Himmel in Streifen von höchstens 24 Zeilen und wechselt erst zum vollständigen Bild. Straßenbelag und Grafikübertragungen teilen sich die Zeit zwischen den Bildern. Nach einem langsamen Bild bekommt die Steuerung eine zusätzliche Bildpause vom Nachladen. Normalen- und Rauheitskarten werden gemeinsam über etwa eine halbe Sekunde eingeblendet. Die gewählte Auflösung und der Detailgrad bleiben einstellbar. Die Offline-Datei enthält alle Karten direkt und braucht dafür keine Netzwerkverbindung.

Die Engine fasst nahe Instanzen räumlich zusammen und prüft ihre Sichtbarkeit pro Kamera und Schattenkarte. Sie speichert die beiden statischen Varianten von Prypjat nach dem ersten Besuch im Grafikspeicher. Das beschleunigt die Rückkehr aus Innenräumen und den Zeitwechsel und belegt zusätzlichen Grafikspeicher. Hinter Karte und Hilfe wird die 3D-Ansicht auf höchstens acht Bilder pro Sekunde begrenzt. Im Zeitvergleich ruht die laufende 3D-Ansicht.

Die eigene WebGL2-Engine verwendet instanzierte Geometrie, Materialien mit Normalen- und Rauheitskarten, Schattenkarten, eine Spiegelkamera für horizontale Flächen und eine Tiefenkarte für die Umgebungsverdeckung. Lichtstreuung und Rauch werden entlang des Sichtstrahls berechnet. Die Kamera passt die Belichtung anhand der Bildhelligkeit an. Die Bodycam sitzt auf 1,49 m, die Augenhöhe auf 1,65 m. Die Bodycam startet mit 29 % Objektiveffekt, 28 % Schrittbewegung und 14 % Bildkorn. In der intakten Halle fällt warmes Seitenlicht durch die hohen Fenster. Eine gerichtete Schattenkarte berücksichtigt dabei Maschinen, Stege und Einbauten. Die Lichtstimmung orientiert sich am [Afterlight-Rundgang](https://afterlight-piscine-des-ormes.openai.chatgpt.site/). Versetzte Abtastungen werden über mehrere Bilder kombiniert, auch beim Gehen und Umsehen. Dafür wird das vorige Bild anhand der Tiefe auf die neue Kameraposition übertragen. Der Ton wird mit Web Audio synthetisiert.

- `src/survey.js` enthält die Maße, Planumrechnung und Ziele. `src/site.js` erzeugt das Außengelände. `src/map.js` und `src/evidence.js` zeigen Karte, Messung und Quellenlage. `src/minimap.js` zeichnet den drehbaren Ausschnitt zur Laufzeit.
- `src/ruin.js` erzeugt die Ruine von Block 4 am 26. April 1986: gebrochene Fassaden und Decken, Schutthalde, Stahlknäuel, Glut und Auswurf im Hof. Dazu kommen der Schutt und die hochkant stehende obere Reaktorplatte in der Reaktorhalle sowie die Einsturzstelle in der Maschinenhalle.
- `src/world.js` modelliert die Räume und Zeitstände. `src/geometry.js` erzeugt die Meshes und Instanzen.
- `src/levels.js` beschreibt die Ebenen, Treppen und Übergänge. `src/rooms.js` und `src/east.js` erzeugen Treppenhaus, Räume und Korridor. `src/directory.js` steuert die Etagenwahl.
- `src/startup.js` koordiniert die erste Szene, den gespeicherten Standort und das schrittweise Hochladen der Geometrie.
- `src/pipeline.js` verwaltet Shader und ihre Bindungen. `src/targets.js` verwaltet die Grafikpuffer und gibt sie bei einem Wechsel des Bildaufbaus frei.
- `src/engine.js` und `src/shaders.js` berechnen unter anderem eine etagenabhängige Spiegelung, Schatten der jeweils nahen Leuchte und eine Annäherung an reflektiertes Streulicht anhand der sichtbaren Oberflächen.
- `src/textures.js` zeichnet Schilder, Instrumente und Bepflanzung in einen Texturatlas.
- `src/walk.js` steuert Bewegung, Höhe und Kollisionen. Kleinere Trümmer und lose Leitungen sind nicht einzeln kollidierbar.
- `src/audio.js` spielt die Ausschnitte aus `assets/sound-v1.mp3` über Web Audio ab. `src/sound-bank.js` enthält die Position und Länge jedes Ausschnitts in Samples.
- `src/energetik.js` beschreibt die Gebäudeachsen und Geschosse des Kulturpalasts. `src/palace-exterior.js` gestaltet den Platz, `src/palace-rooms.js` die Innenräume.
- `src/polissya.js` erzeugt die Hotelfassade, den Vorplatz und den Dachaufbau. `src/hotel-rooms.js` enthält die Einrichtung der Hoteletagen.
- `src/hospital.js` beschreibt Hauptbau, Empfang, Vorfahrt und Krankenwagen von Krankenhaus Nr. 126 (`МСЧ-126`). `src/hospital-rooms.js` richtet Aufnahme, Schleuse, OP, Röntgen und die Stationen über alle Zeitstände ein.
- `src/cafe.js` erzeugt Café Prypjat, Uferterrasse, Flusshafen, begehbaren Schiffsanleger und Tragflächenboot (1986). `src/cafe-rooms.js` stattet Gastraum, Bar, Küche und Wartehalle aus.
- `src/chapters.js` enthält die kuratierten Stationen (**0**) und die einmaligen Hinweise während der Erkundung.
- `src/azure.js` erzeugt die beiden Becken, den Turm, die Glasfassaden, die Galerie und die Duschen. `src/fieldbook.js` zeigt Schnitt und öffentliche Belege.
- `src/optics.js` verwaltet die Regler, Standardwerte und gespeicherten Kameraeinstellungen.
- `src/blueprints.js` und `src/block.js` enthalten die Grundrisse und die Szenen der Planstudie. `src/atlas.js` verbindet die Karten.
- `src/town-plans.js` erzeugt die Modellgrundrisse, `src/homes.js` die Innenräume mit Treppen und Fenstern, `src/town-objects.js` die Einrichtung und `src/house-map.js` die Raumwahl.
- `src/prypjat.js` baut die Stadt aus [den abgeleiteten Kartendaten](src/city-data.js) von © OpenStreetMap-Mitwirkenden ([ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)) auf.
- `src/sky.js` dekodiert das HDR-Panorama für Außenlicht und Reflexionen.
- `src/flora.js` lässt Bäume, Sträucher und Schilf aus Zahlenwerten wachsen. `src/flora-gl.js` und `src/nature-shaders.js` zeichnen sie je nach Entfernung als feines Modell, als einfaches Modell oder als vorab gerendertes Bild. `src/woodland.js` verteilt sie im Gelände.
- `src/ground.js`, `src/ground-shaders.js`, `src/terrain.js` und `src/shoreline.js` erzeugen Gras, Laub, Moos, Ufer und Wasser. `src/quality.js` enthält die Detailstufen.
- `tools/people/pack.mjs <Programmordner> <Assetordner>` erzeugt `assets/people` aus den CC0-Daten von MakeHuman (benötigt ffmpeg). `makehuman.mjs` liest diese Daten, `simplify.mjs` vereinfacht die Formen für größere Entfernungen, `preview.mjs` zeichnet einzelne Teile ohne Browser.
- `tools/flora-bake.js` setzt aus gescannten Blättern die Zweige und Kräuter im Texturatlas zusammen.
- `src/light.js` enthält Beleuchtung, Dunst und Schatten, `src/post.js` die Bildnachbearbeitung.
- `src/machines.js` erzeugt die Turbinensätze und die Einrichtung der Maschinenhalle, `src/furniture.js` Stühle und Tische.
- `src/passages.js` verbindet die Bereiche an den Türen, `src/aim.js` glättet die Mausbewegung.
- `src/assets.js` lädt Bilder und berechnet den Fortschritt. `src/device.js` und `src/touch.js` erkennen Handys und steuern die Bedienung per Finger.
- `src/cast.js` lädt Körper, Gesichter, Haare und Kleidung mit einem Skelett aus 15 Knochen, `src/people.js` bestimmt Aussehen, Haltung und Gang. Die Gelenke verformt der Vertex-Shader. `src/cloth-meshes.js` formt weiche Stoffe. Die Figuren sind abgeschaltet. Mit `shown:true` in `src/cast.js` und einem neuen Lauf von `node build.mjs` erscheinen sie wieder. `src/crowd.js` verteilt Passanten und Verkehr in der Stadt, `src/guests.js` Personen in den Gebäuden, `src/staff.js` die Schicht im Kraftwerk. `src/evacuation.js` stellt den 27. April 1986 dar.
- `src/streetlife.js`, `src/street-meshes.js` und `src/kiosks.js` erzeugen Straßenmöbel, Fahrzeuge, Spielplätze, Haltestellen und Verkaufsstände. `src/town-details.js` ergänzt die Hausfassaden, `src/pavement.js` die Platzflächen, `src/trails.js` Trampelpfade und `src/fairground.js` die Arbeiten im Freizeitpark.
- `src/park.js`, `src/park-rides.js`, `src/dodgems.js` und `src/park-meshes.js` enthalten Maße und Fahrgeschäfte des Freizeitparks.
- `src/wall-decor.js`, `src/posters.js` und `src/murals.js` gestalten Wände, Plakate und Wandbilder.
- `src/works.js`, `src/transformers.js`, `src/fittings.js` und `src/control-room.js` ergänzen Werksfassaden, Arbeitstrupps, Blocktransformatoren, Leitungen und die Leitwarte.
- `src/surface-groups.js` teilt die Oberflächen auf kleine Shader auf, `src/workshop.js`, `src/forge.js` und `src/plants-worker.js` lassen Formen und Pflanzen in Workern entstehen, `src/compact.js` nennt die gepackten Texturen.
- `src/visibility.js` fasst nahe Instanzen zusammen, `src/comparison.js` steuert den Bildvergleich, `src/math.js` enthält Rechenhilfen.
- `src/main.js` verbindet Eingabe, Szene, Ton und Bedienung.

Für die Entwicklung genügt Node.js. `npm start` startet den lokalen Server auf dem in der Konsole genannten Port. Unter Windows öffnet `Start.cmd` die lokale Fassung im Browser. `npm test` prüft die Instanzdaten, Modellmaße, Kartenebenen und die Laufwege einschließlich Treppen und Brücken in allen drei Zeitständen. `npm run build` erzeugt beide Offline-Dateien neu. Die Standardversion nutzt die WebP-Kopien aus `assets/offline`, die Kompaktversion nutzt die kleineren Karten und den Himmel aus `assets/mobile`. Dieselben Kopien und ein gepackter Himmel verkürzen online den Download. Nach Änderungen an den JPEG-Texturen erneuert `node tools/pack-textures.mjs` diese Kopien, die Liste `src/compact.js` und die kleinen Handytexturen in `assets/mobile`, dafür wird ffmpeg benötigt. Kommt ein Modul hinzu oder fällt eines weg, schreibt `node tools/preload.mjs` die Ladeliste in `index.html` neu. Entwicklungsserver, Tests und Offline-Build benötigen keine npm-Pakete.

**Web-Build** · Nach dem Offline-Build erzeugt `npm run site` die gebündelte Fassung in `_site/` mit esbuild 0.25.12 über npm. Alternativ akzeptiert `node tools/site.mjs` den Pfad zur passenden Binärdatei über `ESBUILD_BINARY_PATH`. Nach dem Start von `node serve.mjs` öffnet `/_site/index.html` die gebündelte Seite. `node tools/check-performance.mjs --edge` prüft mit Playwright den Standardport 4173 oder eine zusätzlich übergebene vollständige URL, misst Kaltstarts und prüft Nachladen, Mobilmodus und den Ausfall des Basispakets. Das gemeinsame Startbudget von 660 KiB umfasst die statisch benötigten JavaScript-Module samt Grafikstart (gzip) und das Vorschaupaket. HTML, CSS, Worker-Anfragen und nachgeladene Details werden separat übertragen.

**Bewegen beim Nachladen** · `node tools/check-background-walk.mjs --edge http://127.0.0.1:4173/_site/index.html` prüft auf dem Zentralplatz, ob die Spielfigur mit Touch und Tastatur schon in der Vorschau laufen kann. Der Test prüft die Verteilung der Himmelsstreifen über mehrere Bilder und protokolliert die Bildzeiten bei gedrosselter CPU.

**Kaltstart auf Smartphone und Laptop messen** · `node tools/check-performance.mjs --edge --slow` öffnet die Nahansicht der Schichttasse und den Zentralplatz jeweils mit leerem Browsercache. Der Test simuliert 1,6 Mbit/s, 70 ms Latenz, vierfache CPU-Verlangsamung und eine Pixeldichte von 3. Er nutzt jeden zweiten Bildwechsel, auf einem 60-Hz-System also ungefähr 30 Hz. `firstHudMs` misst die Zeit bis zum Einblenden der Bedienoberfläche, `backgroundMs` die anschließende Wartezeit auf Texturdetails und `allDetailsMs` die Gesamtzeit. `sampledJsPeakMiB` zeigt den höchsten erfassten Wert aus JavaScript-Heap und externen Datenpuffern der Seite. Die Messung fragt diese Werte bis zur ersten Bedienoberfläche etwa alle 60 ms ab. Sie kann kurze Spitzen übersehen und erfasst weder den Speicher der Hintergrundprozesse noch den Grafikspeicher. Die Grafikkarte bleibt die des Testrechners. Mit `--laptop` anstelle von `--slow` laufen die Übersicht der Leitwarte und der Zentralplatz mit gleicher Drosselung bei 1280 × 720 und Pixeldichte 1. Der Browser meldet dem Spiel dabei 4 GB Gerätespeicher und vier logische CPU-Kerne. Das begrenzt den tatsächlich verfügbaren Speicher und die Zahl der Kerne nicht. `initialPixels` und `detailPixels` zeigen die Renderauflösung beim Start und nach dem Nachladen. `lateFrames` zählt während des Nachladens die Bildabstände über 40 ms, `loadingFrames` alle gemessenen Abstände.

**Mobile Farbtexturen prüfen** · `node tools/check-color-packs.mjs --edge` öffnet den Zentralplatz und die Leitwarte im simulierten Mobilbrowser. Der Test hält das erste Farbpaket bis zur Bedienbarkeit zurück, prüft die Einzeldateien als Ersatz für ein beschädigtes Paket und kontrolliert, dass der Datensparmodus das Vorladen bis zum ersten spielbaren Bild verschiebt.

**Zwei Webfassungen vergleichen** · Stelle beide Builds auf getrennten lokalen Pfaden bereit. Mit Playwright und Edge kannst du beispielsweise die Schutzhülle bei gleicher Drosselung wie im Kaltstarttest vergleichen.

```sh
node tools/compare-startup.mjs --edge --repeat --scene=schutzhuelle --tier=-1 --runs=2 \
  http://127.0.0.1:4173/vorher/index.html http://127.0.0.1:4173/nachher/index.html
```

Der Test kehrt die Reihenfolge mit jedem Durchgang um. Jede Fassung startet in einem frischen Browserkontext. Mit `--repeat` öffnet der Test dieselbe Seite danach im selben Tab erneut. Das Telefonprofil meldet 2 GB und vier Kerne, `--laptop` wählt das Laptopprofil. Mit `--desktop` meldet der Browser 8 GB und zehn Kerne. Dieses Profil und `--broadband` verwenden 4 Mbit/s und 60 ms Latenz ohne künstliche CPU- oder Bildratenbegrenzung. Für Auto, Niedrig, Sparen und Ultra stehen `--tier=-1`, `--tier=0`, `--tier=3` und `--tier=5`. Jede Ausgabezeile enthält einen Besuch als JSON. `hudMs` und `readyMs` zählen ab Navigation bis zur Bedienoberfläche und bis zu den geladenen Details. `maxTaskMs` erfasst den längsten vom Browser gemeldeten Hauptthread-Task vor den Details. `hudResourceBytes` summiert die kodierten Antwortgrößen der bis zur Bedienbarkeit abgeschlossenen Ressourcen. `resourceBytes` summiert die vom Browser gemeldeten Übertragungsgrößen der Unterressourcen ohne das HTML-Dokument. Anfragen aus Workern können dabei fehlen.

**Grafikspeicher prüfen** · `node tools/check-render-memory.mjs --edge` wechselt mehrfach die Grafikstufe und prüft, ob die belegten Puffer nach der Rückkehr zur selben Stufe wieder gleich groß sind. Mit `--compare vorher.html` vergleicht das Skript die 2D-Texturen mit fest reserviertem Speicher und die Schattenkarten. Die Werte beschreiben die reservierten Formate und Größen. Die tatsächliche Speicherbelegung hängt auch vom Grafiktreiber ab.

**Renderlast vergleichen** · `node tools/check-render-load.mjs --edge vorher.html nachher.html` öffnet beide lokalen Dateien mit Playwright offline im Mittelgang des Energetik. Mit `--scene=leitwarte` lässt sich der Standort ändern. Nach 15 Aufwärmbildern ermittelt der Test bei 960 × 560 und 390 × 780 Pixeln den Median der WebGL-Zeichenaufrufe und eingereichten Dreiecke über alle Renderdurchgänge pro Bild. Vergleiche nur identische Standorte, Auflösungen und Texturprofile. Das Feld `profile` zeigt die vom Spiel gewählte Auflösung der Texturen an. Mit `--compact` erzwingst du für einen Vergleich das kompakte Profil auch auf dem Desktop.

**Zentralplatz auf schwachen Geräten** · `node tools/check-render-load.mjs --edge --slow --pan --tier=0 --scene=zentrum-2019 dist/Block-04-Kompakt.html` simuliert ein Laptop- und ein Telefonprofil mit vierfacher CPU-Drosselung und auf einem 60-Hz-System etwa 30 Hz. Die Messung beginnt nach dem Nachladen. `over40Pct` zeigt den Anteil der Bildabstände über 40 ms. Ohne `--pan` zählt der Test Zeichenbefehle und Dreiecke. Die Grafikkarte bleibt die des Testrechners.

**Bildzeiten beim Schwenken** · `node tools/check-render-load.mjs --edge --pan --scene=pult-mitte dist/Block-04-Kompakt.html dist/Block-04.html` schwenkt nach dem Aufwärmen einmal um 45° nach rechts und links und zurück zum Ausgangspunkt. Der Test liest dafür die Zeitstempel der Spielschleife ohne Eingriff in die WebGL-Aufrufe aus. Pro Ansicht erfasst er 300 Bildintervalle, einschließlich langer Pausen. `--frames=600` verlängert den Lauf. Die Ausgabe enthält den Median und das 95. Perzentil in Millisekunden sowie den prozentualen Anteil über 33 und 40 ms. `renderMedianMs` und `renderP95Ms` messen zusätzlich die Dauer des Renderer-Aufrufs im Browser einschließlich möglicher Wartezeiten auf den Grafiktreiber. Die GPU kann danach noch weiterarbeiten. Wiederhole die Messung mehrmals bei gleicher Systemlast. Diese Werte hängen auch vom Browser und seiner Bildwiederholrate ab. Das simulierte Hochformat ersetzt keinen Test auf einem echten Mobilgerät.

**Albumtest** · `node tools/check-album.mjs --edge` prüft mit Playwright beide Offline-Fassungen in einer mobilen Ansicht. Der Test speichert alle 30 Motive per Touch, lädt die Seite neu und prüft den JPEG-Download, die Galerie im Hoch- und Querformat und den Rückweg zum Aufnahmeort.

**Verbindungsabbruch testen** · `node tools/check-reconnect.mjs --edge` unterbricht auf der kompakten Website die erste Farbübertragung, prüft die Touch-Bedienung ohne Netz und kontrolliert nach der Rückkehr der Verbindung, dass die Details mit einem einzigen neuen Versuch vollständig laden.

**Optionale Browsertests** · Mit separat installiertem Playwright und Chromium prüft `node tools/check-mobile.mjs` die erzeugte Offline-Datei in fünf Bildschirmgrößen. `node tools/check-mobile.mjs --edge` verwendet ein installiertes Microsoft Edge. Mit `--compact` prüfst du die Kompaktversion. Der Test schaltet den Netzwerkzugang für die Testseite ab und kontrolliert Menügrenzen, Touch-Eingaben, Ton, Zoom und den Wechsel zur Nachtansicht. Mit `node tools/check-recovery.mjs --edge` kannst du zusätzlich einen fehlgeschlagenen WebGL-Start und den Verlust des Grafikkontexts simulieren. Der Test startet die Kompaktversion in beiden Fällen per Touch neu und prüft, ob die Stationsadresse erhalten bleibt. `node tools/check-yard.mjs --edge` prüft Zoom, Streckenmessung und Ortswechsel auf dem Geländeplan. `node tools/check-doors.mjs --edge` prüft Türen, Raumsuche, Etagenwechsel und Wegpunkte. `node tools/check-guidance.mjs --edge` prüft im Mobilformat die Raumwahl über mehrere Etagen, das Abbrechen und die Ankunft. Auch hier wählt `--compact` die kleinere Datei. `node tools/check-comparison.mjs --edge` testet den Zeitvergleich bei raschen Ortswechseln.

## Materialien

Die lokal mitgelieferten Texturkarten stammen von [Poly Haven](https://polyhaven.com/license) und stehen unter CC0. Die Textursätze enthalten diffuse Farbe, OpenGL-Normalen und Rauheit in 1K. Beim [Fischgrätparkett](https://polyhaven.com/a/herringbone_parquet) wird nur die Farbkarte verwendet.

- [concrete_wall_004](https://polyhaven.com/a/concrete_wall_004)
- [hangar_concrete_floor](https://polyhaven.com/a/hangar_concrete_floor)
- [metal_plate](https://polyhaven.com/a/metal_plate)
- [painted_plaster_wall](https://polyhaven.com/a/painted_plaster_wall)
- [rusty_painted_metal](https://polyhaven.com/a/rusty_painted_metal)
- [concrete_debris](https://polyhaven.com/a/concrete_debris)
- [asphalt_02](https://polyhaven.com/a/asphalt_02)
- [peeling_painted_wall](https://polyhaven.com/a/peeling_painted_wall)
- [dirty_tiles](https://polyhaven.com/a/dirty_tiles)
- [blue_metal_plate](https://polyhaven.com/a/blue_metal_plate)
- [grass_path_2](https://polyhaven.com/a/grass_path_2)
- [concrete_panels](https://polyhaven.com/a/concrete_panels)
- [square_concrete_pavers](https://polyhaven.com/a/square_concrete_pavers)
- [rusty_metal_04](https://polyhaven.com/a/rusty_metal_04)
- [concrete_floor_worn_02](https://polyhaven.com/a/concrete_floor_worn_02)
- [concrete_tile_facade](https://polyhaven.com/a/concrete_tile_facade)
- [sparse_grass](https://polyhaven.com/a/sparse_grass)

Für Boden und Rinde kommen [leaves_forest_ground](https://polyhaven.com/a/leaves_forest_ground), [forrest_ground_01](https://polyhaven.com/a/forrest_ground_01) und [pine_bark](https://polyhaven.com/a/pine_bark) von Poly Haven hinzu. Die Birkenrinde nutzt [Bark012](https://ambientcg.com/a/Bark012) von [ambientCG](https://docs.ambientcg.com/license/), ebenfalls CC0. Die einzelnen Blattscans für die Zweige und Kräuter stehen in den [Quellen](SOURCES.md#pflanzen-und-wasser).

Der fotografische Himmel [Evening Road 01 Pure Sky](https://polyhaven.com/a/evening_road_01_puresky) ist ein 2K-HDR-Panorama von Poly Haven unter CC0. Licht und Wetter sind künstlerisch gewählt.
