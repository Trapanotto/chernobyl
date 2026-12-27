# Tschernobyl · Quellen und Maßstab

**Stand des Modells** · Ein lokales Koordinatensystem in Metern verbindet das Außengelände und die Karte. Einige Hauptmaße sind veröffentlicht, andere stammen aus einer schematischen Zeichnung. Für eine historisch maßgenaue Rekonstruktion fehlen noch bemaßte Bestandspläne für viele Gebäude und unabhängige Kontrollmaße. Die Karte zeigt Modellstrecken.

Die beiden hoch liegenden Fensterreihen, der Sonnenstand und die Lichtstimmung der Halle am 25. April 1986 sind gestalterisch gewählt. Die angegebenen Daten bezeichnen die Zeitstände des Modells. Wetter und Lichtverhältnisse wurden nicht für eine bestimmte Uhrzeit rekonstruiert.

## Welche Maße sind belegt?

| Bauteil | Übernommene Größe | Quelle und Grenze |
| --- | --- | --- |
| Reaktorhalle | ca. 24 m breit, 80 m lang, 35 m hoch | [NRC, NUREG-1250, Abschnitt 2.1.3, S. 2-13](https://www.govinfo.gov/content/pkg/GOVPUB-Y3_N88-PURL-gpo80236/pdf/GOVPUB-Y3_N88-PURL-gpo80236.pdf#page=28). Lichte Abmessungen der Halle. Die Positionen von Galerie, Treppe und Einbauten sind geschätzt. |
| Gemeinsames Gebäude der Blöcke 3 und 4 | ca. 160 × 72 m, rund 50 m hoch, Hallenaufbau bis rund 71 m | [NRC, NUREG-1250, Abb. 2.7 und Abschnitt 2.1.4](https://www.govinfo.gov/content/pkg/GOVPUB-Y3_N88-PURL-gpo80236/pdf/GOVPUB-Y3_N88-PURL-gpo80236.pdf#page=30). Die Außenform ist vereinfacht. |
| Maschinenhalle | ca. 750 m über alle vier Blöcke, acht Turbogeneratoren | [GRS-121, Abb. 1-3 und zugehöriger Text](https://www.grs.de/sites/default/files/2024-03/GRS_121_eng_0.pdf#page=20). Für die ganze Länge verwendet das Modell die im [NRC-Bericht für den Abschnitt von Block 3 und 4](https://www.govinfo.gov/content/pkg/GOVPUB-Y3_N88-PURL-gpo80236/pdf/GOVPUB-Y3_N88-PURL-gpo80236.pdf#page=30) genannten 51 m Breite. Der Abstand der Maschinen ist angenähert. |
| Höhen über der Bezugsebene | Hallenboden +35,50 m, Dach +71,50 m, Maschinenebene +12,00 m, Dach der Maschinenhalle +32,70 m, alter Schornstein +150 m | [IAEA, INSAG-7, Anhang I, Abb. 6, S. 92](https://www.ilankelman.org/miscellany/chernobyl.pdf#page=95). Der Schnitt belegt einzelne Höhen. Die Geländeoberfläche im Modell ist eben. |
| Neue Schutzhülle | 257 m Spannweite, 162 m Länge, 108 m Höhe | [Kraftwerksbetreiber, New Safe Confinement](https://chnpp.gov.ua/en/activity/shelter-object-transformation/project-nsc-construction). Die Außenkontur ist als halbe Ellipse vereinfacht. [Die EBRD dokumentiert die Übergabe 2019](https://www.ebrd.com/home/news-and-events/news/2021/chernobyl-the-next-phase.html). |
| Neuer Schornstein | 125 m | [Kraftwerksbetreiber, neuer Lüftungsschornstein](https://chnpp.gov.ua/en/100-news/1135-the-state-nuclear-regulatory-authority-of-ukraine-issued-to-the-sse-chnpp-a-separate-authorization-for-operation-of-chnpp-ii-generation-new-ventilation-stack-nvs). Standort und Stahlkonstruktion sind modelliert. |

## Wie entsteht der Lageplan?

Der [Übersichtsplan der GRS](https://www.grs.de/sites/default/files/2024-03/GRS_121_eng_0.pdf#page=20) und die [Beschreibung der Bauabschnitte durch den Betreiber](https://chnpp.gov.ua/en/41-about/building/504-2011-06-23-09-52-20504) dienen zur räumlichen Orientierung. Die GRS-Zeichnung zeigt einen Zustand nach dem Unfall. Sie erlaubt keine exakte Datierung jedes Nebenbaus auf April 1986.

- In [src/survey.js](src/survey.js) ist Block 4 der lokale Ursprung. Die x-Achse zeigt nach Osten, die z-Achse nach Süden. Der Geländeplan ist nach Norden ausgerichtet.
- Die PDF-Seite 20 ist mit 2.900 Pixeln Höhe gerastert. Die Pixelangaben gelten ab Spalte 480 und Zeile 552 dieser Seite. Norden zeigt im Original nach links. Die Maschinenhalle reicht im Ausschnitt von Zeile 424 bis 1.182 und von Spalte 449 bis 503. Daraus ergeben sich auf der langen Achse 750 / 758 und auf der kurzen Achse 51 / 54 Meter je Pixel. Die Funktion `fromPlan` dreht die Achsen und bezieht sie auf das Westende der modellierten Maschinenhalle. Der Versatz zwischen Block 4 und dem Westende ist geschätzt.
- **Gegenprobe am Doppelblock** · Zwischen den Zeilen 935 und 1.114 liegen 179 Pixel. Die Umrechnung ergibt etwa 177 m. Der [NRC-Bericht](https://www.govinfo.gov/content/pkg/GOVPUB-Y3_N88-PURL-gpo80236/pdf/GOVPUB-Y3_N88-PURL-gpo80236.pdf#page=30) nennt rund 160 m für das Reaktorgebäude ohne Verbindungsbau. Die Differenz von rund 17 m kann auch auf abweichende Gebäudegrenzen in der Skizze zurückgehen. Das Modell übernimmt hier die veröffentlichte Länge. Aus der Abweichung lässt sich keine allgemeine Fehlertoleranz für das Gelände berechnen.
- Die Liste `traces` enthält 37 abgelesene Rechtecke. Der Zwischenbau Nr. 20 geht im Hauptgebäude auf. 36 Nebenbauten sind einzeln dargestellt. Die Kennziffern folgen der Legende. Bei 0 ist die Nutzung frei zugeordnet. Die Höhen sind geschätzt. Straßen, Bahnlinien, Vegetation, Wasserflächen, Schaltanlage, Baustelle und Turmprofile sind vereinfacht.
- **Maße & Belege** färbt in der Karte Gebäude mit einzelnen veröffentlichten Maßen türkis. Ocker kennzeichnet aus der Übersicht übernommene Grundrisse. Die übrigen grauen Gebäude sind freie Annäherungen. Die Farben bewerten keine historischen Raumdetails. Der Mauszeiger oder ein Klick auf einen markierten Umriss zeigt die Grundlage an.
- Der aktive Messmodus auf der Karte zeigt die waagerechte Luftlinie zwischen zwei Punkten, auf ganze Meter gerundet. Höhenunterschiede und Umwege bleiben unberücksichtigt. Ein gerundeter Anzeigewert sagt nichts über die Genauigkeit des historischen Standorts aus.

## Grundrisse von Block 4 und Zwischenbau

Die mit **O** aufrufbare [Planstudie](dist/Blockplan.jpg) verwendet die öffentlich sichtbare Sammlung [Chernobyl Series 2, Blocks A, B & V (1981)](https://imgur.com/a/chernobyl-series-2-blocks-b-v-1981-zkPIzIk). Die Jahresangabe stammt aus dem Titel der Sammlung. Herkunft, Revisionsstand und Übereinstimmung mit dem Bauzustand am 25. April 1986 sind nicht unabhängig bestätigt. Die Blattnummern folgen der Reihenfolge der 15 Bilder. Das Projekt enthält eigene Modellgeometrie. Die Scans bleiben beim Anbieter.

| Blätter | Modellhöhen in Metern | Begehbare Bereiche je Höhe |
| --- | --- | --- |
| 1 bis 5 | 0 · 3 · 6 · 9 · 12,50 | 36 · 38 · 42 · 47 · 32 |
| 6 bis 10 | 19,50 · 22,30 · 27 · 31,50 · 35,50 | 32 · 35 · 32 · 21 · 24 |
| 11 bis 13 | 39,50 · 43 · 49,95 | 16 · 10 · 16 |
| 14, gemeinsamer Zwischenbau | 46,60 · 50,80 · 55 | 20 · 19 · 16 |
| 15, gemeinsamer Zwischenbau | 61 · 67 | 17 · 9 |

Im [Raummodell](src/blueprints.js) liegt der lokale Ursprung an Achse 47 / Л. Das Achsraster ist mit 6 m angesetzt. Die Grundrisse wurden von Hand als rechteckige Gruppen nachgezeichnet. Unklare Teilungen sind zusammengefasst oder ergänzt. Einzelne Funktionen und Raumnummern sind Lesarten der Scans und können falsch zugeordnet sein. +22,30 m beruht auf einer Interpretation von Höhenvermerken. Zwischenpodeste und Versprünge wie +29,50, +31,80 oder +41,10 m sind nicht als eigene Pläne erfasst. Die Zählung erfasst auch Erschließungsflächen und Modellräume ohne historische Nummer.

Die [Vergleichszeichnung im CDC-Archiv, PDF-Seite 149](https://stacks.cdc.gov/view/cdc/218185/cdc_218185_DS1.pdf#page=149) hilft bei der Zuordnung der Säle 402/4 und 402/3 sowie benachbarter Raumgruppen. Für die Räume unter der Reaktorhalle dient eine [Abbildung bei Bogatov und Mitautoren, PDF-Seite 17](https://www.hwinfo.com/Chernobyl/Documents/post%20accident/half_an_hour_after_the_beginning_of_the_accident.pdf#page=17) zum Vergleich. Die [Fotodokumentation von Carl Willis](https://carlwillis.wordpress.com/tag/chernobyl/) gibt Anhaltspunkte für die Anordnung und Erscheinung der Pumpensäle. Die Ausstattung der Räume und die dargestellten Lichtverhältnisse sind Interpretationen.

Die [Raumdarstellung](src/block.js) verwendet abgeleitete Wandabschnitte, Öffnungen und eine Auswahl wiederkehrender Einrichtungsgruppen. Der Aufzug und die Türen verbinden die modellierten Räume für die Erkundung. Der [Erreichbarkeitstest](atlas.test.js) untersucht in Schritten von 25 cm, ob die Raummitten bei geöffneten Türen erreichbar sind. Die Mittelpunkte hoher Säle werden auf darüberliegenden Schnitten als Lufträume behandelt. Das Verfahren prüft das Modell, ohne eine historische Türposition oder einen vollständigen Raumkatalog zu belegen.

Die neun Ebenen unter **P** gehören zum älteren, schematischen Rundgang mit durchgehendem Treppenhaus. Die [Reaktorhalle](dist/Galerie.jpg) ist eine separate, längere Szene. Eine Tür auf +35,50 m und die gelbe Hallenfläche verbinden beide Modelle. Lage und Größe dieser Szene sind nur näherungsweise mit dem Blatt 10 verknüpft. Es wäre falsch, die neun Ebenen zu den 18 Planebenen zu addieren.

## Stadtgebiet von Prypjat

Die [Stadtkarte](dist/Stadtplan.jpg) verwendet einen aktuellen [OpenStreetMap-Ausschnitt](https://api.openstreetmap.org/api/0.6/map.json?bbox=30.024,51.387,30.086,51.425) von 30,024° bis 30,086° Ost und 51,387° bis 51,425° Nord. Als historische Orientierung zu den fünf Wohnvierteln dient das [Stadtszenario der IAEA-Arbeitsgruppe EMRAS](https://www-ns.iaea.org/downloads/rw/projects/emras/2nd-combined-meeting/scenario-urban-wg-ukr.pdf).

**Kartendaten © [OpenStreetMap-Mitwirkende](https://www.openstreetmap.org/copyright).** Die aus OpenStreetMap abgeleitete Datenbank [src/city-data.js](src/city-data.js) wird unter der [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/) bereitgestellt. Der [Importer](import-city.mjs) verarbeitet einen lokal gespeicherten JSON-Ausschnitt mit `node import-city.mjs map.json`. Der Online-Bestand kann sich ändern.

- Der Bezugspunkt liegt bei 30,056° Ost und 51,406° Nord. In der lokalen Näherung entspricht ein Grad Länge 69.580 m und ein Grad Breite 111.250 m. Die Daten sind auf Dezimeter gerundet. Die Rundung beschreibt die Speicherung und sagt nichts über die Vermessungsgenauigkeit aus.
- Die Daten enthalten 755 Gebäudeumrisse, 628 Straßen- und Wegabschnitte, fünf Gleisabschnitte sowie Wasser-, Grün-, Platz- und Sportflächen. Ein Umriss kann einen Teil eines Gebäudes oder eine Überdachung darstellen. Der Import übernimmt ausgewählte Außenringe und lässt einzelne Dubletten sowie separat modellierte Objekte aus. Höfe, Geländeformen und Ufer sind vereinfacht.
- Gebäudehöhen beruhen auf eingetragenen Geschosszahlen, geschätzten Höhen oder Ersatzwerten mit 3,05 m je Geschoss. Fassaden, Balkone, Beschriftungen, Fahrgeschäfte, Fahrzeuge und Bepflanzung sind modelliert. Für die Innenansichten verwendet die Engine je nach Nutzung eigene Geschosshöhen.
- Für 1986 und 2019 gilt derselbe Kartenausschnitt. Bewuchs, Alterung, Licht und einzelne Objekte ändern sich. Der heutige Grundriss kann spätere Umbauten enthalten und frühere Bauten auslassen. Kraftwerk und Stadt sind eigenständige Szenen. Die Verbindungsstrecke ist ausgelassen.

## Innenräume in Prypjat

Von 755 Umrissen sind 52 Dächer und ein offener Durchgang. Die 702 geschlossenen Umrisse umfassen auch Gebäudeteile, Anbauten und Nebengebäude. Zu 236 dieser Umrisse gibt es Adressangaben im importierten Kartenausschnitt. Die Nummern im [Gebäudeverzeichnis](dist/Gebaeude.jpg) bezeichnen Einträge im Modell. Die Zählung lässt keine Rückschlüsse auf die genaue Zahl der Häuser, Wohnungen oder Zimmer in Prypjat im April 1986 zu.

Für den gesamten Ausschnitt liegen dem Projekt keine vollständigen, bemaßten historischen Innenpläne vor. Für die folgenden Details gibt es öffentliche Anhaltspunkte.

| Ort | Beleg und Umsetzung |
| --- | --- |
| Schwimmhalle Lasurnyj | [FindWay](https://www.find-way.com.ua/oblast/chornobylska-zona/prypiat/basein-lazurnyi-pryp-iat) nennt 25 m Länge, fünf Bahnen, etwa 1,2 m Tiefe am flachen Ende und bis zu 4 m bei den Sprungplattformen. Der Bericht beschreibt außerdem ein Kinderbecken, Räume für Gymnastik und Basketball sowie die Nutzung bis 1998. [Geometki](https://geometki.com/places/65f535a64178f-basseyn-lazurnyy-pripyat) beschreibt ebenfalls fünf Bahnen und zwei Sprunghöhen. Das sind Ortsbeschreibungen. Ein bemaßter Bestandsplan lag für den Abgleich nicht vor. |
| Kulturpalast Energetik | [Fotoabgleich und Grundriss](#kulturpalast-energetik-im-detail) dokumentieren die Platzfassade, das Raumprogramm und die Grenzen der Typenpläne. |
| Café Prypjat | Das [ukrainische Mosaikarchiv](https://sovietmosaicsinukraine.org/en/mosaic/820) und [Innenaufnahmen auf Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:Stained-glass_window_in_Cafe_Pripyat) dokumentieren die Farbverglasung. Die beiden grafischen Motive, [Uferterrasse, Schiffsanleger und Tragflächenboot](#café-prypjat-und-flusshafen-im-detail) sind eigene Entwürfe. |
| Wohnblöcke | Die [Grundrisstypen der Serie 111-96](https://neagent.org.ua/planuvannia-kvartyr/seriia-96/) geben Anhaltspunkte zur Gliederung in Wohnräume, Küche, Diele und Bad. Es fehlt die Zuordnung eines konkreten Planblatts zu jeder Adresse. Auch die Beispielwohnung am Prospekt Budivelnykiv 15 ist eine freie Aufteilung. |
| Hotel Polissja | Fotos zeigen das Fassadenraster. Die [Zahl der Zimmer und die Geschosshöhen](#hotel-polissja-im-detail) sind Näherungen. |
| Krankenhaus Nr. 126 | [Hauptbau und Empfang](#krankenhaus-nr-126-мсч-126-im-detail) folgen heutigen OpenStreetMap-Umrissen. Raumaufteilung, Krankenwagen und medizinische Einrichtung sind Modellinterpretationen. |
| Kino Prometej & Musikschule | Kino Prometej ([OSM 84141486](https://www.openstreetmap.org/way/84141486)) und Musikschule ([OSM 84141772](https://www.openstreetmap.org/way/84141772)) folgen heutigen Umrissen. Mosaikfries, Vorführraum, Konzertflügel und die Prometheus-Statue (1986 auf dem Kinovorplatz, 2019 am KKW-Haupteingang) sind rekonstruierte Modellergänzungen. |
| Feuerwache СВПЧ-6 & Mittelschule Nr. 3 | Feuerwache ([OSM 84141514](https://www.openstreetmap.org/way/84141514)) und Mittelschule Nr. 3 ([OSM 3864267](https://www.openstreetmap.org/way/3864267)) folgen heutigen Umrissen. Schlauchturm, Löschfahrzeuge (АЦ-40), Alarmzustand am 26. April, Sportplatz, Chemieraum, Tafel und Aula sind Modellinterpretationen. |
| Busbahnhof, Postamt & Kaufhaus | Busbahnhof ([OSM 84141949](https://www.openstreetmap.org/way/84141949)), Postamt mit Fernmeldezentrale ([OSM 84141435](https://www.openstreetmap.org/way/84141435)), Kaufhaus „Uniwermag“ ([OSM 84141651](https://www.openstreetmap.org/way/84141651)), Handelszentrum & Gastronom ([OSM 4122139](https://www.openstreetmap.org/way/4122139)), Stadtapotheke ([OSM 279251230](https://www.openstreetmap.org/way/279251230)) und Café Olympia ([OSM 84141584](https://www.openstreetmap.org/way/84141584)) folgen heutigen Umrissen. Bahnsteigdach, Wartebänke, Postschalter, Telefonzellen, АТС-Relaisräume, Kühltheken, Einkaufswagen, Apothekenschrank und Sportbuffet sind Modellrekonstruktionen. |
| Werk Jupiter, Stadtverwaltung & Awanhard | Werk Jupiter ([OSM 11578989](https://www.openstreetmap.org/way/11578989)), Stadtverwaltung ([OSM 84141252](https://www.openstreetmap.org/way/84141252)) und Sportkomplex Awanhard ([OSM 84141824](https://www.openstreetmap.org/way/84141824)) folgen heutigen Umrissen. Werkhallen, Testroboter, Dosimetrielabor, Krisenstabsraum und Sporthallenausstattung sind Modellinterpretationen. |
| Bahnhof Janow, Kindergärten & Kliniken | Bahnhof Janow ([OSM 84141636](https://www.openstreetmap.org/way/84141636)), die 17 Kindergärten (u. a. [OSM 84141641](https://www.openstreetmap.org/way/84141641)), fünf Gewächshäuser ([OSM 84141661](https://www.openstreetmap.org/way/84141661)), Entbindungsstation ([OSM 84141285](https://www.openstreetmap.org/way/84141285)) und Kinderklinik ([OSM 84141463](https://www.openstreetmap.org/way/84141463)) folgen heutigen Umrissen. Der zweiteilige Dieseltriebzug (ДР1А), Kinderkrippen, Spieltische, Pflanztische, Säuglingsbetten sowie der synthetische Dosimeter-/Wellenton sind Modellergänzungen. |
| Bootshaus & Dachlandschaft | Das Bootshaus am Fluss ([OSM 279285777](https://www.openstreetmap.org/way/279285777)) folgt seinem Kartenumriss; Slipp, Steg, Motorboote, die 14 Dachwappen auf den sieben 16-Geschossern und die Dachaufschriften auf `175495067` und `84141610` sind Modellrekonstruktionen. |
| Schule Nr. 1, СПТУ-25, Raduga & Neubaugebiet | Mittelschule Nr. 1 ([OSM 291269234](https://www.openstreetmap.org/way/291269234)), Berufsfachschule СПТУ-25 ([OSM 84141921](https://www.openstreetmap.org/way/84141921)), Kaufhalle „Raduga“ ([OSM 84141360](https://www.openstreetmap.org/way/84141360)) und der Rohbau im 6. Mikrodistrikt ([OSM 84141709](https://www.openstreetmap.org/way/84141709)) folgen heutigen Umrissen. Zivilschutzraum, Teileinsturz 2019, RBMK-Schulungspult, Kronleuchter, Klaviere und die drei Kräne КБ-403 sind Modellergänzungen. |
| Prospekt-Lenina-Mosaike & Läden | Buchhandlung „Druschba“ ([OSM 231386602](https://www.openstreetmap.org/way/231386602)), Bäckerei „Kolosok“ ([OSM 231386601](https://www.openstreetmap.org/way/231386601)), Kaufhaus „Kinderwelt“ ([OSM 84141649](https://www.openstreetmap.org/way/84141649)) und die Pavillons am Prospekt Lenina folgen heutigen Umrissen. Die sechs Attika-Mosaike nutzen eigene Bildstudien im Stil von [Soviet Mosaics in Ukraine](https://sovietmosaicsinukraine.org/). |
| СЕС, Infektionsabteilung & Wohnheim | Gesundheitsamt СЕС ([OSM 84141779](https://www.openstreetmap.org/way/84141779)), Infektionsabteilung ([OSM 84141762](https://www.openstreetmap.org/way/84141762)) und Arbeiterwohnheim Lasarewa 8 ([OSM 84141224](https://www.openstreetmap.org/way/84141224)) folgen heutigen Umrissen. Messmast, Laborausstattung, Isolationsbox, Autoklaven, Gemeinschaftsküche, „Roter Winkel“ und Arbeiterzimmer sind Modellinterpretationen. |
| Block-4-Kammern & Nebenbau-Dächer | Barboter-Becken (`012/5–8`, `012/13–16` auf 0/+3 m), Unterreaktorraum `305/2` (+9 m) und die schematische Korium-Verortung („Elefantenfuß“) in `210/7` (+6 m) sowie die Dachaufbauten auf Dieselhallen, Gaswerk, Gasspeicher und Wasseraufbereitung (`src/site.js`) sind Modellstudien nach den oben zitierten Grundrissen. |
| Miliz (МВС), Möbelhaus „Mebli“ & Schulen Nr. 2 / 5 | Stadtabteilung der Miliz ([OSM 84141706](https://www.openstreetmap.org/way/84141706)), Möbelhaus „Mebli“ ([OSM 260103129](https://www.openstreetmap.org/way/260103129)), Mittelschule Nr. 5 ([OSM 7618286](https://www.openstreetmap.org/way/7618286)) und Mittelschule Nr. 2 ([OSM 2815251](https://www.openstreetmap.org/way/2815251)) folgen heutigen Umrissen. Streifenwagen, Arrestzelle, Konzertflügel, Schulbibliothek, Pionierzimmer und Werkraum sowie die 2019-Trennwand in der Maschinenhalle (`x = 62,5 m`) sind Modellrekonstruktionen. |
| Schule Nr. 4, Speisekombinat, АТП & Uferstraße 4 | Mittelschule Nr. 4 ([OSM 2815667](https://www.openstreetmap.org/way/2815667)), Speisekombinat & Restaurant ([OSM 84141864](https://www.openstreetmap.org/way/84141864)), Kraftfahrzeugbetrieb АТП ([OSM 84141738](https://www.openstreetmap.org/way/84141738)) und das Spezialisten-Wohnheim an der Uferstraße 4 ([OSM 209650391](https://www.openstreetmap.org/way/209650391)) folgen heutigen Umrissen. Abklingbecken/KT-Behälter in der Reaktorhalle, Separatoren-Schäden (`804/4`, `804/3`), Biologieraum, Ausgabelinie, bleigepanzerte ЗИЛ-130 auf Hebebühnen und Ingenieurswohnung sind Modellrekonstruktionen. |
| Schaltanlage 330/750 kV, Block-4-Filterstation (`7001`), Messraum (`304/4`), „Fujiyama“, Großgewächshaus & Garagen | Die sieben 16-Geschosser „Fujiyama“ ([OSM 84141390](https://www.openstreetmap.org/way/84141390) u. a.), Großgewächshaus ([OSM 279299678](https://www.openstreetmap.org/way/279299678)) und Garagenkooperative „Energetik“ ([OSM 260103128](https://www.openstreetmap.org/way/260103128)) folgen heutigen Umrissen. Druckluftschalter ВВБ-330/ВНВ-750 und Trenner РНДЗ/ТФКН, HEPA-Filterbänke samt РКС-2/„Калина“-Monitor (`7001`), СФКРЕ-Schränke (`304/4`), Aufzugshalle, Panoramawohnung mit Kalender vom 26. April, Hydroponik-Beete und Garagenboxen (`ВАЗ-2101`, `Дніпро МТ-10`, Aluminiumboot) sind Modellrekonstruktionen. |
| РГК-Verteilerräume (`404/4`, `404/3`), Gebläsehalle `5004`, Leitwarte 3 (`БЩУ-3`), Haupttribüne, Elektrowaren, Zahnpoliklinik & Milchbar | Stadiontribüne Awanhard ([OSM 84141566](https://www.openstreetmap.org/way/84141566)), Haushalts- & Elektrowaren ([OSM 260103187](https://www.openstreetmap.org/way/260103187)), Zahnpoliklinik Ognewa 4 ([OSM 508438413](https://www.openstreetmap.org/way/508438413)) und Milchbar & Feinkost Lenina 27A ([OSM 443441969](https://www.openstreetmap.org/way/443441969)) folgen heutigen Umrissen. РГК-Kollektoren mit 22 Steigrohren und ШТОРМ-Gebern (`404/4`, `404/3`), ВДН-26-Gebläse (`5004`), Zeitstände von Leitwarte 3 (1986 mit ВЧ-Telefon/ДП-5В, 2019 nach Stilllegung 15. Dezember 2000), Sprintbahn, Sprecherkabine, Електрон-TV-Wand, УС-30-Zahnarztstühle und Воронеж-2-Mixer sind Modellrekonstruktionen. |
| САОР-Pumpen (`018/2`), Kranantrieb (`1004/2`), 6-kV-Schaltanlage (`1313/8`), Großbäckerei, „Pobut“, Physiotherapie & „Berjoska“ | Großbäckerei Хлібозавод ([OSM 84141698](https://www.openstreetmap.org/way/84141698)), Dienstleistungshaus „Pobut“ ([OSM 84141816](https://www.openstreetmap.org/way/84141816)), Poliklinik & Physiotherapie ([OSM 776620978](https://www.openstreetmap.org/way/776620978)) und Lebensmittel „Berjoska“ ([OSM 84141367](https://www.openstreetmap.org/way/84141367)) folgen heutigen Umrissen. ЦН-150-Pumpen (`018/2`), Hubwinden & ПЗК (`1004/2`), КРУ-6-кВ-Schaltfelder & Auslauftest-Oszillograf (`1313/8`), Tunnelofen ФТЛ-2, Friseursalon, Fotoatelier, ОРК-21-Quarzstrahler und Feinkosttheke sind Modellrekonstruktionen. |
| Entgaser (`617/4`, `617/3`), Armaturen (`702/2`), АКРБ (`302/3`), Dampfwäscherei, „Okean“, Haushaltswaren & Blumenladen (60 `featured`-Gebäude) | Stadtbadehaus & Dampfwäscherei ([OSM 209878495](https://www.openstreetmap.org/way/209878495)), Fischgeschäft „Okean“ ([OSM 84141756](https://www.openstreetmap.org/way/84141756)), Haushaltswaren Lenina 29A ([OSM 443441970](https://www.openstreetmap.org/way/443441970)) und Blumen & Geschenke Lenina 12A ([OSM 231386600](https://www.openstreetmap.org/way/231386600)) folgen heutigen Umrissen. ДП-3200-Entgaser, ГПК/БРУ-К-Ventile, АКРБ-03-Strahlungstafel, КП-214-Waschtrommeln, Lebendfisch-Becken, Emaille-Inseln und Blumenkaskade sind Modellrekonstruktionen. |
| Wartungshalle (`803/2`), Zuluftzentrale (`915/4`), Motorensaal (`6001`), Jugend- & Sportcafé, Zentrallager & Sportwaren (64 `featured`-Gebäude) | Jugend- & Eiscafé ([OSM 245757483](https://www.openstreetmap.org/way/245757483)), Sportcafé ([OSM 84141912](https://www.openstreetmap.org/way/84141912)), Zentrallager ([OSM 209650390](https://www.openstreetmap.org/way/209650390)) und Sport- & Touristikwaren ([OSM 84141664](https://www.openstreetmap.org/way/84141664)) folgen heutigen Umrissen. РЗМ/СУЗ-Wartung, КТ-120-Lüftungszüge, АД-320-Booster, Kleinkunstbühne, Billard-/Schachcafé, ЕП-103-Stapler, Zelt, Faltkajak „Салют“ und Fahrräder sind Modellrekonstruktionen. |
| Bypass-Reinigung (`504/4`, `504/3`), КЦТК (`706/4`, `706/3`), Antriebe (`5002`), Kunstschule, Restaurant, Textilhaus & Druckerei (68 `featured`-Gebäude) | Kinderkunstschule ([OSM 84141801](https://www.openstreetmap.org/way/84141801)), Restaurant „Polissja-Terrasse“ ([OSM 205936235](https://www.openstreetmap.org/way/205936235)), Textilhaus „Switanok“ ([OSM 209878497](https://www.openstreetmap.org/way/209878497)) und Stadtdruckerei ([OSM 260106817](https://www.openstreetmap.org/way/260106817)) folgen heutigen Umrissen. ФСД-2000-Filter, КЦТК-Tafeln, ДАЗО-15-49-Motoren, Staffeleien, Bankett-/Tanzsaal, Stoffrollen und ПОЛ-54-Presse sind Modellrekonstruktionen. |
| Drainage (`105/2`), Werkstatt (`412`), Filtergang (`2016/2`), Zivilschutzlager, Fernwärmestation, Konditorei & „Melodija“ (72 `featured`-Gebäude) | Sanitäts- & Zivilschutzlager ([OSM 209878494](https://www.openstreetmap.org/way/209878494)), Fernwärme- & Umspannstation ([OSM 260106818](https://www.openstreetmap.org/way/260106818)), Teestube „Tschajna“ ([OSM 209878492](https://www.openstreetmap.org/way/209878492)) und Schallplatten-/Fotohaus „Melodija“ ([OSM 84141690](https://www.openstreetmap.org/way/84141690)) folgen heutigen Umrissen. ЦНС-60-Pumpen, 1К62-Drehbank, АУ-1500-Filter, ГП-5-Kisten, ВВП-Wärmetauscher, Samoware und Vinyl-Tröge sind Modellrekonstruktionen. |
| Luftkanäle (`805/4`, `805/3`), Elektrowerkstatt (`220/2`), Telemetrie (`1006/8`), Baustoffdepot, Stadtarchiv, Schuhhaus & „Rubin“ (76 `featured`-Gebäude) | Baustoffdepot ([OSM 84141704](https://www.openstreetmap.org/way/84141704)), Stadtarchiv ([OSM 84141747](https://www.openstreetmap.org/way/84141747)), Schuhhaus „Wzutja“ ([OSM 84141909](https://www.openstreetmap.org/way/84141909)) und Uhren-/Optiksalon „Rubin“ ([OSM 529047114](https://www.openstreetmap.org/way/529047114)) folgen heutigen Umrissen. КЛОП-Klappen, Wickeldrehbank, УИМ-2-Racks, Holzstapel, Aktenregale, Schuhbänke und Schmuckvitrinen sind Modellrekonstruktionen. |
| Zuluft+43 (`2001/4`, `2001/2`), Speisewasser (`609/2`), Dekon (`819/2`), Gästehaus, Lokwerkstatt, Betonwerk & ОСВОД (80 `featured`-Gebäude) | Gästehaus „Energetik“ ([OSM 776574365](https://www.openstreetmap.org/way/776574365)), Lokwerkstatt Janow ([OSM 278742840](https://www.openstreetmap.org/way/278742840)), Betonfertigteilwerk ([OSM 278742866](https://www.openstreetmap.org/way/278742866)) und Wasserrettung ОСВОД ([OSM 279285775](https://www.openstreetmap.org/way/279285775)) folgen heutigen Umrissen. КСК-4-Lufterhitzer, Ultraschall-Dekon-Becken, Radsätze, Kassettenformen und Rettungsboot sind Modellrekonstruktionen. |
| Sanitärschleuse (`815/4`), Messraum Süd (`304/3`), Kranwerkstatt (`1007/4`), Schreibwaren, Kesselhaus, Kühlhaus & Blutspende (84 `featured`-Gebäude) | Schreibwaren „Schkoljar“ ([OSM 84141670](https://www.openstreetmap.org/way/84141670)), Kesselhaus ([OSM 84141470](https://www.openstreetmap.org/way/84141470)), Kühlhaus ([OSM 279247051](https://www.openstreetmap.org/way/279247051)) und Blutspende-Pavillon ([OSM 777482144](https://www.openstreetmap.org/way/777482144)) folgen heutigen Umrissen. РЗБА-04-Portale, СФКРЕ-Schränke, ДКВР-10-Kessel, Kühlkammern und Laborbank sind Modellrekonstruktionen. |
| Zuluft Süd (`915/3`), Abluft (`5001`), ГЦН (`431`), Lebensmittelbasis, Reinigung, Reparaturhof & Wasserwerk (88 `featured`-Gebäude) | Lebensmittelbasis ОРС ([OSM 247137514](https://www.openstreetmap.org/way/247137514)), Chemische Reinigung ([OSM 278114673](https://www.openstreetmap.org/way/278114673)), Schuster-/Rundfunkreparatur ([OSM 278119351](https://www.openstreetmap.org/way/278119351)) und Wasserpumpwerk ([OSM 247137503](https://www.openstreetmap.org/way/247137503)) folgen heutigen Umrissen. ВОД-30-Gebläse, КХ-014-Maschinen, Prüfstände und Д-320-Pumpen sind Modellrekonstruktionen. |

Die [Fototour](dist/Zeitvergleich-Wohnung.jpg) stellt gerenderte Modellansichten einander gegenüber. Testbild und Geräusch des Fernsehers sind synthetisch. Auch fehlende Polster, beschädigte Vorhänge und Verwitterung sind gestalterische Entscheidungen. Die Bilder liefern keinen Beleg für den tatsächlichen Zustand einer Wohnung.

Die [Grundrissberechnung](src/town-plans.js) richtet die Kontur an einer langen Außenwand aus und nähert unregelmäßige Flügel in einem Raster von etwa 1,44 m an. Sie unterteilt die Flächen nach Nutzung und verbindet die Bereiche über Türen. Wo Nutzung oder Etagenzahl fehlen, verwendet sie Ersatzwerte. Als Geschosshöhen dienen 2,80 m für Wohnbauten, 3,05 m für Hotels, 3,80 m für Werkstätten, Lager und Gewächshäuser sowie 3,45 m für die übrigen Typen. Die im Grundriss angezeigten Längen sind aus der Modellgeometrie berechnet.

Die Engine lädt pro Etage eine eigene Szene. Ausblicke verwenden vereinfachte Nachbarfassaden und geschätzten Bewuchs. Positionen der Eingänge, Treppen, Fenster und Innenwände können von der Straßenansicht abweichen. Keller, Dachräume, technische Nebenräume und abweichende Nutzungen einzelner Etagen sind unvollständig. Der Zeitwechsel erhält die Begehbarkeit. Spätere Zerstörungen oder tatsächlich versperrte Zugänge werden nur angedeutet.

[Automatische Wegtests](town.test.js) prüfen alle 1.967 Modelletagen mit Einrichtung im ersten Zeitstand. Sie suchen auf einem 20-cm-Raster bei geöffneten Türen Verbindungen zu den Raumzielen, Ausgängen und Treppenpodesten. Hinzu kommen Bewegungstests in beiden Richtungen auf den Treppen der 257 dafür ausreichend breiten Gebäude und Stichproben für die drei Zeitstände. Bei vier schmalen Verbindungsbauten erfolgt der Etagenwechsel über die Karte.

## Etagen, Korridor und Zeitvergleich

Der [Gebäudeschnitt in INSAG-7](https://www.ilankelman.org/miscellany/chernobyl.pdf#page=95) ist die Grundlage für den Hallenboden bei +35,50 m und die Maschinenebene bei +12 m. Das [Transkript des Dokumentarfilms Chernobyl’s Café](https://www.journeyman.tv/film_documents/6658/transcript/) beschreibt den Goldenen Korridor in zehn Metern Höhe. Der [Kraftwerksbetreiber](https://www2.chnpp.gov.ua/en/infocenter/news/6594-eu-and-ebrd-representatives-visit-the-exclusion-zone-chornobyl-npp-and-csfsf-to-review-the-consequences-of-russian-attacks-on-nuclear-infrastructure-facilities) beschreibt die Verbindung entlang der Blöcke 1 bis 3 und die Besichtigung der Leitwarte 3.

Die gerippten goldfarbenen Paneele, Wandkästen, Bodenmuster und Lampen orientieren sich an der [Aufnahme der EBRD, PDF-Seite 38](https://www.ebrd.com/content/dam/ebrd_dxp/assets/pdfs/nuclear-safety/chernobyl-book.pdf#page=38). Das Foto belegt das Aussehen eines Ausschnitts zu einem späteren Zeitpunkt. Die Übertragung auf April 1986 und die übrigen Abschnitte ist eine gestalterische Entscheidung.

| Höhe im Modell | Begehbarer Ausschnitt | Einordnung |
| --- | --- | --- |
| +35,50 m | Reaktorhalle und Zugang zur Besuchergalerie | Hallenboden aus dem Schnitt. Galeriehöhe, Zugang und Treppe geschätzt. |
| +30, +25, +20, +15 m | Werkstatt, Lüftungshalle, Archiv und Kabelgalerie | Freie Aufteilung der Zwischenebenen. |
| +10 m | Goldener Korridor, Zugänge zur Leitwarte und Pumpenhalle, Räume der Blöcke 1 bis 3 | Korridorhöhe nach der Filmquelle. Im Modell sind die benachbarten Räume auf dieselbe Ebene gelegt. Die tatsächlichen Fußbodenhöhen und die Raumfolge dieser Räume sind nicht nachgewiesen. |
| +5 m | Umkleide und Waschbecken | Raum und Ebene frei gestaltet. |
| ±0 m | Werksgang und Eingang an Block 3 | Modellbezugsebene. Verlauf und Gebäudeeingang sind angenähert. |
| −5 m | Rohrstollen | Fiktive Untergeschossebene. Länge, Lage und Rohre sind szenische Ergänzungen. |

Der gerade Gang im Modell ist 804 m lang. Das ist die Strecke zwischen den modellierten Stirnwänden. Die Filmquelle beschreibt insgesamt über einen Kilometer. Echte Abzweigungen, weitere Abschnitte, spätere Trennwände und Umbauten sind unvollständig. Die Leitwarte von Block 3 ist frei nachgebildet. Schulungsraum und Messraum sind erfundene Beispielräume. Für den Zeitvergleich bleiben die modellierten Wege 1986 und 2019 offen. Daraus lässt sich kein historischer oder aktueller Zugangsweg ableiten.

## Pflanzen und Wasser

Die Wald-, Wasser- und Wegflächen stammen aus den OpenStreetMap-Daten der Stadt. Standort, Art, Höhe und Färbung der einzelnen Bäume sind frei gewählt. Sie folgen dem allgemeinen Eindruck von Fotografien: junge, lockere Pflanzungen im April 1986 und ein fast geschlossener Bestand aus Birken, Pappeln, Kiefern und Ahorn im Herbst 2019. Ein Baumkataster liegt nicht zugrunde.

- **April 1986** · Ein Teil der Laubbäume ist noch fast kahl, die übrigen tragen helles, lichtes Laub. Das Schilf ist strohfarben, weil im Frühjahr die Halme des Vorjahres stehen.
- **Herbst 2019** · Gras und Kräuter wachsen auf Freiflächen und in Plattenfugen. Unter dichten Kronen liegt Laub. Beides wird aus derselben Karte der Kronendichte abgeleitet.
- **Wasser** · Die Uferlinien stammen aus den Kartendaten, am Kraftwerk aus dem abgelesenen Plan. Der Wasserstand von 1,1 m unter Geländehöhe in der Stadt und 1,6 m am Kraftwerk ist geschätzt.
- **Umland** · Der Wald bis zum Horizont ist erfunden, sofern keine Kartenfläche vorliegt.

Zweige und Kräuter sind aus Scans von [ambientCG](https://docs.ambientcg.com/license/) (CC0) zusammengesetzt: [LeafSet006](https://ambientcg.com/a/LeafSet006), [LeafSet007](https://ambientcg.com/a/LeafSet007), [LeafSet010](https://ambientcg.com/a/LeafSet010), [LeafSet014](https://ambientcg.com/a/LeafSet014), [LeafSet019](https://ambientcg.com/a/LeafSet019), [LeafSet020](https://ambientcg.com/a/LeafSet020), [LeafSet021](https://ambientcg.com/a/LeafSet021), [LeafSet023](https://ambientcg.com/a/LeafSet023), [LeafSet024](https://ambientcg.com/a/LeafSet024), [Foliage001](https://ambientcg.com/a/Foliage001), [Foliage002](https://ambientcg.com/a/Foliage002), [Foliage003](https://ambientcg.com/a/Foliage003). Kiefernnadeln, Schilfrispen und kahle Zweige sind modelliert.

## Maschinenhalle

Die Halle ist rund 51 m breit und bot neben den Turbinen tatsächlich viel freie Fläche für Montage und Wartung. Bauform und Farben orientieren sich am [Archivfoto des Kraftwerks](https://chnpp.gov.ua/en/component/phocagallery/6-istoriya-en), am [Panorama der Maschinenhalle von 2018](https://chnpp.gov.ua/panorama/180/turbine.html) und an [Aufnahmen auf Wikimedia Commons](https://commons.wikimedia.org/w/index.php?search=Chernobyl+turbine+hall&ns6=1&title=Special:MediaSearch&type=image).

Zu jeder [Turbine K-500-65/3000](https://en.wikipedia.org/wiki/K-500-65/3000_steam_turbine) gehören Abscheider-Überhitzer des Typs СПП-500. Eine [Präsentation der TPU](https://portal.tpu.ru/SHARED/a/ANTON/education/aes/Tab1/10sist_SPP.pdf) nennt vier Stück je Turbine. Ihre genaue Aufstellung ließ sich nicht belegen. Lage und Maße der Behälter, Vorwärmer, Pumpen, Kabeltrassen und Montageplätze sind Annahmen.

## Was ist frei gestaltet?

Die [Etagenübersicht](dist/Etagen.jpg) beschreibt neun Modellhöhen. Das Treppenhaus ist begehbar. Der Aufzug wechselt direkt zum gewählten Podest. An drei Übergängen wechselt die Engine zwischen Innen- und Außenszene. Die Fotovorlagen in der [Projektbeschreibung](README.md) zeigen zum Teil andere Blöcke. Auch Maschinen, Anzeigen und die Eingangstreppen der Maschinenhalle sind visuelle Annäherungen.

Die Ansichten vom 25. und 26. April 1986 sowie von 2019 sind ausgewählte Vergleichszustände. Trümmer, Feuer, Rauch, Beleuchtung, Verwitterung und der Blick ins zerstörte Gebäude sind Interpretationen. Die späte Innenansicht zeigt keinen dokumentierten Begehungsweg unter der Hülle. Der Kühlteich ist angeschnitten. Die meisten Nebenbauten besitzen Außenhüllen. Es gibt keine durchgehende Rekonstruktion aller Räume und Stockwerke.

## Alltag und Evakuierung

Der Rundgang zeigt keine Menschen. Der Alltag orientiert sich allgemein an veröffentlichten Aufnahmen aus der Zeit vor dem Unfall, etwa bei [Atlas Obscura](https://www.atlasobscura.com/articles/pripyat-before-after) und [UkraineTrek](https://ukrainetrek.com/blog/cities/pripyat-before-the-chernobyl-disaster/).

Im Quellcode liegen abgeschaltete, frei erfundene Figuren. Ihre Körper, Haut, Haare und Kleidung stammen aus [MakeHuman](https://static.makehumancommunity.org/about/license.html) und dem Paket [MakeHuman System Assets](https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html), beide CC0. Daraus sind fünf Körper mit 14 erfundenen Gesichtern abgeleitet. Kittel, Mäntel, längere Röcke, Kappen, Schirmmützen, Helme, Kopftücher, Schulschürzen, Pionierhalstücher, Zöpfe mit Schleifen und drei Frauenfrisuren sind für diesen Rundgang ergänzt. Der Schnitt der Kleidung ist zeittypisch angenähert und keinem belegten Kleidungsstück nachgebildet.

### Evakuierung am 27. April 1986

Der [Bericht Wolkows an das Zentralkomitee der KPU](https://digitalarchive.umd.edu/document/pp-volkovs-report-central-committee-ukrainian-communist-party) nennt 1.125 Busse, 250 Lastwagen und 13:30 Uhr. Andere Veröffentlichungen, darunter [The Moscow Times](https://www.themoscowtimes.com/2011/04/21/the-day-a-soviet-paradise-stood-still-a6499) und [History.com](https://www.history.com/articles/chernobyl-disaster-timeline), weichen bei einzelnen Zahlen ab. Das Modell zeigt nur einen Ausschnitt mit höchstens 170 Fahrzeugen im Stadtkern. Aufstellung der Kolonnen, Gepäck und Streifenwagen mit Lautsprechern sind frei verteilt.

### Annahmen in der Stadt

| Bereich | Frei gestaltet oder geschätzt |
| --- | --- |
| Straßen und Höfe | Art und Lage von Bänken, Spielgeräten, Wäscheplätzen, Ständen, Telefonzellen, Fahrzeugen, Haltestellen und ihren Mosaiken, Fahnen und Kreidezeichnungen |
| Boden | Trampelpfade, Kanten, erneuerte und abgesackte Platten, Nadel- und Laubstreu |
| Häuser | Türen, Aushänge, Briefkästen, Leitungen, Balkoninhalte, Vorgärten und beleuchtete Fenster |
| Innenräume | Möbel, Speisen, Teppiche, Bücher, Bilder und Wandschmuck. Plakate, Lehrtafeln, Schulmosaike und das Wandbild im Foyer sind eigene Zeichnungen im Stil der Zeit |
| Kulturpalast und Schwimmhalle | Farben, Losungen und Lage des Wandbilds, Verglasung des Cafés, Ausstattung am Beckenrand |
| Freizeitpark | Gerüste und Material kurz vor der geplanten Eröffnung |
| 2019 | Verteilung von Schutt, Laub, umgestürzten Möbeln, Türblättern und Durchbrüchen |

Zum Vergleich dienten die Galerien von Chernobyl Gallery zu [Kulturpalast](https://www.chernobylgallery.com/galleries/palace-of-culture/), [Schwimmhalle](https://www.chernobylgallery.com/galleries/swimming-pool-azure/), [Café](https://www.chernobylgallery.com/galleries/cafe-pripyat/) und [Krankenhaus](https://www.chernobylgallery.com/galleries/pripyat-hospital/).

### Annahmen im Kraftwerk

Instrumente und Anzeigen der Leitwarte, Geräte und Leitungen der Nebenräume, Reparaturplatz im Pumpensaal, Montageplatz in der Maschinenhalle, Abspannportale an den Transformatoren, Fassadenanbauten, Heizleitungen, Lagerplätze, Kontrollstelle sowie Baustellen und Fahrzeuge an der Südstraße sind frei gestaltet. Dasselbe gilt für Löschfahrzeuge, Schläuche und Brandstellen in der Unfallnacht und für Strahler und Arbeitsspuren von 2019. Für die späten Ansichten wurden Fotoreportagen von [Podniesiński](https://www.podniesinski.pl/portal/sarcophagus-and-other-most-radioactive-places-in-chernobyl/), [RFE/RL](https://www.rferl.org/a/deep-inside-chernobyl-radioactive-ruins-update/31217207.html) und [PetaPixel](https://petapixel.com/2019/08/27/the-sarcophagus-photographing-the-most-radioactive-places-in-chernobyl) betrachtet.

Schritte, Motoren und der Walzer auf dem Platz werden vom Programm erzeugt. Es sind keine historischen Aufnahmen.

## Ausbau zur historisch überprüfbaren Rekonstruktion

1. **Den 25. April 1986 als Grundlage festlegen.** Einen datierten, bemaßten Gesamtplan und Bauzeichnungen mit Revisionsstand erfassen. Die Gebäudeliste pro Zeitstand führen und jede Ergänzung mit Planblatt, Datum und Beleg verknüpfen.
2. **Den Grundriss unabhängig kontrollieren.** An mindestens drei weit auseinanderliegenden, nicht kollinearen Punkten ausrichten. Weitere bekannte Abstände in beiden Achsen und eine Diagonale zur Kontrolle zurückhalten. Differenzen in Metern dokumentieren. Bei lokalen Verzerrungen die betroffenen Blätter getrennt einpassen.
3. **Block 4 geschossweise prüfen.** Die neun Modellhöhen mit den bemaßten Schnitten abgleichen. Die Raumfolgen zwischen Galerie, Leitwarte und Verbindungsgang an gemeinsamen Bauachsen ausrichten. Die frei gestalteten Treppen und Nebenräume durch belegte Bauteile ersetzen.
4. **Das Gelände vervollständigen.** Maschinenhalle und Blöcke 3, 2 und 1, Verwaltung und Werkstätten, Kanäle und Kühlteich, Schaltanlage sowie den damaligen Baufortschritt von 5 und 6 abgleichen. Pro Gebäude Grundriss, Höhen, Fassaden und begehbare Geschosse getrennt nachhalten.
5. **Änderungen je Zeitstand belegen.** Datierte Fotos aus vergleichbaren Blickrichtungen über das Modell legen. Bauzustände, Schäden und spätere Umbauten einzeln erfassen. Die bisherige Einordnung der Gebäude auf einzelne Räume und Bauteile erweitern.

Die automatischen Tests prüfen die Umsetzung der gewählten Modellmaße und die Laufwege. Historische Übereinstimmung muss mit unabhängigen Unterlagen nachgewiesen werden.

## Kulturpalast Energetik im Detail

**Grundlage** · Der [heutige Gebäudeumriss in OpenStreetMap](https://www.openstreetmap.org/way/9198635) gibt in den Projektkoordinaten einen gedrehten Rahmen von rund 86,0 × 70,4 m vor. Er schließt auch den unbebauten Hof zwischen den Flügeln ein. Vier angenäherte Rechtecke bilden die Gebäudeteile ab. Der Eingang liegt auf der Mittelachse der vorspringenden Glasfront. Die [Spielwelt](src/energetik.js), die Fassadenzeichnung unter **Q** und der Etagenplan teilen sich die Geometrie.

| Merkmal | Auswertung und Modellentscheidung |
| --- | --- |
| Platzfront | Auf der [historischen Frontalansicht](https://cs7.pikabu.ru/post_img/big/2017/12/30/8/15146380551861679.jpg) lassen sich 18 Felder zwischen den vertikalen Rippen zählen. Die [Schrägansicht](https://pretich.ru/a/11_chaes_aes_lenin_nuclear-zz.jpg) zeigt die vorspringende Front und den höheren Bühnenturm. Für die modellierte Front zwischen −13,65 und +43,00 m ergibt sich ein mittleres Raster von 56,65 / 18 ≈ 3,15 m. Die Genauigkeit des Kartenumrisses ist nicht bekannt. |
| Typenprojekt | [DomoPhoto](https://xn--d1aqfbaa1ao.xn--p1ai/building/80424/) ordnet Kurtschatowa 10 der Reihe 2С-06-9 beziehungsweise 2С-06-9/70 zu. Das [Verzeichnis der Typenbauten](https://photobuildings.com/projects/2736/) nennt 800 Plätze. Ein [Beitrag zur Stadtarchitektur](https://habr.com/ru/amp/publications/1029190/) beschreibt örtliche Anpassungen. Die im Spiel gesetzten 20 Reihen mit je 40 Sitzen sind eine plausible Verteilung für das Modell. Ein lokaler Bestuhlungsplan fehlt. |
| Bildbelege | Die [Fotoreihe der Chernobyl Gallery](https://www.chernobylgallery.com/galleries/palace-of-culture/) zeigt Treppen, Wandverkleidungen, Bühne, Becken, Sporthalle mit seitlicher Galerie, hohe Fenster, Dachträger und gelöste Dielen. [Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:Palace_of_culture_in_Prypyat) bietet weitere Ansichten. Das Bildmaterial diente dem Vergleich und wurde nicht in die Spielgrafik übernommen. |
| Räume | Die drei Modellebenen enthalten 15, 13 und 12 Bereiche. Der große Saal reicht über die oberen Geschosse. Sporthalle und Tanzsaal haben die doppelte Raumhöhe. Die Geschosshöhe von 4,22 m, die Lage der Räume, Türen, der breite Treppenlauf und die Maße von Bühne, Becken und Spielfeld sind Annahmen. Unterirdische Räume sind nicht rekonstruiert. |
| Platz und Zeitstände | Autos, Fahnen und Bepflanzung sind in historischen Ansichten sichtbar. Modelle, Kennzeichen, Positionen, Kiosk, Haltestelle, Konzertplakat, Fahrplan und Beschriftungen dienen der zeitlichen Einordnung. Der Zustand 2019 ist aus Aufnahmen verschiedener Jahre abgeleitet. Bäume, Schäden und verbliebene Einrichtungsgegenstände sind einzeln geschätzt. |

[Tests für den Kulturpalast](palace.test.js) prüfen die Übereinstimmung der Achsen von Innen- und Außenmodell, den Zugang über den Platz, alle Raumeinstiege, die Treppen und die Wiederholbarkeit der Geometrie. Diese Tests belegen die Konsistenz innerhalb des Modells. Eine historische Vermessung bleibt ausstehend.

## Hotel Polissja im Detail

Der Hauptbau folgt dem gedrehten Begrenzungsrechteck des heutigen [OpenStreetMap-Umrisses 357266685](https://www.openstreetmap.org/way/357266685). Das Rechteck misst rechnerisch 51,16 × 13,57 m. Diese Nachkommastellen beschreiben die Modellrechnung. Die historischen Außenmaße wurden nicht vermessen. Die Nebengebäude am Platz haben eigene Umrisse.

- **Platzfassade** · Auf der [historischen Aufnahme vom Platz](https://topgid.net/uploads/posts/2020-03/5e8358c9bba9f-7404-polese.jpeg) und den [Fassadenfotos bei Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:Polissya_hotel_(Pripyat)) sind die fünf großen Fensterreihen, das schmale obere Fensterband und der teilweise offene Dachaufbau zu erkennen. Im Modell liegen zwei große Fensterachsen links und zwölf rechts des Kerns. Der Schriftzug „ГОТЕЛЬ ПОЛІССЯ“ ist aus einzelnen Streben aufgebaut.
- **Geschosse** · [FindWay](https://find-way.com.ua/en/oblast/chornobylska-zona/prypiat/hotel-polissia-prypiat) beschreibt abweichende Zählweisen. [DomoPhoto](https://domophoto.ru/building/298499/) führt acht Geschosse. Die [Modellfassung](src/polissya.js) hat ein Erdgeschoss mit Foyer und Speisesaal, fünf Gästeetagen und eine als Technikgeschoss interpretierte sechste Etage über dem Erdgeschoss. Als achte begehbare Ebene zählt die offene Dachterrasse. Ihre Höhe von 21,35 m ergibt sich aus sieben angenommenen Geschosshöhen von jeweils 3,05 m.
- **Zimmer** · FindWay nennt rund 80 Zimmer. Die im Modell gewählte gleichmäßige Verteilung von 16 Zimmern pro Gästeetage orientiert sich an den fünf großen Fensterreihen. Es fehlt ein historischer Beleg für diese Aufteilung. Die 108 Plätze im [Typenkatalog 284-5-12](https://tipdoc.ru/catalog/14107/1623817/) sind eine Kapazitätsangabe. Die [Zuordnung zum Typenbau](https://domophoto.ru/building/298499/) ist uneinheitlich. Ein [Beitrag zur Rekonstruktion](https://habr.com/ru/amp/publications/1029190/) beschreibt örtliche Anpassungen.
- **Einrichtung und Zeitstände** · [Innenaufnahmen](https://commons.wikimedia.org/wiki/Category:Interiors_of_Polissya_hotel_(Pripyat)) dienen als Orientierung. Lage der Zimmer, Nummern wie 414, Möblierung, Uhr, Alterung, Schäden und Bepflanzung des Platzes sind modelliert und für die gewählten Tage nicht einzeln nachgewiesen. Die Fotos dienen dem Abgleich und sind nicht Bestandteil des Spiels.

[Automatische Hoteltests](hotel.test.js) prüfen die Ausrichtung des Eingangs, eindeutige Zimmernummern, freie Türöffnungen und die Treppe zum Dach. Der [Etagenplan](dist/Zimmerplan.jpg) und die [Fassadenansicht](dist/Hotelquellen.jpg) zeigen die gewählte Interpretation.

## Lasurnyj im Detail

Die [Aufnahme mit Blick zum Sprungturm](https://commons.wikimedia.org/wiki/File:Azure_Swimming_Pool_in_Pripyat,_Ukraine.jpg) zeigt das Tragwerk der Decke, die Plattform mit schräger Stütze, die Fenster hinter dem Turm und die Galerie an einer Längsseite. Im [Gegenblick der Chernobyl Gallery](https://www.chernobylgallery.com/galleries/swimming-pool-azure/) sind die Uhr, die zweite Stirnseite, fünf Markierungen und die Heizkörper zu sehen. Die Fotos dienen dem visuellen Abgleich. Die [entsprechende Kameraposition im Modell](https://trapanotto.github.io/chernobyl/#fensterfront-2019) ist angenähert. Die Fotos sind weder als Texturen noch als Hintergrund eingebaut.

Der [Modellschnitt](src/azure.js) verläuft auf 25 m Länge über die folgenden Punkte. Die Höhen beziehen sich auf den Wasserspiegel. **Q** zeichnet den Schnitt aus denselben Daten.

| Abstand vom flachen Ende | Tiefe | Herkunft |
| ---: | ---: | --- |
| 0 m | 1,20 m | gerundete Beschreibung bei FindWay |
| 10,50 m | 1,62 m | geschätzter Beginn der steileren Schräge |
| 17,10 m | 4,00 m | geschätzter Beginn des tiefsten Bereichs |
| 25 m | 4,00 m | beschriebene Maximaltiefe am Turm |

Aus dem angenommenen Bahnabstand von 2,50 m folgt eine Modellbreite von 12,50 m. Ebenfalls geschätzt sind der Höhenversatz zwischen Umgang und Wasser von 16 cm, die beiden Sprunghöhen von rund 3 und 5 m, die Höhe des Hallenraums von 10,56 m, die Galeriebreite von 2,56 m und das Lehrbecken von 7,50 × 4,50 m. Die Platzierung der Nebenräume und die Verteilung über vier Modellebenen sind interpretativ. Die zwei Aprilansichten verwenden eine gefüllte Halle. Die konkreten Schäden von 2019, die Bäume und das wählbare Wetter sind inszeniert.

## Freizeitpark Prypjat

[Radio Svoboda](https://www.radiosvoboda.org/a/ekskursija-przpjattu/30415305.html) nennt den 1. Mai 1986 als geplanten Eröffnungstermin. Die drei Ansichten im Rundgang zeigen abgestellte Fahrgeschäfte. Ob und wann einzelne Probefahrten stattfanden, lässt das Modell offen.

### Kartenmaße

Die Koordinaten in [park.js](src/park.js) beziehen sich auf das Meterraster des Stadtimports. Aus den Eckpunkten der heutigen Umrisse wurden Seitenlängen, Mittelpunkte und Richtungen berechnet und gerundet. Die Nachkommastellen beschreiben das Modell. Für eine historische Vermessung fehlen datierte Bestandspläne und Höhenangaben zu den einzelnen Bauteilen.

| Teil | Maße im Modell | Öffentlicher Umriss |
| --- | --- | --- |
| Riesenrad | etwa 24,57 × 3,39 m im Lageplan, getrennt von Höhe und Speichenradius | [OSM 205936308](https://www.openstreetmap.org/way/205936308) |
| Karussell | Durchmesser rund 14 m | [OSM 205936759](https://www.openstreetmap.org/way/205936759) |
| Bootsschaukeln | etwa 14,07 × 5,76 m | [OSM 776370762](https://www.openstreetmap.org/way/776370762) |
| Fahrbahn | etwa 24,15 × 8,70 m | [OSM 278811221](https://www.openstreetmap.org/way/278811221) |
| Dach | etwa 25,32 × 10,55 m, eigene Längsachse | [OSM 776374098](https://www.openstreetmap.org/way/776374098) |

[Platzfläche](https://www.openstreetmap.org/way/340476810), [Kasse am Rad](https://www.openstreetmap.org/way/769145670) und [Kasse am Autoscooter](https://www.openstreetmap.org/way/769145671) ergänzen die Orientierung. Kartendaten © [OpenStreetMap-Mitwirkende](https://www.openstreetmap.org/copyright), ODbL 1.0. Die Positionen von Bäumen und Wagen, Geländeröffnungen, Stufen, Innenausstattung der Wagen sowie der Zustand der Nebenanlagen sind Annahmen.

### Abgleich mit Fotografien

- [FindWay](https://www.find-way.com.ua/uk/oblast/chornobylska-zona/prypiat/park-rozvah-prypiat) nennt rund 26 m für die Höhe, 16 Gondeln und 12 bis 15 Wagen. Auf der [Gesamtansicht](https://commons.wikimedia.org/wiki/File:Amusement_Park_-_Pripyat.jpg) und einer [Aufnahme von 2015](https://commons.wikimedia.org/wiki/File:Chernobyl_Exclusion_Zone_(2015)_62.JPG) lassen sich 20 Aufhängungen zählen. Das Modell folgt dieser Zählung. 26 m bezeichnen den Abstand vom Boden zum höchsten Dachpunkt. Nabenhöhe, Durchmesser des Speichenkreises und Maße der Körbe sind daraus geschätzt.
- Das [Detailfoto vom Einstieg](https://commons.wikimedia.org/wiki/File:Park_in_Prypyat_3_-_Wikiexpedition_2013.JPG) zeigt gewellte gelbe Wände, gegenüberliegende Sitze, Rohrbügel und einen freiliegenden Dachring. Zusammen mit einer [Übersicht von 2019](https://commons.wikimedia.org/wiki/File:2019_Ferris_wheel.jpg) dient es als Vorlage für die verwitterte Ansicht. Die Verteilung der Schäden kombiniert unterschiedliche Aufnahmejahre.
- Die [Aufnahmen des Autoscooters](https://commons.wikimedia.org/wiki/Category:Bumper_cars_in_Prypiat) zeigen die [Träger und Stützen](https://commons.wikimedia.org/wiki/File:Pripyat_-_Chernobyl_Amusement_Park_Karts.jpg) und [Wagen im Detail](https://commons.wikimedia.org/wiki/File:Pripyat_amusement_park_(24495942058).jpg). Nachgebildet sind unter anderem umlaufende Gummipuffer, Vierfachleuchten und Kontaktstangen. Zwölf Wagen sind eine Modellannahme. Die geschlossene Dacheindeckung und der Anstrich von 1986 sind interpretierte Ergänzungen.
- Das [Karussell mit Holzsitzen](https://commons.wikimedia.org/wiki/File:Chornobyl_DSC_0319_14.JPG) und die [Bootsschaukeln mit Blumenornamenten](https://commons.wikimedia.org/wiki/File:Chornobyl_DSC_0278_37.JPG) geben Bauform und Material vor. Die Anzahl der Sitze und die Position der beschädigten Teile sind geschätzt.

Die verlinkten Fotografien wurden zur Sichtkontrolle verwendet. Die Abbildungen in diesem Projekt sind Renderings der eigenen Geometrie. Die Oberflächen verwenden die oben aufgeführten Materialien.

## Ruine von Block 4 am 26. April 1986

Form und Farbe der Ruine folgen Fotografien aus dem Jahr 1986:

- [Luftaufnahme der IAEA (02790015) auf Wikimedia Commons](https://commons.wikimedia.org/w/index.php?search=Chernobyl+reactor+4+1986+destroyed&ns6=1&title=Special:MediaSearch&type=image)
- [Drei Aufnahmen bei Rare Historical Photos](https://rarehistoricalphotos.com/chernobyl-disaster-pictures-1986/): Blick vom Dach von Block 3 und zwei Luftbilder von Süden und Norden

Belegt sind die nach Norden offene Halde, die stehen gebliebenen Wände, die offenen Geschosse und das beschädigte Dach der Maschinenhalle. Alle Maße und die Lage einzelner Trümmer, fehlender Platten, Rohre und Graphitblöcke sind aus den Bildern geschätzt oder frei verteilt. Die Aufnahmen entstanden Tage bis Monate nach dem Unfall. Zustand, Rauch und Glut der ersten Nacht sind eine Annäherung. Die begehbare Reaktorhalle zeigt nach dem Unfall noch einen Teil ihrer Wände und ist damit deutlich besser erhalten als die Außenansicht der Ruine. Schutt, Ruß und die genaue Lage der hochkant stehenden oberen Reaktorplatte sind dort frei gestaltet.

## Krankenhaus Nr. 126 (МСЧ-126) im Detail

Das Krankenhaus Nr. 126 (`Медико-санитарная часть № 126`) an der `вулиця Дружби Народів 16` nahm in der Nacht zum 26. April 1986 die ersten verletzten Feuerwehrleute und Kraftwerksmitarbeiter auf.

| Bauteil | Grundlage und Umsetzung |
| --- | --- |
| Hauptbau (5 Etagen) | Folgt dem [OpenStreetMap-Umriss 776890387](https://www.openstreetmap.org/way/776890387) (im Modell ca. 103,1 × 14,3 m Hauptriegel plus Nordwest-Vorsprung, Geschosshöhe 3,45 m). Die fünf Fensterreihen, das Treppenhaus-Glasband und das Nordwest-Portal sind aus Vergleichsfotos abgeleitet. |
| Empfang & Notaufnahme | Folgt dem [OpenStreetMap-Umriss 783440881](https://www.openstreetmap.org/way/783440881) (ca. 35,4 × 5,2 m, eingeschossig) direkt vor dem Hauptbau. Auskragendes Vordach, 3D-Schriftzug `МСЧ-126`, Rotes-Kreuz-Schild und die zwei Krankenwagen auf der Vorfahrt (1986) sind gestalterische Ergänzungen. |
| Innenräume & Übergang | Der Empfang enthält Aufnahme, Sanitärschleuse (`Санпропускник`), Untersuchungsraum, Dienstzimmer und Verbandraum. Eine Verbindungstür führt direkt ins Erdgeschoss des Hauptbaus (Poliklinik-Foyer mit Karteiwand, OP-/Eingriffsraum, Röntgen, Labor). In den Etagen 1 bis 4 liegen jeweils neun nummerierte Krankenzimmer (`101` bis `409`), Schwesternstützpunkt und Arztzimmer. |
| Zeitstände & Keller | Am 26./27. April 1986 stehen in Aufnahme und Schleuse Trage, Infusionsständer, Messkoffer und abgelegte Einsatzkleidung als Verweis auf die Erstversorgung. Der reale Keller ist heute behördlich versiegelt und im Modell nicht begehbar; eine geschlossene Luke mit Warnschild verweist darauf. Alle Raummaße und Schäden von 2019 sind interpretierte Annahmen. |

Als visueller Abgleich dienten die Fotoreihe der [Chernobyl Gallery zum Krankenhaus](https://www.chernobylgallery.com/galleries/pripyat-hospital/), Aufnahmen auf [Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:Pripyat_hospital) und die allgemeinen Angaben im [IAEA-Bericht INSAG-7](https://www.ilankelman.org/miscellany/chernobyl.pdf). [Automatische Krankenhaustests](hospital.test.js) prüfen die Achsen beider Gebäude, die Vorfahrt und Krankenwagen, die Verbindungstür, alle Etagen, Treppen und unveränderten Hindernisse über alle Zeitstände.

## Café Prypjat und Flusshafen im Detail

- **Grundrisse & Ufer:** [Café Prypjat (OSM 209878496)](https://www.openstreetmap.org/way/209878496) (zweigeschossig, ca. 26,3 × 19,6 m) und die benachbarte [Flusshafen-Wartehalle (OSM 531017927)](https://www.openstreetmap.org/way/531017927) nutzen die heutigen Kartendaten am Flussarm.
- **Farbglasfenster & Innenraum:** Das ukrainische Mosaikarchiv und Innenaufnahmen belegen die raumhohe Buntverglasung zur Nordwestseite. Theke, Saftspender, Gedecke, Großküche und Obergeschoss-Saal sind gestalterische Rekonstruktionen.
- **Schiffsanleger & Boot:** Der 28 m lange, begehbare Landungssteg mit Geländer und das vertäute Tragflächenboot vom Typ *Raketa* (nur 1986) sind illustrative Ergänzungen, um den Bezug zwischen Café und Flusshafen zu zeigen. [Automatische Tests](cafe.test.js) prüfen Begehbarkeit über dem Wasser, Geländerkanten, Treppe, identische Hindernisse über alle Zeitstände und die neuen Kraftwerks-Quellenblätter (**Q**).
