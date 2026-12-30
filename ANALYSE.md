# Rundgang durch Block 4 und Prypjat

## Phase 5 · Start und Bildaufbau auf schwächeren Geräten

Die kompakte Webfassung lädt eine Vorschau und beginnt bei bekannten Außenansichten früh mit dem Aufbau der Szene. Der Browser bekommt zwischen den Arbeitsschritten Gelegenheit, Eingaben zu verarbeiten. Das Spiel verteilt die hochauflösenden Texturen anschließend auf mehrere Bilder. Auf dem Kraftwerksgelände und in Prypjat haben die Blätter beim Nachladen Vorrang vor den Oberflächendetails. Bei der Sichtprüfung kann die Engine benachbarte Baumgruppen gemeinsam ausschließen.

### Vergleich mit Version 1.12.0

Die Zeiten in Sekunden zählen vom Seitenaufruf bis zur sichtbaren Bedienoberfläche oder bis zum Abschluss der Texturverfeinerung. Beide Spalten beginnen beim Seitenaufruf. Je zwei Kaltstarts pro Fassung und Szene mit wechselnder Reihenfolge ergeben die folgenden Spannen. Der Vergleich nutzt den Spielcode aus `93b32a2` und `d315059`. Die kleine Stichprobe zeigt Unterschiede in diesen Läufen, erlaubt aber keine Vorhersage für ein bestimmtes Gerät.

| Profil und Szene | Detailgrad | Spielbar 1.12 | Spielbar 1.13 | Alle Details 1.12 | Alle Details 1.13 |
| --- | --- | ---: | ---: | ---: | ---: |
| Telefon · Schichttasse | Auto | 4,22–4,31 | 4,18 | 24,07–24,08 | 24,12–24,13 |
| Telefon · Schutzhülle | Auto | 6,18–6,19 | 4,60–4,67 | 25,53–25,54 | 24,42–24,43 |
| Laptop · Leitwarte | Auto | 16,37–16,38 | 4,24–4,42 | 24,04–24,07 | 24,19–24,28 |
| Laptop · Zentralplatz 2019 | Auto | 16,70–16,77 | 5,82–5,84 | 24,30–24,75 | 25,35–25,41 |
| Telefon · Schutzhülle | Niedrig | 6,07–6,20 | 4,60–4,85 | 25,44–25,59 | 24,46–24,49 |
| Laptop · Schutzhülle | Niedrig | 17,95–17,96 | 4,59–4,61 | 25,54–25,57 | 24,52 |
| Telefon · Zentralplatz 2019 | Sparen | 6,95–6,96 | 5,81–6,46 | 24,64–24,97 | 25,44–25,82 |
| Laptop · Leitwarte | Sparen | 16,34 | 4,13–4,16 | 24,00–24,02 | 24,20–24,21 |

Die Schichttasse war mit beiden Fassungen ähnlich schnell spielbar. Mit Auto blieb die Renderauflösung nach dem Nachladen in beiden Telefonansichten bei 596 × 1290 Pixeln. In der Leitwarte blieb sie auf dem Laptop bei 1088 × 612, während die ältere Automatik auf 704 × 396 zurückschaltete. Unter Last reduziert Auto weiterhin die Auflösung. Auf dem Zentralplatz erreichte ein Durchgang mit 1.13 bei Abschluss des Nachladens 896 × 503.

Die frühere Bedienbarkeit kostet auf dem simulierten Laptop rund 75 kB zusätzliche Unterressourcen beim Kaltstart. Die vollständigen Texturen waren auf dem Zentralplatz später verfügbar. Auch beim erneuten Öffnen der Leitwarte im selben Tab brauchten alle Details länger (2,21–2,56 statt 1,44–1,77 Sekunden), obwohl die Bedienoberfläche früher erschien (1,12–1,13 statt 1,22–1,51 Sekunden).

Bei der Schutzhülle auf Niedrig sank die längste vom Browser gemeldete Aufgabe im Hauptthread bis zum Abschluss der Details im Telefonprofil von 1746–1804 auf 118–132 ms. Die Renderauflösung blieb bei 662 × 1433. Beim Zentralplatz auf Sparen schwankte die Auslastung des Testrechners während der Messung. Die wiederholten Aufrufe mit warmem Cache zeigten dort keinen eindeutigen Vorteil.

**Messaufbau** · Edge mit Playwright, lokale Web-Builds, 1,6 Mbit/s, 70 ms Latenz und vierfache CPU-Drosselung. Bei 60 Hz führt der Test jeden zweiten Bildwechsel aus, entsprechend etwa 30 Hz. Das Telefonprofil meldet 390 × 844 CSS-Pixel mit Pixeldichte 3 und 2 GB, das Laptopprofil 1280 × 720 mit Pixeldichte 1 und 4 GB. Beide melden vier logische Kerne. Die GPU bleibt die des Testrechners. Die Speicherangaben steuern die Profilwahl und setzen kein Speicherlimit. Eine Anleitung zu `tools/compare-startup.mjs` steht in der [README](README.md).

## Phase 4 · Atmosphäre

`src/atmosphere.js` berechnet Wind, Wolkenversatz, Regen, Bodennebel, Nässe und Tageslicht anhand der Simulationszeit. Bäume, Gras, Wasser, Regen und die räumlichen Geräusche nutzen denselben Windwert. Der Nebel nimmt mit der Höhe ab. Die Lichtautomatik verändert die Intensität und Farbe bei festem Sonnenwinkel. Sie wechselt keine historischen Ereignisse. Die Himmelsreflexionen werden in abgestuften Intervallen aktualisiert.

`node --test atmosphere.test.js` prüft Verläufe, Spielstand und akustische Dämpfung. Der optionale Playwright-Test `node tools/check-atmosphere.mjs --edge https://trapanotto.github.io/chernobyl/` prüft Wetter, Lichtwechsel und Audiosignale im Browser mit beschleunigter Simulationszeit.

## Phase 3 · Bedienung und Spielstand

`src/journal.js` prüft Ortslinks und Spielstände beim Einlesen. Die 702 begehbaren Gebäude haben eigene Besuchskennungen, auch bei geteilten Kartenobjekten. `node --test journal.test.js` prüft die Zuordnung, die Eingabebelegung und den Umgang mit ungültigen Daten. Der optionale Playwright-Test `node tools/check-journal.mjs --edge https://trapanotto.github.io/chernobyl/` prüft den Ablauf in einem leeren Browserprofil einschließlich Offline-Neustart. Der Service Worker behandelt nur Navigation zur Startseite und greift bei Netzausfall auf die bewusst gespeicherte Kompaktausgabe zurück.

## Aktueller technischer Stand

Nach den früheren Messungen unten wurden Ladezeit, Darstellung und Inhalt in mehreren Schritten deutlich überarbeitet:

- **Direkteinstieg in die Evakuierung** · Die Vorbereitung nutzt jetzt den Zeitstand des gewählten Links. Bei `#evakuierung` und `#wachschicht` entsteht Prypjat einmal für den Unfallzeitraum. Zuvor wurde zusätzlich die Stadt vom 25. April aufgebaut. In je drei abwechselnden Offline-Starts mit Edge (Kompaktversion, 650 × 380 Pixel, Software-WebGL, keine parallele Testsuite) sank der Median bis zur Anzeige der Bedienelemente bei `#evakuierung` von 1.929 auf 1.358 ms.
- **Geländeplan** · Beim Öffnen aus der Galerie nutzt der Plan direkt die 59 Grundflächen aus `src/site.js`. Damit entfällt der Aufbau der gesamten 3D-Außenszene für die Karte. In zwei Durchläufen der kompakten Offline-Datei in Edge bei 1000 × 640 Pixeln sank die Zeit vom Tastendruck **M** bis zur Layoutberechnung von 316–325 ms auf 5,8–6,4 ms. Die Grundflächen werden in allen drei Zeitständen gegen die 3D-Szene geprüft.
- **Sichtbarkeit je Kamerabild** · Die Materialdurchläufe in `src/engine.js` wechseln zwischen statischer Szene, Türen und bewegten Objekten. Getrennte Listen verhindern, dass dabei jedes Mal die gesamte Szene erneut geprüft wird. Bei einem Test mit Edge und Software-WebGL, 640 × 360 Pixeln, `?lab&compact#zentrum` und fester Qualitätsstufe sank die Zahl der geprüften Szenengruppen über zwölf Bilder von 1.046.160 auf 104.616. In einem separaten Kontrolllauf über fünf Ansichten stimmten 915 Listen samt Detailstufen mit der jeweils frisch berechneten Auswahl überein. Die Messung betrifft die Sichtbarkeitsprüfung. Die Bildrate hängt zusätzlich von den Zeichenkosten ab.
- **Geteilte Oberflächen-Shader & Worker (`src/surface-groups.js`, `src/workshop.js`, `src/forge.js`):** Der früher im Abschnitt „Pflanzen, Wasser und Detailstufen“ beschriebene große Einzelshader (16–26 s Erstübersetzung) ist inzwischen in kleine Oberflächengruppen aufgeteilt. Die Gruppen übersetzen parallel; beim Start werden zunächst nur die Shader des ersten Bereichs abgewartet. Geometrieformen und Pflanzen entstehen parallel in zwei Web Workern.
- **Übertragung & Zeichenkosten:** Online werden verkleinerte WebP-Karten (`assets/offline`) und der verlustfrei gepackte HDR-Himmel (`evening_road_01_puresky_2k.hdr.gz`) geladen; die Ladeliste (`index.html`) fordert alle Module gleichzeitig an. Wasserspiegelungen entfallen, solange kein Wasser sichtbar ist, und in der zerstörten Reaktorhalle entfällt die Bodenspiegelung. Kleine und runde Bauteile stufen sich mit der Entfernung ab.
- **Ruine von Block 4 & Stadtleben:** Die Außenruine vom 26. April 1986 (`src/ruin.js`) wurde anhand von Fotografien von 1986 mit kantigen Bruchflächen und Schutthalden neu aufgebaut. Am 25. April 1986 beleben Fahrzeuge und Tauben die Stadt, am 27. April (**2** + **L**) stehen Buskolonnen und Gepäck für die Evakuierung. Die vollständigen MakeHuman-Figuren sind über `cast.shown = false` (`src/cast.js`) standardmäßig abgeschaltet, sodass die Offline-Datei `dist/Block-04.html` unter 50 MiB bleibt.
- **Stationen-Auswahl & Krankenhaus Nr. 126:** Mit **0** bietet `src/chapters.js` zehn kuratierte Einstiege (inkl. Leitwarte 4, Unfallnacht, Evakuierung und 2019) sowie einmalige Hinweise auf Quellen (`Q`) und Zeitvergleich (`X`). Das Krankenhaus Nr. 126 (`МСЧ-126`, `src/hospital.js`, `src/hospital-rooms.js`) ergänzt die Stadt um Empfang, Sanitärschleuse, Verbindungstür, Poliklinik-Foyer, Eingriffsraum, Röntgen, vier Bettenstationen, zwei Krankenwagen (1986) und einen eigenen Reiter in der Quellenansicht (**Q**).
- **Kraftwerks-Quellen, offenes Hallendach & Café Prypjat:** **Q** öffnet im Kraftwerk jetzt zwei eigene Blätter (*Block 4* und *Leitwarte & Turbinen* mit Querschnitt und Grundriss). In der zerstörten Reaktorhalle öffnet sich das Dach über dem Explosionsloch mit abgeknickten Trägern und Rohrenden; 2019 überspannt darüber die Innenschale der Neuen Schutzhülle die Halle. Am Fluss ergänzt `src/cafe.js` / `src/cafe-rooms.js` Café Prypjat mit Uferterrasse, begehbarem Schiffsanleger, Tragflächenboot (1986) und Flusshafen-Wartehalle.
- **Kino Prometej, Musikschule, Feuerwache СВПЧ-6 & Mittelschule Nr. 3:** `src/cinema.js` / `src/cinema-rooms.js` rekonstruieren Kino Prometej (inkl. Vorführraum mit zwei 35-mm-КПТ-Projektoren), die Musikschule (Konzertsaal mit Flügel) und das versetzte Prometheus-Denkmal (1986 Kinovorplatz, 2019 KKW-Haupteingang). `src/firehouse.js` ergänzt die Feuerwache СВПЧ-6 (vier Tore, 16-m-Schlauchturm, Löschfahrzeuge АЦ-40 in Halle und auf dem Vorplatz, Alarmzustand am 26. April) und `src/school.js` die viergeschossige Mittelschule Nr. 3 mit Sportplatz, Chemieraum, Aula und Tafel vom 25. April 1986.
- **Handel, Verkehr, Industrie & Verwaltung (21 `featured`-Gebäude):** `src/commerce.js` / `src/commerce-rooms.js` ergänzen Busbahnhof, Postamt (inkl. Telefonzellen & АТС-Vermittlung), Kaufhaus „Uniwermag“, Handelszentrum & Gastronom (`4122139`), Stadtapotheke (`279251230`) und Café Olympia (`84141584`). `src/civic.js` rekonstruiert Werk Jupiter, die Stadtverwaltung (inkl. Krisenstabsraum am 26. April) und den Sportkomplex Awanhard.
- **18 Stationen, Stadion-Wald, Stele & Grundrisssymbole:** Das Menü **0** (`src/chapters.js`) bietet 18 kuratierte Einstiege über Kraftwerk, Prypjat und 2019. Im Stadion Awanhard wächst 2019 ein Baumbestand auf dem Spielfeld; an der Ortseinfahrt steht die überarbeitete `ПРИПЯТЬ 1970`-Stele. Die Grundrissansicht (**U**) blendet schematische Symbole für Kino, Klinik, Turnhalle, Feuerwache, Post und Handel ein.
- **Bahnhof Janow, Alltagsorte, Leitwarte & Audio:** `src/yaniv.js` rekonstruiert den Bahnhof Janow mit zweiteiligem Dieseltriebzug im Stil ДР1А (1986 blau-creme, 2019 verrostetes Abstellgleis). Alle 17 Kindergärten (`nursery`), fünf Gewächshäuser (`garden`), die Entbindungsstation (`84141285`) und die Kinderklinik (`84141463`) erhielten eigene Möbel und Ausstattungen. Die Leitwarte 4 zeigt 1986 AZ-5-Kappe/Registrierpapier und 2019 Warnschilder/Stativlampe; `src/audio.js` ergänzt synthetische Geiger-Müller-Klicks (26./27. April) und Uferplätschern am Anleger.
- **Skyline, Bootshaus, Roter Wald & Goldener Korridor (31 `featured`-Gebäude, 26 Stationen):** `src/skyline.js` ergänzt die 14 Dachwappen auf den sieben 16-Geschossern, die Dachaufschriften auf `175495067` („ХАЙ БУДЕ АТОМ РОБІТНИКОМ, А НЕ СОЛДАТОМ“) und `84141610` („МИРНИЙ АТОМ“) sowie das Bootshaus (`279285777`) mit Slipp, Steg und Motorbooten. Im Stand April 1986 färbt `src/woodland.js` den Roten Wald westlich von Block 4 rostrot, begleitet von Scheinwerfermasten und Sandsäcken; 2019 trennt im Goldenen Korridor ein Beton-/Bleiportal Block 3/4 neben dem Walerij-Chodemtschuk-Denkmal (`src/east.js`).
- **Schule Nr. 1, СПТУ-25, Kaufhalle „Raduga“ & Neubaugebiet:** `src/districts.js` ergänzt alle fünf benannten Schulen (inkl. Zivilschutzraum & 2019-Teileinsturz an Mittelschule Nr. 1), das Berufskolleg СПТУ-25 (RBMK-Schulungstafel & Oszilloskope), die Kaufhalle „Raduga“ (Kronleuchter & „Україна“-Klaviere) sowie drei 38-m-Turmdrehkräne КБ-403 im 6. Mikrodistrikt.
- **Prospekt-Lenina-Mosaike & Bauabschnitt 3 (34 `featured`-Gebäude, 28 Stationen):** `src/mosaics.js` ergänzt sechs Attika-Keramikmosaike am Prospekt Lenina sowie Buchhandlung „Druschba“ (`231386602`), Bäckerei „Kolosok“ (`231386601`) und Kaufhaus „Kinderwelt“ (`84141649`). In `src/site.js` bleiben die Baukräne an Block 5/6 auch 2019 als rostrote Landmarken stehen; Kühlturm 1 erhielt einen 72-m-Kran БК-1000, Ringleitung, Gedenkwandbild und Innenwald (2019).
- **Block-4-Unterbaukammern, СЕС, Infektion, Wohnheim & KKW-Dachaufbauten (37 `featured`-Gebäude, 30 Stationen):** `src/block.js` detailliert die zweistöckigen Barboter-Becken (`012/5–8`, `012/13–16`), den Unterreaktorraum `305/2` (+9 m) mit „ОР“-Stützkreuz bzw. abgerissenen НВК-Stutzen sowie eine schematische Korium-Darstellung („Elefantenfuß“) in `210/7` (+6 m). `src/health-dorm.js` rekonstruiert СЕС (`84141779`), Infektionsabteilung (`84141762`) und Arbeiterwohnheim (`84141224`). `src/site.js` ergänzt Dachaufbauten auf Dieselhallen, Gaswerk, Gasspeicher und Wasseraufbereitung.
- **Maschinenhalle 2019, Miliz, Möbelhaus „Mebli“ & Schulen Nr. 2 / 5 (41 `featured`-Gebäude, 32 Stationen):** `src/machines.js` ergänzt die 20 m hohe Trennwand zwischen Block 3 und 4 (`x = 62,5 m`, offenes Durchfahrtsportal auf `z = 92,5 m`) samt **E**-Hotspot und Direktansichten `#maschinenhalle-1986` / `#maschinenhalle-2019`. `src/civic-schools.js` rekonstruiert die Miliz-Stadtabteilung (`84141706` mit Funkmast, Streifenwagen, Diensthabendem & Arrestzelle КПЗ), das Möbelhaus „Mebli“ (`260103129` mit Konzertflügel, Klavieren & Wohnzimmer-Inseln), die Schulbibliothek und das Pionierzimmer in Mittelschule Nr. 5 (`7618286`) sowie den Werkraum mit СТД-120-Drehbänken in Mittelschule Nr. 2 (`2815251`).
- **Abklingbecken, Separatoren, Schule Nr. 4 (alle 5 Schulen!), Speisekombinat, АТП & Uferstraße 4 (45 `featured`-Gebäude, 34 Stationen):** `src/world.js` ergänzt Wasserbecken-Sichtschlitze, Aufhängungen, KT-Transportbehälter und Dach-/Wandkonsolen an der Reaktorhalle. `src/block.js` detailliert die Trommelseparatoren (`804/4`, `804/3`, +31,50 m) mit Inspektionsgang, Verformungen und 2019-Warnstativ (`#separatoren`). `src/schools-industry.js` rekonstruiert Mittelschule Nr. 4 (`2815667` Biologie & Schularzt), Speisekombinat (`84141864`), Kraftfahrzeugbetrieb АТП (`84141738` mit Viersäulen-Hebebühnen & bleigepanzertem ЗИЛ-130) sowie eine Ingenieurswohnung in Uferstraße 4 (`209650391`).
- **Schaltanlage 330/750 kV, Filterstation `7001`, Messraum `304/4`, „Fujiyama“, Großgewächshaus & Garagen (48 `featured`-Gebäude, 36 Stationen):** `src/site.js` rüstet die Freiluftschaltanlage mit Blitzfangstangen, Keramikisolatoren und alternierenden ВВБ-330/ВНВ-750-Schaltern bzw. РНДЗ/ТФКН-Trennern aus. `src/block.js` ergänzt die Filterstation ВТ-2 (`7001`, +67 m) und die СФКРЕ-Schränke in `304/4` (+9 m). `src/towers-garages.js` rekonstruiert das 16-geschossige Hochhaus „Fujiyama“ (`84141390`, Aufzugshalle & Panoramawohnung im 15. OG), das Großgewächshaus (`279299678`) und die Garagenkooperative „Energetik“ (`260103128`).
- **РГК-Verteiler (`404/4`, `404/3`), Gebläsehalle `5004`, Leitwarte 3 (`БЩУ-3`), Haupttribüne, Elektrowaren, Zahnpoliklinik & Milchbar (52 `featured`-Gebäude, 38 Stationen):** `src/block.js` detailliert die Gruppen-Verteilerkollektoren (`404/4`, `404/3`, +12,50 m) und die vier ВДН-26-Abluftgebläse (`5004`, +55,00 m). `src/east.js` ergänzt Zeitstände für Leitwarte 3 (1986 mit Warnleuchten, ВЧ-Telefon und ДП-5В; 2019 mit Abdeckplanen und Stilllegungstafel). `src/stadium-shops.js` rekonstruiert die Stadiontribüne Awanhard (`84141566`, Trainingshalle & Sprecherkabine), Haushalts- & Elektrowaren (`260103187`), Zahnpoliklinik (`508438413`) und Milchbar (`443441969`).
- **САОР-Pumpen (`018/2`), Kranantrieb (`1004/2`), 6-kV-Schaltanlage (`1313/8`), Großbäckerei, „Pobut“, Physiotherapie & „Berjoska“ (56 `featured`-Gebäude, 40 Stationen):** `src/block.js` ergänzt die ЦН-150-Notkühlpumpen (`018/2`, ±0,00 m), Brückenkran-Hubwinden (`1004/2`, +39,50 m) und КРУ-6-кВ-Schaltfelder samt Auslauftest-Oszillograf (`1313/8`, +49,95 m). `src/bakery-services.js` rekonstruiert Großbäckerei (`84141698`), Dienstleistungshaus „Pobut“ (`84141816`, Friseur & Fotoatelier), Physiotherapie (`776620978`) und Lebensmittel „Berjoska“ (`84141367`).
- **Entgaser (`617/4`, `617/3`), Armaturen (`702/2`), АКРБ (`302/3`), Dampfwäscherei, „Okean“, Haushaltswaren & Blumenladen (60 `featured`-Gebäude, 42 Stationen):** `src/block.js` ergänzt ДП-3200-Entgaser (`617/4`, `617/3`, +22,30 m), ГПК/БРУ-К-Ventile (`702/2`, +27,00 m) und die АКРБ-03-Strahlungsüberwachung (`302/3`, +9,00 m). `src/laundry-lenina.js` rekonstruiert Dampfwäscherei (`209878495`), Fischgeschäft „Okean“ (`84141756`), Haushaltswaren (`443441970`) und Blumen & Geschenke (`231386600`, damit alle 6 Lenina-Mosaikpavillons).
- **Wartungshalle (`803/2`), Zuluftzentrale (`915/4`), Motorensaal (`6001`), Jugend- & Sportcafé, Zentrallager & Sportwaren (64 `featured`-Gebäude, 44 Stationen):** `src/block.js` ergänzt Kanalstopfen-/РЗМ-Wartung (`803/2`, +31,50 m), drei КТ-120-Zuluftzüge (`915/4`, +35,50 m) und sechs vertikale АД-320-Booster samt АВР-Tafel (`6001`, +61,00 m). `src/cafes-warehouses.js` rekonstruiert Jugend- & Eiscafé (`245757483`), Sportcafé (`84141912`), Zentrallager (`209650390`) und Sport- & Touristikwaren (`84141664`).
- **Bypass-Reinigung (`504/4`, `504/3`), КЦТК (`706/4`, `706/3`), Antriebe (`5002`), Kunstschule, Restaurant, Textilhaus & Druckerei (68 `featured`-Gebäude, 46 Stationen):** `src/block.js` ergänzt vier ФСД-2000-Ionenaustauscher (`504/4+3`, +19,50 m), КЦТК-Überwachungsschränke (`706/4+3`, +27,00 m) und sechs horizontale ДАЗО-15-49-Motoren (`5002`, +55,00 m). `src/arts-press.js` rekonstruiert Kinderkunstschule (`84141801`), Restaurant „Polissja-Terrasse“ (`205936235`), Textilhaus „Switanok“ (`209878497`) und Stadtdruckerei „Tribuna Energetika“ (`260106817`).
- **Drainage (`105/2`), Werkstatt (`412`), Filtergang (`2016/2`), Zivilschutzlager, Fernwärmestation, Konditorei & „Melodija“ (72 `featured`-Gebäude, 48 Stationen):** `src/block.js` ergänzt drei ЦНС-60-Sumpfpumpen (`105/2`, +3,00 m), Mechanik-Werkstatt mit 1К62-Drehbank (`412`, +12,50 m) und vier АУ-1500-Filterkammern (`2016/2`, +46,60 m). `src/civic-shops.js` rekonstruiert Zivilschutzlager (`209878494`), Fernwärme-/Umspannstation (`260106818`), Konditorei „Tschajna“ (`209878492`) und Schallplatten-/Fotohaus „Melodija“ (`84141690`).
- **Luftkanäle (`805/4`, `805/3`), Elektrowerkstatt (`220/2`), Telemetrie (`1006/8`), Baustoffdepot, Stadtarchiv, Schuhhaus & „Rubin“ (76 `featured`-Gebäude, 50 Stationen):** `src/block.js` ergänzt verzinkte КЛОП-Luftkanäle (`805/4+3`, +31,50 m), Wickel-/Prüfwerkstatt (`220/2`, +6,00 m) und УИМ-2-Telemetrieracks (`1006/8`, +39,50 m). `src/workshops-retail.js` rekonstruiert Baustoffdepot (`84141704`), Stadtarchiv (`84141747`), Schuhhaus „Wzutja“ (`84141909`) und Uhren-/Optiksalon „Rubin“ (`529047114`).
- **Zuluft+43 (`2001/4`, `2001/2`), Speisewasser (`609/2`), Dekon (`819/2`), Gästehaus, Lokwerkstatt, Betonwerk & ОСВОД (80 `featured`-Gebäude, 52 Stationen):** `src/block.js` ergänzt КСК-4-Lufterhitzertürme (`2001/4+2`, +43,00 m), Schreiber-Racks (`609/2`, +22,30 m) und Ultraschall-Dekon-Becken (`819/2`, +31,50 m). `src/industry-public.js` rekonstruiert Gästehaus „Energetik“ (`776574365`), Lokwerkstatt Janow (`278742840`), Betonfertigteilwerk (`278742866`) und Wasserrettung ОСВОД (`279285775`); das Kapitelmenü (**0**) bietet nun Live-Suche und Zeitstand-Filter.
- **Sanitärschleuse (`815/4`), Messraum Süd (`304/3`), Kranwerkstatt (`1007/4`), Schreibwaren, Kesselhaus, Kühlhaus & Blutspende (84 `featured`-Gebäude, 54 Stationen):** `src/block.js` ergänzt Dekon-Duschen/РЗБА-04 (`815/4`, +31,50 m), südliche СФКРЕ-Tafeln (`304/3`, +9,00 m) und Stromschienen-Prüfstand (`1007/4`, +39,50 m). `src/everyday-services.js` rekonstruiert „Schkoljar“ (`84141670`), Kesselhaus (`84141470`), Kühlhaus (`279247051`) und Blutspende-Pavillon (`777482144`), abgesichert durch den globalen Integritätstest (`audit-invariants.test.js`).
- **Zuluft Süd (`915/3`), Abluft (`5001`), ГЦН (`431`), Lebensmittelbasis, Reinigung, Reparaturhof & Wasserwerk (88 `featured`-Gebäude, 56 Stationen):** `src/block.js` ergänzt südliche КТ-120-Züge (`915/3`, +35,50 m), ВОД-30-Booster (`5001`, +55,00 m) und die ГЦН-Schichtleitstelle (`431`, +12,50 m). `src/civic-annexes.js` rekonstruiert Lebensmittelbasis ОРС (`247137514`), Chemische Reinigung (`278114673`), Schuster-/Rundfunkreparatur (`278119351`) und Wasserpumpwerk (`247137503`).
- **Armaturen (`246/4`), Entgaserwarte (`612/4`), Filter (`4003/2`), Bücherei, Rosengärtnerei, Ruderhalle & Trafo (92 `featured`-Gebäude, 58 Stationen):** `src/block.js` ergänzt Armaturen-Werkstatt (`246/4`, +6,00 m), Entgaser-Schichtleitstelle (`612/4`, +22,30 m) und ФАРТОС-Filter (`4003/2`, +50,80 m). `src/commerce-sport.js` rekonstruiert Stadtbücherei (`279247068`), Rosengärtnerei (`278746301`), Ruder-/Skibootshaus (`776881697`) und 10-kV-Trafostation (`84141885`).
- **Schaltanlage (`2002/4`), Abluftantrieb (`4002/2`), Messgalerie (`106/6`), Passage, Palmenhaus, Sparkasse & Stahlbau (96 `featured`-Gebäude, 60 Stationen):** `src/block.js` ergänzt КРУ-6-кВ-Schaltanlage (`2002/4`, +43,00 m), Abluftantrieb (`4002/2`, +50,80 m) und Barboter-Messgalerie (`106/6`, +3,00 m). `src/passages-plants.js` rekonstruiert Einkaufspassage (`279247074`), Zitrus-/Palmenhaus (`279299679`), Sparkasse Ощадкаса (`531017928`) und Stahlbauwerk (`84141582`).
- **Meilenstein 100 Gebäude — Abluft (`014/2`), Pumpen (`211/2`), Dach-Messwarte (`1312/2`), Elektronikwerk, Rohrkombinat, Ufer-Wohnheim & „Sputnik“ (100 `featured`-Gebäude, 62 Stationen):** `src/block.js` ergänzt Abluft-/Kondensatkammer (`014/2`, ±0,00 m), Zusatzpumpen (`211/2`, +6,00 m) und АКРБ-06-Dachmesswarte (`1312/2`, +49,95 m). `src/milestone-civic.js` rekonstruiert Elektronikwerk Bau 2 (`84141569`), Rohrkombinat (`84141499`), Ufer-Wohnheim (`84141693`) und Reisebüro „Sputnik“ (`9198640`).
- **Kabelraum (`502/6`), Tankkammer (`2008/1`), Schlotgalerie (`6004`), Diagnostik, Jugendklub, Volksgericht & Bauleitung (104 `featured`-Gebäude, 64 Stationen):** `src/block.js` ergänzt Kabelraum (`502/6`, +19,50 m), Borsäure-Tankkammer (`2008/1`, +46,60 m) und Schlot-Dosimetriegalerie (`6004`, +61,00 m). `src/civic-courts.js` rekonstruiert Diagnostik-Labor (`84141269`), Jugendklub „Budiwelnyk“ (`84141282`), Volksgericht (`84141208`) und Bauleitung УБ ЧАЕС (`84141255`).

Die folgenden Abschnitte dokumentieren die jeweiligen Vergleichsmessungen vor diesen Umbauten.

## Bildaufbau, Start und Handy

Gemessen in Microsoft Edge auf einer GeForce RTX 3080 bei 1920 × 1080 und Detailgrad Hoch. Andere Programme nutzten die Grafikkarte zeitweise mit, deshalb sind die Werte Näherungen.

| Ort | Zeit pro Bild |
| --- | ---: |
| Hotelplatz | 12 bis 15 ms |
| Zentralplatz | 11 bis 14 ms |
| Riesenrad | 10 bis 11 ms |
| Schwimmhalle | 6 bis 7 ms |
| Pumpensaal | 5 bis 6 ms |
| Reaktorhalle | 9 bis 10 ms |
| Maschinenhalle | 13 bis 16 ms |
| Kraftwerksgelände 2019 | etwa 14 ms |

Die Ansicht Galerie startet mit gefülltem Zwischenspeicher in 2,2 statt gut 3 Sekunden, die Stadt in 3,0 statt 4,4 Sekunden. Der allererste Start mit leerem Shaderspeicher dauert in der Stadt etwa 10 bis 11 Sekunden. Die Handyfassung lädt 4,8 MB. Sie wurde nur in einer Handyemulation geprüft, nicht auf einem echten Gerät.

## Pflanzen, Wasser und Detailstufen

Alle Bäume, Gräser und Ufer sind neu aufgebaut. 2019 stehen in der Stadt und im Umland rund 197.000 Bäume und Sträucher, 1986 rund 62.000. Hinzu kommt Schilf an den Ufern.

| Zeit pro Bild bei 1920 × 1080 | Hoch | Mittel | Niedrig |
| --- | ---: | ---: | ---: |
| Hotelplatz 2019 | 8,2 ms | 6,0 ms | 4,7 ms |
| Zentralplatz 2019 | 7,4 ms | 6,2 ms | 4,0 ms |
| Riesenrad 2019 | 6,5 ms | 4,6 ms | 3,8 ms |
| Dachterrasse 2019 | 6,1 ms | 9,0 ms | 5,1 ms |
| Zentralplatz 1986 | 5,5 ms | 5,6 ms | 3,5 ms |

Gemessen in Microsoft Edge auf einer GeForce RTX 3080, jeweils der schnellste von mehreren kurzen Durchgängen. Einzelne Werte schwanken um einige Millisekunden, deshalb liegt die Dachterrasse auf Mittel über Hoch. Integrierte Grafik wurde nicht gemessen.

Das Flimmern wurde an aufeinanderfolgenden Bildern bei festem Zeitschritt geprüft. Am Riesenrad sprangen bei stehender Kamera anfangs 10,1 % der Bildpunkte deutlich, jetzt 0,03 %. Beim Gehen und Drehen enthält derselbe Wert auch echte Bewegung und eignet sich nicht als Maß für Flimmern.

Der große Materialshader brauchte vor der Aufteilung in Oberflächengruppen (`src/surface-groups.js`) beim ersten Start länger zum Übersetzen als vor dem Umbau, im direkten Vergleich etwa 1,5- bis 1,9-mal so lange. Je nach Auslastung der Grafikkarte waren das 16 bis 26 statt 8 bis 17 Sekunden. Inzwischen übersetzen die geteilten Gruppenshader parallel; danach nutzt der Browser seinen Zwischenspeicher.

## Freizeitpark Prypjat

Der Park lässt sich an der untersten Gondel und auf der Fahrbahn aus der Sitzhöhe erkunden. Die Kollisionsprüfung verwendet dieselben lokalen Achsen wie das Modell. Die Spielfigur behält beim Einsteigen ihren letzten freien Standpunkt. Dadurch führen ein Zeitwechsel am Sitz und das anschließende Aussteigen wieder auf begehbaren Boden. Mit **Q** lassen sich die Maße, Quellen und Unsicherheiten vor Ort nachlesen.

Für die Nahansichten erzeugt die Engine eigene Profilflächen für gewellte Gondelwände, Dächer, Stoßringe, Karosserien und Lenkräder. Der Materialshader variiert die Rauheit und die Normalen an Lackschäden. Auf der Fahrbahn unterscheiden sich Plattenstöße, Oxidation und nasse Stellen. Die Farbtöne und Schäden sind interpretierte Alterung. Aus der Nähe bleiben einzelne Übergänge an den Sitzen, vereinfachte Sträucher und die Himmelsreflexion erkennbar.

### Messung im Park

Edge mit WebGL2 und ANGLE auf einer GeForce RTX 3080, 1920 × 1080, je 2,65 Sekunden horizontaler Schwenk nach dem Laden der Detailtexturen. Erfasst wurden Browser-Bildaufrufe und die über instanzierte Zeichenbefehle eingereichten Vertices. Die Messungen beziehen sich nur auf diesen Rechner. Die Wiederholfrequenz begrenzt den Vergleich bei 144 Hz.

| Standort | Bildaufrufe pro Sekunde | Millionen Vertices pro Bild |
| --- | ---: | ---: |
| Riesenrad 1986 | 144 | 4,32 |
| Riesenrad 2019 | 144 | 5,11 |
| Autoscooter 2019 | 144 | 5,40 |
| Am Wagen 1986 | 144 | 4,51 |
| Karussell 2019 | 144 | 5,08 |

Die Engine unterteilt aufwendige, instanzierte Detailgeometrie in kleinere räumliche Gruppen. Beim Riesenrad 2019 sank die Zahl eingereichter Vertices dadurch von 6,56 auf 5,11 Millionen pro Bild. Die Zahl der Zeichenbefehle stieg von 220 auf 229. Das erste Bereitstellen der beiden Stadtzustände dauerte im zweiten Durchlauf jeweils rund 280 ms. Ein Wechsel zwischen bereits geladenen Parkstandorten dauerte 2 bis 9 ms bis zum nächsten Bildaufruf.

Fünf zusätzliche automatisierte Prüfungen decken Maße und Kartenumrisse, Normalen und Begrenzungen der Profilflächen, die Modellanzahl, die Zugänge sowie durchgehende Wege zu allen zwölf Wagen ab. Der Browsertest prüft die neun Sprungziele, den Stadtplan, beide Sitzperspektiven, das Aussteigen mit **E** und Bewegung sowie den Vergleich mit **X**.

## Zentralplatz und Kulturpalast Energetik

| Schwerpunkt | Umsetzung und Grenzen |
| --- | --- |
| Licht und Oberflächen | Die Glasfelder spiegeln den Himmel abhängig von Blickwinkel, Scheibenrand und Wölbung. Bei Tageslicht fällt mehr indirektes Licht auf die Böden. Die Umgebungsverdeckung betont kleine Kontaktflächen. Spiegelungen und Lichtverteilung bleiben Näherungen in Echtzeit. |
| Bewuchs | Vor dem Kulturpalast und in der Sporthalle stehen verzweigte Birken mit bewegten Blattgruppen. Die Zweige verwenden ein festes Zufallsmuster. In der Ferne vereinfachen sich die Baumkronen. |
| Kulturpalast | Die drei getrennten Etagenpläne haben zusammen 40 Bereiche. Die Treppenbreite im Modell beträgt 3,76 m. Bühne und Saal teilen sich einen Luftraum. Vom zweiten Obergeschoss blickt man über die Sporthalle. Die [Quellenansicht](dist/Energetik-Quellen.jpg) dokumentiert Annahmen und verlinkt zehn Standorte. |
| Platzleben | Der Bereich vor dem Eingang enthält zeittypische Limousinen, Kiosk, Haltestelle und Leuchten. Die Autos stehen im Zeitstand 1986 am Platz. Fahrplan, Plakate und Positionen sind illustrative Ergänzungen. |
| Alterung | Der [Zeitvergleich](dist/Energetik-Vergleich.jpg) zeigt beschädigte Fenster und verwitterte Platten. In den [Zuschauerreihen](dist/Energetik-2019.jpg) bleiben vielfach nur die Gestelle. In der [Sporthalle](dist/Sporthalle-2019.jpg) lösen sich die Dielen. Die Abfolge der Schäden ist nicht tagesgenau belegt. |

### Lokale Leistung am Kulturpalast

In Edge mit WebGL2 auf der GeForce RTX 3080 bei 1920 × 1080 wurden je 2,65 Sekunden kontinuierlicher Kameradrehung nach dem Laden der Detailkarten erfasst. Die Tabelle zeigt den Mittelwert der vom Browser gelieferten Bildfolge und das 95. Perzentil der Bildabstände. Die kurzen Messungen schließen den Szenenwechsel aus. Sie erlauben keine allgemeine Aussage über die Leistung auf anderen Rechnern.

| Blickpunkt | Bilder/s | 95. Perzentil |
| --- | ---: | ---: |
| Einstieg | 131,6 | 14 ms |
| Platzfassade 1986 und 2019 | 144 | 7 ms |
| Zuschauersaal | 144 | 7 ms |
| Foyer | 125,1 | 7 ms |
| Sporthalle 1986 und 2019 | 144 | 7 ms |
| Zentrum nach Wetterwechsel | 135,3 | 14 ms |

Im Foyer lag ein einzelner Bildabstand über 34 ms. Beim ersten Wechsel auf den Platz vergingen rund 188 ms bis zum nächsten Browserbild, beim Wechsel in die spätere Ansicht rund 171 ms. Der folgende Abschnitt dokumentiert die frühere Messung am Hotel.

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
- **Grafik aus der Nähe** bleibt die größte optische Schwäche. Wiederholte Fassaden und vereinfachte Gegenstände sind sichtbar. Ferne Bäume sind vorab gerenderte Ansichten und wirken aus erhöhter Position weicher als nahe. Die Fensterblicke benutzen vereinfachte Außenmodelle. Innenräume und Straße werden getrennt geladen.
- **Langzeitmotivation** lässt sich erst durch Tests mit Menschen einschätzen. Beobachten würde ich, ob neue Besucher ohne Anleitung einen Raum finden, den Vergleich entdecken und ein zweites Motiv selbst wählen.
- **Gerätevielfalt** bleibt ungeprüft. Die Einstellmöglichkeit für die Auflösung hilft bei hoher Pixelbelastung. Das Laden der Texturen und der Speicherbedarf der Stadt bleiben auch bei 75 % relevant. Die Bedienung per Finger ist nur in der Emulation geprüft.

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

### Kollisionen in Prypjat

Beim ersten Gehen oder Landen teilt das Modell jede besuchte Etage in 4 × 4 m große Felder ein. Für die Kollisionsprüfung zählen dann nur noch Wände, Möbel und Türen im jeweiligen Feld. Der Öffnungswinkel der Türen bleibt dynamisch.

Im lokalen Node-Test mit je 100.000 Abfragen (4.000 Positionen in Räumen, 25 Wiederholungen, geschlossene Türen, Zeitstand 1986, nach Aufwärmlauf) sank die Laufzeit im Hotel Polissja auf Etage 4 von 262 auf 13 ms und im Erdgeschoss des Kulturpalasts von 132 auf 5 ms. Der Test misst nur die Kollisionsabfragen. In einem separaten Vergleich mit dem bisherigen Verfahren stimmten alle 202.000 Einzelentscheidungen in 101 Gebäuden überein, auch bei Sprüngen, Landungen und unterschiedlichen Türstellungen.

Auch die Auswahl der nächsten bedienbaren Tür nutzt ein Raster. Die zusätzliche Prüfung, ob eine Tür Vorrang vor der Etagenwahl hat, erfolgt nur im Bereich der Treppe oder der Etagenwahl. Bei 265.840 Positionen und Blickrichtungen auf allen 1.967 Modelletagen blieben Tür und Aktion gegenüber der vollständigen Suche identisch. Im lokalen Node-Test mit 100.000 Abfragen für den Bedienhinweis nach Aufwärmlauf sank die Laufzeit im Hotel von 112 auf 14 ms, in der Schule von 44 auf 13 ms und im Kulturpalast von 41 auf 13 ms.

### Shader bei Direktlinks

Der Start nutzt dieselben 47 festen Positionen in den Blockplänen wie die spätere Navigation. Damit erhält die Grafik für diese Räume die numerische Zone 1. Zuvor legte sie mit dem Wahrheitswert `true` einen zweiten Satz Programme an. Beim Offline-Start über `#unterreaktor` in Edge sank die Zahl der ungenutzten Programme mit dem Präfix `material0true` von zehn auf null. Das Kraftwerksgelände und die Hotelterrasse erhalten ebenfalls direkt die passenden Außenraumprogramme. Die Stadtgeometrie wird nur für Stadtansichten und die Terrasse vorab aufgebaut.

### Kollisionen und Türen in Block 4

Auch die 18 Blockpläne verwenden jetzt 4 × 4 m große Felder für Wände, Hindernisse und Schiebetüren. Die Türsuche und die Kollisionsprüfung verwenden denselben Index für die Öffnungen. Bei 90.000 Positionen auf allen Ebenen stimmten beide Ergebnisse mit der vollständigen Suche überein. Dabei wurden Sprunghöhe und Türstellungen variiert.

Für 100.000 kombinierte Abfragen nach einem Aufwärmlauf (5.000 Positionen je Ebene, 20 Wiederholungen) sank die Laufzeit im lokalen Node-Test auf +9,00 m von 337 auf 12 ms und auf +35,50 m von 155 auf 10 ms. Die Messung umfasst keine Grafikberechnung.

### Minikarte in Innenräumen

Die Minikarte behält beim Drehen und auf kurzen Wegen die umliegenden Räume, Türen und Hindernisse im Speicher. Ein zusätzlicher Rand von fünf Metern deckt vier Meter Bewegung je Achse und die Strichstärken ab. Türfarben folgen weiterhin der aktuellen Öffnung.

Bei 360 Kartenaktualisierungen entlang einer Ellipse mit 12 und 5 m Halbachsen und wechselnder Blickrichtung sank die Anzahl der Canvas-Zeichenaufrufe auf +9,00 m in Block 4 von 269.904 auf 125.869 (−53 %) und auf Etage 4 im Hotel von 198.038 auf 150.908 (−24 %). Gezählt wurden Flächen, Umrisse und Text der Minikarte. Die Werte beschreiben keine Bildraten.

### Straßen vor den Fenstern

Beim ersten Innenraumbesuch werden die 5.192 Straßenabschnitte für den Blick aus den Fenstern räumlich indiziert. Weitere Stockwerke können die ausgewählten Abschnitte desselben Gebäudes übernehmen.

Im lokalen Node-Test sank die Zeit für die Straßenauswahl an allen 702 Gebäuden nach dem Aufwärmen von 177 auf 8,5 ms. Einschließlich Aufbau des Index benötigte der erste Durchlauf 12,4 ms. Die Reihenfolge und Geometrie der sichtbaren Straßen sowie die Auswahl zur Platzierung der Sträucher stimmten an allen Gebäuden überein. Die Messung umfasst nur diese Abfragen, nicht den gesamten Szenenwechsel.

### Türanimationen

Während sich eine Tür bewegt, bleiben die Geometriedaten der ruhenden Türen auf der Grafikkarte. Ändert sich die Gruppe der bewegten Türen, wird der ruhende Teil neu aufgebaut. Nach der Animation und bei Szenen- oder Zeitwechseln werden die Türen wieder gemeinsam hochgeladen.

Für eine einzelne Türbewegung über 42 Bilder einschließlich der Endstellung sank die Zahl der übertragenen Geometrieinstanzen auf +9,00 m in Block 4 von 71.820 auf 4.620 und auf Etage 4 im Hotel von 16.380 auf 1.300. Während der Bewegung können dafür zusätzliche Zeichenaufrufe anfallen. Der Test vergleicht die Instanzdaten aller drei Zeitstände einschließlich Materialien und Positionen.

### Fußwege in Prypjat

Die Suche prüft das Kollisionsmodell der aktuellen Ansicht einschließlich der Evakuierungsfahrzeuge. Ein gewichtetes A*-Verfahren sucht zunächst in einem 3-m-Raster und versucht bei Bedarf ein 1-m-Raster. Das Ergebnis ist ein begehbarer Vorschlag im Modell. Die Suche optimiert auf zügigen Fortschritt und garantiert keinen kürzesten Weg. Bei der Linienglättung werden Abkürzungen erneut auf Hindernisse geprüft. Die Berechnung pausiert zwischen Suchschritten nach ungefähr 1,5 ms pro Bild. Einzelne Schritte können länger dauern.

Im Test wurden alle 17 anderen Stadtziele vom Zentralplatz aus für drei Zeitstände erreicht. Die 51 Linien wurden unabhängig mit höchstens 5,5 cm Abstand zwischen den Prüfpunkten gegen das Kollisionsmodell getestet. In einem zusätzlichen Lauf folgte eine simulierte Position in 25-cm-Schritten den jeweils aktualisierten Hinweisen zu allen 17 Zielen in der ersten Ansicht. Sie erreichte jedes Ziel auf weniger als einen Meter und traf an keinem Prüfpunkt auf ein Hindernis. Diese Stichprobe deckt nicht alle möglichen Startorte und Gebäude ab.

## Stabilisierung der Wege und Veröffentlichung

Die Wegsuche in Prypjat kann das Raster auch am Ziel verankern und von dort zurücksuchen. Vor der Anzeige prüft sie die geglättete Mittellinie in Gehrichtung im Abstand von höchstens 5,5 cm. Die zusätzliche Prüfung läuft auch beim Abkürzen von Kurven. Der Test in `city-routes.test.js` untersucht alle 702 Eingänge vom Zentralplatz aus am 25., 26. und 27. April sowie 2019. Das sind 2.808 Wege von einem festen Startpunkt. Beliebige Startpositionen und frei gesetzte Ziele können weiterhin auf die Luftlinie zurückfallen.

Im Gebäude behält der Weg die Türfolge bei. Bei versperrter Sicht sucht A* innerhalb des Raums einen Weg über freie Ecken der um den Kollisionsabstand erweiterten Hindernisse. Der Grundriss und die Minikarte nutzen dieselben Zwischenpunkte. Die Prüfung in `indoor-routes.test.js` vergleicht die Wege mit der Bewegungskollision bei geöffneten Türen auf allen 18 Blockebenen sowie auf je drei Etagen des Hotels und des Kulturpalasts im ersten Zeitstand. Ungeprüfte Abschnitte sind über „Richtung“ in der Anzeige erkennbar.

Für die Veröffentlichung baut GitHub Actions mit Node 24.24.0 beide Offline-Dateien, vergleicht sie bytegenau mit den eingecheckten Ausgaben und führt `node --test` aus. Nur ein erfolgreicher Lauf auf `main` kann Pages aktualisieren. Die Downloadlinks in der README beziehen sich auf die letzte veröffentlichte GitHub-Version. Bei einem neuen Release müssen beide geprüften HTML-Dateien unter ihren bestehenden Namen angehängt werden.

## Phase 2 · Webstart und Grafikprofile

Die Startseite von GitHub Pages nutzt gebündelte ES-Module, zwei Texturpakete und einen komprimierten Himmel. Farb- und Vegetationskarten werden vor dem ersten Bild benötigt. Normalen und Rauheit folgen nach dem ersten Bild. Gebäudekatalog und Quellen werden erst beim Öffnen importiert. Beide Offline-Dateien enthalten alle Module einschließlich der dynamischen Importe. Im Web bleiben einzelne WebP-Dateien und Originalbilder als Rückfalloption erhalten.

Im lokalen Web-Build erreichte die Galerie unter Edge bei simulierten 10 Mbit/s und 70 ms Latenz in einem Kaltstart nach 3,89 s die Bedienoberfläche. Nach 5,44 s waren die Detailkarten bereit. Bis dahin wurden 14 Ressourcen mit 4,71 MiB übertragen. Der vorherige öffentliche Stand benötigte im selben Netzwerkprofil 19,87 s bzw. 31,18 s bei 213 Ressourcen mit 34,07 MiB. Diese Zahlen sind Einzelmessungen an verschiedenen Servern. Die Ressourcenzählung nutzt die Resource-Timing-API ohne das HTML-Dokument. Spätere optionale Downloads kommen hinzu.

Die Automatik lädt auf leistungsfähigeren Desktops hochauflösende Farbkarten in der Nähe des Betrachters einzeln nach. Das Raster speichert je 8 × 4 × 8 m eine Materialmaske. Vegetation, Himmel, Normalen und Rauheit bleiben im automatischen Modus in kompakter Auflösung. Für die volle Detailstufe gibt es den HD-Modus. Die Netz- und Speicherangaben sind optionale Browserhinweise. Bei fehlenden Angaben bleibt der Webstart klein.

Im Sparmodus verwendet das Rendering 72 % der eingestellten Kantenlänge. Der Beschriftungsatlas sinkt beim nächsten Start von 4096² auf 2048² Pixel. Für RGBA8 einschließlich Mipmaps entspricht das rechnerisch rund 64 MiB weniger Grafikspeicher. Wie auf Mobilgeräten bleiben bis zu drei zuletzt besuchte benannte Szenen gespeichert. Die Stadtvarianten werden getrennt verwaltet.
