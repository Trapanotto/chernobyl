# Rundgang durch Block 4 und Prypjat

## Zentralplatz und Hotel Polissja

Am [Zentralplatz](https://trapanotto.github.io/chernobyl/#hotelplatz) lässt sich der historische Fotoblick mit **C** in eine normale Gehperspektive umschalten. Die Fassade, der Eingang und die Aussicht von der Dachterrasse verwenden dieselben Gebäudeachsen. **Q** erklärt die [Annahmen zu Etagen und Zimmerzahl](SOURCES.md#hotel-polissja-im-detail). **U** zeigt acht begehbare Ebenen. Die Dachterrasse blickt in das Stadtmodell mit dem gewählten Wetter und Zeitstand.

Die Engine zeichnet Fassadenplatten, Fensterglas, Mauerwerk und Blattgruppen mit eigenen Materialfunktionen. Am Platz wechseln Blumenbeete und Gehölze mit dem Jahr. Die niedrigen Pflanzen haben räumlich verteilte Blätter. In der Ferne bleiben vereinfachte Baumkronen sichtbar.

### Lokale Messung am Hotel

In Edge mit WebGL2 auf einer GeForce RTX 3080 bei 1920 × 1080 erreichten sieben kurze Kameraschwenks jeweils 144 Bilder/s. Pro Ansicht dauerte die Messung 2,65 Sekunden. Sie begann jeweils nach dem Laden der Detailtexturen. Das 95. Perzentil der Bildabstände lag bei rund 7 ms. Die Messung erfasst den Takt der Browserbilder und schließt das Nachladen beim Wechsel aus. Auf anderen Geräten kann die Leistung abweichen.

| Ansicht | Instanzierte Zeichenaufrufe pro Bild im Mittel |
| --- | ---: |
| Einstieg | 149 |
| Hotelplatz 1986 / 2019 | 183 / 184 |
| Dachterrasse | 172 |
| Zimmer 414 | 213 |
| Rezeption | 237 |
| Zentrum mit Wetterwechsel | 208 |

## Frühere Ausbaustufe im Sportbad Lasurnyj

| Schwerpunkt | Ergebnis |
| --- | --- |
| Materialien und Licht | Eigene Glasflächen, glasiertes Fliesenraster und Wasser mit Tiefenfärbung, Lichtbrechung und gespiegelter Hallengeometrie. Vor der Fensterwand stehen 2019 fein verzweigte Bäume. |
| Historischer Abgleich | Das Sportbad hat eine einseitige Galerie und einen geneigten Beckenboden. [Maße und Grenzen](SOURCES.md#lasurnyj-im-detail) sind auch über **Q** einsehbar. |
| Wetter und Ton | **Z** steuert Niederschlag, Windbewegung, räumliche Böen, Sichtweite und nasses Pflaster. Die Spiegelung nutzt die Bildtiefe. Außerhalb des Bildausschnitts fehlen daher einzelne Objekte. |
| Erkundung | In der Halle reagieren Uhr und Turm auf **E**. Die Quellenansicht verlinkt die zugehörigen Standpunkte. Die Karte unterscheidet Bahnbecken, Galerie und Lehrbecken. |
| Leistung | Online wird der Großteil der Detailkarten nach dem ersten begehbaren Bild geladen. Das senkt die anfänglich benötigte Datenmenge, der gesamte Transfer und der Grafikspeicherbedarf bleiben ähnlich. |

## Was den Rundgang am stärksten verändert

Der Ortswechsel zeigt die Größe der Stadt. An einem Ort länger zu bleiben lohnt sich vor allem, wenn der Blick in ein anderes Jahr etwas Konkretes verrät. In der [Schwimmhalle](https://trapanotto.github.io/chernobyl/#schwimmbad) bleiben die Fensterachsen stehen, während Wasser, Licht und Oberflächen wechseln. **X** stellt beide Ansichten mit identischer Kamera gegenüber. Außerhalb der zehn Fotostationen funktioniert der Vergleich ebenfalls.

| Bereich | Beobachtung zum bisherigen Stand | Umgesetzt |
| --- | --- | --- |
| Grafik | Fensterlicht und räumliche Tiefe funktionieren in großen Hallen am besten. In Wohnräumen wirkten Möbel sehr kantig und viele Gegenstände 2019 noch unversehrt. | Abgerundete Polster, zusätzliches Licht an Fenstern, beschädigte Oberflächen und Unterschiede bei Vorhängen, Möbeln, Teppichen und Alltagsgegenständen. |
| Interaktion | Türen erschlossen die Räume, doch beim Etagenwechsel ging ihr Zustand verloren. Viele Gegenstände blieben reine Kulisse. | In Prypjat bleiben Türen während des Rundgangs geöffnet. Der [Röhrenfernseher](https://trapanotto.github.io/chernobyl/#fernseher) reagiert auf Abstand, Blickrichtung, **E** und Zeitstand. |
| Spielspaß | Nach den ersten Ortswechseln fehlte ein Ziel für weitere Besuche. | Eine freiwillige Fototour bietet zehn Motive, Vorschläge für Bildausschnitte, ein lokales Album und einen JPEG-Export. Das Motiv wird über den Standort erkannt. Die Bildkomposition bleibt frei. |
| Bedienung | Die Gebäudesuche verlor beim Geschosswechsel ihre Filter. Eine reine Tastensteuerung erschwerte das Entdecken von Funktionen. | Suchbegriff und Listenposition bleiben erhalten. **Esc** leert die Suche und schließt beim zweiten Drücken die Karte. Der Zeitvergleich lässt sich per Schaltfläche, Tastatur oder Maus bedienen. |
| Leistung | Die Engine erzeugte die Stadt nach jedem Verlassen eines Hauses neu. Sie zeichnete beim Schwenken auch zahlreiche Objekte außerhalb des Sichtfelds. | Räumliche Gruppierung für Kamera, Spiegelungen und Schatten, einfachere Astgeometrie und zwei wiederverwendbare Stadtmodelle im Grafikspeicher. Der Rendermaßstab ist einstellbar. |
| Nachvollziehbarkeit | Die Dichte des Modells kann eine Genauigkeit suggerieren, die nur teilweise belegt ist. | Die Vergleichsbilder sind als Modellansichten gekennzeichnet. [Quellen und Grenzen](SOURCES.md) erläutern Gebäude, Grundrisse und frei gestaltete Details. |

## Was weiterhin auffällt

- **Historische Genauigkeit** hat die höchste Priorität für den weiteren Ausbau. Ein öffentlich belegtes, raumweise abgeglichenes Gebäude würde die Aussagekraft stärker erhöhen als zusätzliche Varianten derselben Möbel. Für Lasurnyj fehlen bemaßte Bauzeichnungen für die Schräge, die Durchgänge und die Nebenräume. Das Lehrbecken ist modelliert, seine Lage und Größe bleiben offen.
- **Grafik aus der Nähe** bleibt die größte optische Schwäche. Wiederholte Fassaden, kreuzweise dargestellte Baumkronen und vereinfachte Gegenstände sind sichtbar. Die Fensterblicke benutzen vereinfachte Außenmodelle. Innenräume und Straße werden getrennt geladen.
- **Langzeitmotivation** lässt sich erst durch Tests mit Menschen einschätzen. Beobachten würde ich, ob neue Besucher ohne Anleitung einen Raum finden, den Vergleich entdecken und ein zweites Motiv selbst wählen.
- **Gerätevielfalt** bleibt ungeprüft. Die Einstellmöglichkeit für die Auflösung hilft bei hoher Pixelbelastung. Das Laden der Texturen und der Speicherbedarf der Stadt bleiben auch bei 75 % relevant. Maus, Tastatur und ein WebGL2-fähiger Desktop-Browser sind weiterhin vorgesehen.

## Messung der neuen Fassung

Ein lokaler Durchlauf in Microsoft Edge mit WebGL2, GeForce RTX 3080 und 1920 × 1080 Pixeln ergab 17,86 MB bis zum Ausblenden der Ladeanzeige nach 4,77 s. Mit allen Detailkarten waren es 40,59 MB nach 6,85 s. Die Werte stammen aus der Resource Timing API des Browsers. Das verschiebt rund 22,73 MB in die zweite Phase. Die gemessenen Zeiten gelten für den lokalen Server.

Bei je 2,65 Sekunden Kameraschwenk lagen die Bildaufrufe in der Reaktorhalle, am Riesenrad in beiden Jahren, in der Wohnung, in der Schwimmhalle in beiden Jahren und auf dem regnerischen Zentralplatz an der 144-Hz-Grenze des Testsystems. Die Geometrie der Schwimmhalle 2019 benötigt im Schwenk im Mittel rund 1,32 Millionen instanzierte Eckpunkte pro Bild, 1986 etwa 464.000. Für integrierte Grafik liegt keine Messung vor.

## Frühere Vergleichsmessung


Lokaler Vergleich mit Stand [9ca2b35](https://github.com/Trapanotto/chernobyl/commit/9ca2b3541a7a274c7aa8a1e0e9e11e841684df98). Microsoft Edge im automatisierten Betrieb mit WebGL2, ANGLE und NVIDIA GeForce RTX 3080. Auflösung 1920 × 1080 bei 100 %. Beide Fassungen liefen je zweimal, zuerst alt und neu, dann neu und alt. Pro Szene folgte nach 670 ms Wartezeit ein Kameraschwenk von rund 2,1 Sekunden mit der rechten Pfeiltaste. Die Tabelle zeigt den Bereich beider Läufe.

| Messung | Vorher | Jetzt |
| --- | ---: | ---: |
| Galerie, Bilder pro Sekunde | 102–109 | 144 |
| Riesenrad 1986, Bilder pro Sekunde | 96–97 | 143–144 |
| Riesenrad 2019 beim ersten Besuch, Bilder pro Sekunde | 85–102 | 132–143 |
| Wohnzimmer, Bilder pro Sekunde | 144 | 144 |
| Erster Wechsel in die Stadt 1986 | 308–485 ms | 324–449 ms |
| Rückkehr aus der Wohnung zur bereits besuchten Stadt 2019 | 597–628 ms | 2–14 ms |
| Start bis zur sichtbaren Bedienoberfläche | 2,29–4,44 s | 2,60–6,35 s |

Die Wechselzeiten messen das Setzen des Szenenlinks bis zum nächsten Browser-Bildaufruf. Die tatsächliche Bildausgabe auf dem Monitor kann später erfolgen. Die Bildrate stammt aus den Abständen der Browser-Bildaufrufe. Das ist eine kurze Stichprobe auf einem leistungsstarken Gerät. Weitere Einzelläufe zeigten deutliche Schwankungen.

Beim Schwenk am Riesenrad 2019 sank die durchschnittlich eingereichte Vertexzahl der instanzierten Geometrie von 11,64 Millionen auf etwa 2,57 bis 2,63 Millionen pro Bild. Dafür stieg die Zahl der betreffenden Zeichenaufrufe von sieben auf rund 185. Auf Geräten mit schwacher CPU kann das anders ausfallen. Die Stadt im Grafikspeicher zu behalten hilft vor allem bei wiederholten Besuchen.

Der Start bleibt ein Engpass. Shader können parallel zu Texturen vorbereitet werden, sofern der Browser die Erweiterung unterstützt. Eine Beschleunigung des ersten Starts lässt sich in diesen Messungen nicht bestätigen. Beim lokalen Laden wurden rund 40,6 MB übertragen. Der stufenweise Aufbau wurde inzwischen umgesetzt. Ein Vergleich mit integrierter Grafik steht aus.
