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

## Was ist frei gestaltet?

Die [Etagenübersicht](dist/Etagen.jpg) beschreibt neun Modellhöhen. Das Treppenhaus ist begehbar. Der Aufzug wechselt direkt zum gewählten Podest. An drei Übergängen wechselt die Engine zwischen Innen- und Außenszene. Die Fotovorlagen in der [Projektbeschreibung](README.md) zeigen zum Teil andere Blöcke. Auch Maschinen, Anzeigen und die Eingangstreppen der Maschinenhalle sind visuelle Annäherungen.

Die Ansichten vom 25. und 26. April 1986 sowie von 2019 sind ausgewählte Vergleichszustände. Trümmer, Feuer, Rauch, Beleuchtung, Verwitterung und der Blick ins zerstörte Gebäude sind Interpretationen. Die späte Innenansicht zeigt keinen dokumentierten Begehungsweg unter der Hülle. Der Kühlteich ist angeschnitten. Die meisten Nebenbauten besitzen Außenhüllen. Es gibt keine durchgehende Rekonstruktion aller Räume und Stockwerke.

## Ausbau zur historisch überprüfbaren Rekonstruktion

1. **Den 25. April 1986 als Grundlage festlegen.** Einen datierten, bemaßten Gesamtplan und Bauzeichnungen mit Revisionsstand erfassen. Die Gebäudeliste pro Zeitstand führen und jede Ergänzung mit Planblatt, Datum und Beleg verknüpfen.
2. **Den Grundriss unabhängig kontrollieren.** An mindestens drei weit auseinanderliegenden, nicht kollinearen Punkten ausrichten. Weitere bekannte Abstände in beiden Achsen und eine Diagonale zur Kontrolle zurückhalten. Differenzen in Metern dokumentieren. Bei lokalen Verzerrungen die betroffenen Blätter getrennt einpassen.
3. **Block 4 geschossweise prüfen.** Die neun Modellhöhen mit den bemaßten Schnitten abgleichen. Die Raumfolgen zwischen Galerie, Leitwarte und Verbindungsgang an gemeinsamen Bauachsen ausrichten. Die frei gestalteten Treppen und Nebenräume durch belegte Bauteile ersetzen.
4. **Das Gelände vervollständigen.** Maschinenhalle und Blöcke 3, 2 und 1, Verwaltung und Werkstätten, Kanäle und Kühlteich, Schaltanlage sowie den damaligen Baufortschritt von 5 und 6 abgleichen. Pro Gebäude Grundriss, Höhen, Fassaden und begehbare Geschosse getrennt nachhalten.
5. **Änderungen je Zeitstand belegen.** Datierte Fotos aus vergleichbaren Blickrichtungen über das Modell legen. Bauzustände, Schäden und spätere Umbauten einzeln erfassen. Die bisherige Einordnung der Gebäude auf einzelne Räume und Bauteile erweitern.

Die automatischen Tests prüfen die Umsetzung der gewählten Modellmaße und die Laufwege. Historische Übereinstimmung muss mit unabhängigen Unterlagen nachgewiesen werden.
