# Spielkritik zu Block 4 und Prypjat

Stand 29. Dezember 2026 · Entwicklungsstand `407e84c` · [Spiel öffnen](https://trapanotto.github.io/chernobyl/)

**Am stärksten ist der Rundgang dort, wo ein kleiner Gegenstand zwei Zeitstände verbindet.** Am Krankenbett sieht man erst den benutzbaren Ruftaster, später die offene Fassung mit abgerissenem Kabel. Auch die fehlenden Bettlatten im Hotel und die zurückgebliebenen Halterungen im Schwimmbad erzählen ohne zusätzliche Texte, was sich verändert hat. Solche Details verdienen Vorrang vor weiteren Menüs.

Die größten Schwächen sind der versteckte Einstieg in den geführten Rundgang, ein leicht missverständlicher Zeitstand und fehlende Messungen für Ruckler während der Bewegung. Eine weitere Ausweitung der Karte würde diese Probleme offenlassen.

## Acht Prüfperspektiven

### 1 · Grafik und Licht

Im [Kulturpalast 2019](https://trapanotto.github.io/chernobyl/#saal-8-mitte-2019) erhalten Vorhang und Bühnenholz beide das Material `dusty`. Die beschädigten Stoffbahnen wirken dadurch starr. Ausgeblichenes Rot, matte Stoffstruktur und unterschiedliche Saumkanten würden den Vorhang vom Holz abheben. Im [Hotel](https://trapanotto.github.io/chernobyl/#hotelzimmer-2019) und am [Krankenbett](https://trapanotto.github.io/chernobyl/#ruftaster-1-2019) zuerst die Helligkeit einzelner Griffe und Kanten prüfen. Eine globale Aufhellung würde die Sonnenflecken und Fenster verändern.

**Prüfung** – Im Hochformat sollten Griff, Schubladenöffnung und Bettkante bei unveränderter Belichtung getrennt erkennbar bleiben. Die Uhr über dem mittleren Leitstand braucht schärfere Teilstriche. Hinter ihr erzeugt die Schleife dieselbe Wand zweimal.

Belege in [palace-rooms.js](src/palace-rooms.js#L280), [hospital-rooms.js](src/hospital-rooms.js#L83) und [control-room.js](src/control-room.js#L139).

### 2 · Rendering und Leistung

Die wichtigste technische Investition ist eine reproduzierbare Kamerafahrt. [check-render-load.mjs](tools/check-render-load.mjs#L32) erzwingt das kompakte Texturprofil und zählt nach dem Aufwärmen bis zu 25 statische Bilder mit Zeichenaufrufen. Die Messung trennt Geometrieaufwand von der Frage, wie flüssig das Spiel läuft.

| Ansicht | Desktop 960 × 560 | Hochformat 390 × 780 | Zusätzliche Zeichenaufrufe Desktop / Hochformat |
|---|---:|---:|---:|
| Leitwarte, Zeigertafel | 2,6 % weniger Dreiecke | 5,0 % weniger | 6 / 3 |
| Lasurnyj, Bahn 3 im Jahr 2019 | 2,4 % weniger | 2,4 % weniger | 3 / 3 |
| Krankenhaus, Behandlungsraum 2019 | 13,0 % weniger | 13,0 % weniger | 0 / 0 |
| Hotel, Foyer 2019 | 15,1 % weniger | 18,1 % weniger | 9 / 6 |

Jeweils vor und nach dem betreffenden Umbau gemessen. Die Ausgangsstände unterscheiden sich je Szene. Edge, kompakte Offline-Datei, Qualitätsstufe 2, Skalierung 1, Median der an WebGL übergebenen Dreiecke über alle Durchgänge. Das Hochformat ist ein simuliertes Browserfenster. Die Zahlen belegen weder einen FPS-Gewinn noch das Verhalten auf einem echten Telefon.

**Nächster Test** – Je drei Durchgänge für Zimmer 414 → Flur und Station 106 → Dienstzimmer. Beide Texturprofile getrennt ausweisen. Mindestens 300 Bildintervalle je Lauf einschließlich Aussetzern erfassen. Median, 95. Perzentil und Anteil über 33 ms berichten. Erst danach Möbel verdeckter Räume versuchsweise ausblenden. Durch Türen und Fenster sowie im Spiegelbild darf nichts sichtbar verschwinden. Ansatzpunkte sind [main.js](src/main.js#L1358) und [engine.js](src/engine.js#L163).

### 3 · Spielablauf und Motivation

Der interaktive Rundgang hat zehn Stationen, verbirgt den Start aber hinter dem Stationsfilter. Beim Laden wird schon der Besuch gespeichert. Ein Spieler kann deshalb weitergeleitet werden, ohne vor Ort eine Handlung entdeckt zu haben.

**Vorschlag** – Start oder Fortsetzen direkt in der bestehenden Einstiegsansicht anbieten. „Besucht“ und „Ausprobiert“ getrennt speichern. Nach dem letzten Halt einen freiwilligen Zeitvergleich mit passendem Fotomotiv anbieten. Ein alter Spielstand muss seine Besuche behalten. Wer die Trainingsuhr nur ansieht, sollte sie später noch als offene Interaktion finden.

Belege in [main.js](src/main.js#L782) und [chapters.js](src/chapters.js#L357).

### 4 · Touch und Barrierefreiheit

Die Spielansicht fordert nach dem Vollbildwechsel auf unterstützten Geräten Querformat an. Die Taschenlampe reagiert auf Berührung nur akustisch. Die Ausrichtung dem Gerät überlassen, den Lampenzustand sichtbar und über `aria-pressed` melden und die Blickempfindlichkeit einstellbar machen. Eine spiegelbare Joystickposition wäre anschließend sinnvoll.

**Prüfung** – Bei 320 × 568 und 390 × 780 im Hochformat starten, ohne Ton die Lampe bedienen und nach einer Drehung die Steuerung weiterverwenden. Auf echter Hardware nachprüfen.

Belege in [main.js](src/main.js#L870) und [touch.js](src/touch.js).

### 5 · Klang

Die 51 Klänge, räumliche Wiedergabe und Schrittvarianten sind eine gute Grundlage. Hotelzimmer und Schwimmhalle teilen sich jedoch einen großen Teil der Innenraumakustik. Zuerst denselben Schritt in beiden Räumen vergleichen und Hallanteil sowie Ausklang nach Raumtyp abstimmen. Beim Stummschalten sinkt der Ausgangspegel auf null. Prüfen, ob ein Pausieren des Audiokontexts nach dem Ausblenden messbar Last spart und zuverlässig wieder anläuft.

Beleg in [audio.js](src/audio.js#L139). Sechs Audiotests bestanden. Für diese Bewertung gab es keinen neuen Hörvergleich.

### 6 · Historische Vermittlung

Bei der Evakuierung nennt die Spielanzeige den 27. April. Die Standortwahl im Quellenbuch zeigt für dieselbe Epochenkennung den 26. April. Den aktuellen Tag getrennt von der Zielzeit anzeigen. Bei Zimmer 414 direkt am Reisewecker die frei gewählte Nummer und Einrichtung als Modellannahme kennzeichnen. Beim ersten Zeitvergleich kurz erklären, dass beide Ansichten auf derselben Kartengrundlage beruhen.

**Prüfung** – Evakuierung öffnen, Quellenbuch aufrufen und wieder schließen. Die aktuelle Datumsanzeige muss durchgehend eindeutig bleiben. Ein Ortswechsel mit verändertem Zieltag sollte diesen vorher nennen.

Belege in [main.js](src/main.js#L278), [fieldbook.js](src/fieldbook.js#L585) und [SOURCES.md](SOURCES.md). Geprüft wurde die interne Übereinstimmung, ohne externe historische Faktenprüfung.

### 7 · Tests und Auslieferung

GitHub prüft reproduzierbare Builds und die Node-Tests. Den bestehenden [Browsercheck für Interaktionen](tools/check-interactive.mjs) auf beiden Offline-Fassungen vor der Veröffentlichung ergänzen. Auch das gebündelte Webspiel sollte einmal bis zur ersten bedienbaren Szene starten. Die Strukturtests in [loading.test.js](loading.test.js) auf beide Offline-Dateien ausweiten.

Die Vollfassung hat 49,29 MiB, die kompakte Ausgabe 10,47 MiB. Bis zur eigenen Warnschwelle von 50 MiB fehlen der Vollfassung etwa 730 KiB. Bei Grafikänderungen deshalb den Größenunterschied protokollieren und zunächst vorhandene Texturen wiederverwenden. Die Schwelle in [build.mjs](build.mjs#L58) ist eine Warnung.

### 8 · Orientierung und Karte

Die Navigation über Stockwerke ist eine Stärke. Bei einem Raumziel endet die Führung schon beim Betreten. Für konkrete Objekte wie die Trainingsuhr sollte ein freiwilliger letzter Wegabschnitt bis in Bedienreichweite führen. Die Abbiegeanzeige an die aktive Route koppeln, damit sie ohne Minikarte sichtbar bleiben kann. Die Karte sollte Luftlinie und berechnete Gehstrecke eindeutig beschriften.

**Prüfung** – Mit ausgeblendeter Minikarte von der Tür zur Trainingsuhr gehen. Bei ausgewähltem Objekt erst dann „Ziel erreicht“ anzeigen, wenn es bedienbar ist. Ein gewöhnliches Raumziel bleibt an der Tür erfüllt.

Belege in [guidance.js](src/guidance.js#L85), [main.js](src/main.js#L1341) und [house-map.js](src/house-map.js#L320).

## Empfohlene Reihenfolge

| Reihenfolge | Umsetzung | Erfolgskriterium |
|---|---|---|
| 1 | Datum im Quellenbuch klären, doppelte Wand entfernen, Hochformat freigeben | Evakuierungsansicht bleibt eindeutig, unveränderte Wandansicht, Hochformat im Vollbild |
| 2 | Bewegte Leistungsmessung und Browserprüfung einrichten | Vergleichbare Bildzeitprotokolle und ein geprüfter Start beider Offline-Dateien |
| 3 | Vorhang, dunkle Möbel und Wanduhr nacharbeiten | Sichtbarer Unterschied bei denselben Blickwinkeln ohne zusätzliche Leuchten |
| 4 | Geführten Einstieg, Fortschritt und letzte Meter zum Objekt verbinden | Erste Interaktion in einem Schritt erreichbar, verlassene Station später fortsetzbar |
| 5 | Raumklang und Sichtbarkeitsfilter separat erproben | Hörvergleich und wiederholbare Messung ohne fehlende Objekte |

## Umfang der Prüfung

Acht Teilanalysen aus Quellcode, Tests, Dokumentation und vorhandenen Spielansichten. Ergänzend wurden die Instrumente auf Desktop und im simulierten Hochformat betrachtet. 19 gezielte Tests für Leitwarte, Ankunft und Tour bestanden. Der Browsercheck der Kurvenschreiber bestätigte die vergrößerten Kurven in beiden Offline-Dateien. Ein unabhängiger Nutzertest, reale Mobilhardware und eine vollständige Messung der Bildzeiten stehen aus. Die Empfehlungen sind offene Arbeitspunkte.
