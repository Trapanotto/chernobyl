import {wheel,cabin,track,canopy,cars} from './park.js'
// The section is plotted at the same horizontal and vertical scale as the mesh.
import {palace,pitch,aisles,ticketStops} from './energetik.js'
import {hotel} from './polissya.js'
import {hospital,reception,dutySlug} from './hospital.js'
import {cinema,musicSchool} from './cinema.js'
import {firehouse} from './firehouse.js'
import {school} from './school.js'
import {busStation,postOffice,departmentStore,gastronom,pharmacy,olympia} from './commerce.js'
import {jupiter,council,avanhard} from './civic.js'
import {yaniv} from './yaniv.js'
import {school1,college,raduga,constructionBlock} from './districts.js'
import {ses,infection,dorm} from './health-dorm.js'
import {miliz,mebli,school5,school2} from './civic-schools.js'
import {school4,canteen,atp,specialist} from './schools-industry.js'
import {fujiyama,bigGreenhouse,garages} from './towers-garages.js'
import {grandstand,appliances,dentalClinic,milkBar} from './stadium-shops.js'
import {breadFactory,serviceHouse,physioClinic,berjoska} from './bakery-services.js'
import {steamLaundry,okeanFish,householdLenina,floristLenina} from './laundry-lenina.js'
import {youthCafe,sportCafe,supplyDepot,sportGoods} from './cafes-warehouses.js'
import {artSchool,squareRestaurant,textileHouse,printShop} from './arts-press.js'
import {civilDefenseDepot,heatingSubstation,teaPastryCafe,melodijaShop} from './civic-shops.js'
import {buildingDepot,cityArchive,shoeStore,jewelryWatch} from './workshops-retail.js'
import {guestHouse,locoWorkshop,precastPlant,waterRescue} from './industry-public.js'
import {stationeryShop,boilerHouse,coldStorage,bloodPavilion} from './everyday-services.js'
import {supplyBase,dryCleaner,repairShop,waterWorks} from './civic-annexes.js'
import {cityLibrary,roseHouse,rowingHall,trafoStation} from './commerce-sport.js'
import {grade,pool,startingBlocks} from './azure.js'
import {dimensions} from './survey.js'

const swim='https://www.find-way.com.ua/oblast/chornobylska-zona/prypiat/basein-lazurnyi-pryp-iat'
const photo='https://commons.wikimedia.org/wiki/File:Azure_Swimming_Pool_in_Pripyat,_Ukraine.jpg'
const gallery='https://www.chernobylgallery.com/galleries/swimming-pool-azure/'
const files=[
 {
  title:'Schwimmhalle Lasurnyj',tab:'Becken',places:[['schwimmbad','Beckenrand'],['trainingsuhr','Trainingsuhr'],['trainertisch','Trainertisch'],['sporttasche','Sporttasche'],['rettungsring','Rettungsring'],['sprungturm','Am Sprungturm'],['fensterfront','Fotoblick 2019']],
  known:'Fünf Bahnen auf 25 Metern. Am flachen Ende wird eine Wassertiefe von ungefähr 1,2 Metern beschrieben, am Sprungturm bis zu 4 Meter. Nach dem Unfall nutzten Aufräumkräfte das Bad noch bis 1998.',
  model:'Die fünf Bahnen sind hier je 2,50 m breit. Die beiden Knicke im Beckenboden und die Höhen der Plattformen sind geschätzt. Die Schilder mit 3 und 5 Metern geben die geschätzten Höhen im Modell an. Stellrad und Führungsschienen am Sprungbrett sind frei gestaltet. Die Trainingsuhr unter der Wanduhr und die Wimpel für das Rückenschwimmen sind eine beispielhafte Trainingsausstattung. Für den Zeitvergleich bleibt das Becken im April 1986 gefüllt.',
  links:[['Beschreibung · FindWay',swim],['Foto · Wikimedia Commons',photo]]
 },
 {
  title:'Die Fensterwand',tab:'Galerie',places:[['badegalerie','Auf die Galerie'],['sprungturm','Blick zur Uhr']],
  known:'Von der Galerie blickst du über das Becken zur hohen Fensterfront. Auf Fotos sind die Heizkörper darunter, das Raster der Decke und die Uhr am flachen Ende zu erkennen.',
  model:'Die Fotos zeigen spätere Zustände. Die Höhe der Galerie, das Fensterraster, die Farbgebung von 1986 und die Verteilung der Schäden im Modell von 2019 sind Annäherungen.',
  links:[['Fensterfront · Wikimedia Commons',photo],['Gegenblick · Chernobyl Gallery',gallery]]
 },
 {
  title:'Schwimmen lernen',tab:'Nebenräume',places:[['lehrbecken','Zum Lehrbecken'],['fliesenbild','Möwen'],['abendsonne','Sonne'],['turnhalle','Zur Turnhalle'],['duschen','Zu den Duschen']],
  known:'Zum Sportkomplex gehörten auch ein kleineres Kinderbecken und Räume für Gymnastik und Basketball.',
  model:'Die Position der Nebenräume, Wege durch die Umkleiden und Etagen folgen einem Modellgrundriss. Für das Lehrbecken wurden 7,50 × 4,50 m angenommen. Ein bemaßter Originalplan fehlt. Das Fliesenbild mit Möwen und die Trainingsgeräte sind frei gestaltet.',
  links:[['Sportkomplex · FindWay',swim],['Fotoreihe · Chernobyl Gallery',gallery]]
 },
 {
  title:'Kulturpalast Energetik',tab:'Energetik',
  places:[['kulturpalast','Platzansicht'],['palastfoyer','Foyer'],['kasse','Kasse'],['energetik','Zuschauersaal'],['bandprobe','Vor der Bühne'],['buehnenorgel','Orgel'],['schlagzeug','Schlagzeug'],['lichtbruecke','Lichtbrücke'],['filmraum','Filmvorführung'],['filmtisch','Filmtisch'],['projektor','Projektor'],['bibliothek','Bibliothek'],['tanzsaal','Tanzsaal'],['sporthalle','Sporthalle'],['tribuene','Tribüne'],['kleinbecken','Kleinbecken'],['boxen','Boxraum']],
  known:'Historische Fotos zeigen die Glasfront und den Schriftzug. Fotos aus dem Inneren zeigen Treppe, Saal, Becken und eine Sporthalle mit Galerie. Der Typenentwurf nennt 800 Plätze.',
  model:'Die Front misst im Kartenmodell etwa 56,7 m. Die 18 Felder sind vom Foto abgezählt. Geschosshöhen, Raumfolge, 20 Reihen à 40 Plätze, Ausstattung und Straßenszenen sind geschätzt. Die Bandprobe mit Schlagzeug und elektrischer Orgel und der Vorführraum mit zwei Projektoren und einem Filmtisch sind frei gestaltet. Mit E wechselst du zwischen Tisch und Projektor.',
  links:[['Platzfoto','https://cs7.pikabu.ru/post_img/big/2017/12/30/8/15146380551861679.jpg'],['Innenaufnahmen','https://www.chernobylgallery.com/galleries/palace-of-culture/'],['Kartenumriss','https://www.openstreetmap.org/way/9198635'],['Gebäudeverzeichnis','https://xn--d1aqfbaa1ao.xn--p1ai/building/80424/'],['Typenkatalog','https://photobuildings.com/projects/2736/']]
 },
 {
  title:'Die Glasbilder im Café',tab:'Café Prypjat',places:[['cafe','Gastraum'],['cafegalerie','Obergeschoss'],['uferpromenade','Uferterrasse'],['anleger','Schiffsanleger'],['bootsblick','Liegeplatz'],['flusshafen','Wartehalle'],['jugendcafe','Jugend- & Eiscafé'],['sportcafe','Sportcafé'],['platzrestaurant','Polissja-Terrasse'],['konditorei','Konditorei Tschajna']],
  known:'Das ukrainische Mosaikarchiv dokumentiert die farbige Verglasung des Cafés. Auch die späteren Fotos zeigen noch Fragmente der Glasbilder. Café Prypjat (ca. 26,3 × 19,6 m) und die Wartehalle am Flusshafen folgen den heutigen OpenStreetMap-Umrissen.',
  model:'Die beiden farbigen Motive, Terrasse mit Sonnenschirmen, der 28 m lange Schiffsanleger über dem Wasser, das Tragflächenboot (1986) sowie die Raumaufteilung sind eigene Rekonstruktionen. Ein Wechsel mit X zeigt, wie die Fensterelemente im Modell das Licht verändern.',
  links:[['Mosaikarchiv','https://sovietmosaicsinukraine.org/en/mosaic/820'],['Fotoreihe · Wikimedia Commons','https://commons.wikimedia.org/wiki/Category:Stained-glass_window_in_Cafe_Pripyat'],['Café Prypjat (OSM)','https://www.openstreetmap.org/way/209878496'],['Flusshafen (OSM)','https://www.openstreetmap.org/way/531017927']]
 },
 {
  title:'Hotel Polissja',tab:'Polissja',
  places:[['hotelplatz','Platzansicht'],['polissja','Foyer'],['gaestebuch','Rezeption'],['zimmerschluessel','Schlüssel 414'],['restaurant','Speisesaal'],['samowar','Teewagen'],['hotelflur','Etagenflur'],['hotelzimmer','Zimmer 414'],['flussbild','Flussbild 414'],['hotelfernseher','Fernseher 414'],['reisewecker','Reisewecker 414'],['dachterrasse','Dachterrasse']],
  known:'Aufnahmen vom Platz zeigen fünf Reihen großer Fenster und einen teilweise offenen Dachaufbau. FindWay nennt rund 80 Gästezimmer. Die Angabe von 108 Plätzen bezieht sich auf einen Typenentwurf. Die Quellen unterscheiden sich bei der Geschosszählung. Um den Zentralplatz standen neun- und sechzehngeschossige Wohntürme mit Dachaufschriften („ХАЙ БУДЕ АТОМ РОБІТНИКОМ, А НЕ СОЛДАТОМ“) und sowjetischen Dachwappen.',
  model:'Sieben geschlossene Ebenen und eine Dachterrasse. Die 80 Zimmer verteilen sich hier auf fünf Etagen. Grundrisse, Zimmernummern, Möbel und Höhen sind geschätzt. Der Teewagen mit Samowar ist eine freie Ergänzung. Der Reisewecker samt Zeigerstellung und der gerahmte Flussdruck in Zimmer 414 sind frei gestaltet. Mit E gelangst du vom Nachttisch zur Rezeption und vom Bild zum Schiffsanleger. 2019 bleiben im Modell nur eine Spur an der Tapete und der Nagel. Die Stahlbuchstaben auf den Dächern (OSM 175495067, 84141610) sowie die 14 Dachwappen auf den sieben 16-Geschossern sind Modellrekonstruktionen.',
  links:[['Fassadenfotos','https://commons.wikimedia.org/wiki/Category:Polissya_hotel_(Pripyat)'],['Innenaufnahmen','https://commons.wikimedia.org/wiki/Category:Interiors_of_Polissya_hotel_(Pripyat)'],['FindWay','https://find-way.com.ua/en/oblast/chornobylska-zona/prypiat/hotel-polissia-prypiat'],['DomoPhoto','https://domophoto.ru/building/298499/'],['Typenkatalog','https://tipdoc.ru/catalog/14107/1623817/']]
 },
 {
  title:'Freizeitpark Prypjat',tab:'Freizeitpark',
  places:[['parkweg','Parkweg'],['riesenrad','Riesenrad'],['speichen','Speichen'],['gondel','Gondel'],['karussell','Karussell'],['schaukeln','Bootsschaukeln'],['autodrom','Pavillon'],['autoscooter','Fahrbahn'],['lenkrad','Lenkrad']],
  known:'Die Eröffnung war für den 1. Mai 1986 vorgesehen. FindWay nennt rund 26 m Höhe und 16 Gondeln. Auf den Gesamtaufnahmen sind 20 Aufhängungen erkennbar. Die Umrisse der Fahrbahn und des Dachs stammen aus heutigen Kartendaten.',
  model:'Das Rad trägt 20 Gondeln. Farben von 1986, Dachdeckung, Wagenstandorte, Schäden und Bewuchs sind Annäherungen. Die Fahrgeschäfte stehen still. Mit E am Einstieg oder neben einem Wagen Platz nehmen, mit X die Jahre vergleichen.',
  links:[['Gesamtansicht','https://commons.wikimedia.org/wiki/File:Amusement_Park_-_Pripyat.jpg'],['Gondel','https://commons.wikimedia.org/wiki/File:Park_in_Prypyat_3_-_Wikiexpedition_2013.JPG'],['Wagen','https://commons.wikimedia.org/wiki/Category:Bumper_cars_in_Prypiat'],['Fahrbahn','https://www.openstreetmap.org/way/278811221'],['Dach','https://www.openstreetmap.org/way/776374098'],['FindWay','https://www.find-way.com.ua/uk/oblast/chornobylska-zona/prypiat/park-rozvah-prypiat'],['Radio Svoboda','https://www.radiosvoboda.org/a/ekskursija-przpjattu/30415305.html']]
 },
 {
  title:'Krankenhaus Nr. 126 (МСЧ-126)',tab:'МСЧ-126',
  places:[['krankenhaus','Zufahrt'],['notaufnahme','Unfallnacht'],['empfang','Aufnahme'],['schleuse','Schleuse'],['klinikfoyer','Foyer'],['behandlung','Eingriffsraum'],['instrumentenwagen','Instrumentenwagen'],['roentgen','Röntgen'],['leuchtkasten','Leuchtkasten'],['dienstzimmer','Dienstzimmer'],['klinik','Station'],['physiotherapie','Physiotherapie'],['sanitaetslager','Zivilschutzlager'],['blutspende','Blutspende-Pavillon']],
  known:'In der Nacht zum 26. April 1986 brachte die Feuerwehr die ersten Verletzten in das Krankenhaus Nr. 126 (МСЧ-126) an der vul. Druzhby Narodiv 16. Der fünfgeschossige Hauptbau und der vorgelagerte flache Empfangsbau folgen heutigen OpenStreetMap-Umrissen (ca. 103 × 14 m und 35 × 5 m).',
  model:'Vordach, Krankenwagen, Raumfolge, Zimmernummern, OP-/Röntgeneinrichtung und die begehbare Sanitärschleuse mit abgelegter Einsatzkleidung am 26./27. April sind Modellinterpretationen. Die leuchtende Taste im Dienstzimmer führt mit E zum sechsten Zimmer der Etage. Die Rufanzeige ist frei gestaltet. Die beiden Filme am Leuchtkasten sind schematische Zeichnungen ohne Patientendaten. Der reale Keller ist heute behördlich versiegelt und im Modell nicht begehbar.',
  links:[['Hauptbau (OSM)','https://www.openstreetmap.org/way/776890387'],['Empfang (OSM)','https://www.openstreetmap.org/way/783440881'],['INSAG-7','https://www.ilankelman.org/miscellany/chernobyl.pdf'],['Fotoreihe · Chernobyl Gallery','https://www.chernobylgallery.com/galleries/pripyat-hospital/'],['Wikimedia Commons','https://commons.wikimedia.org/wiki/Category:Pripyat_hospital']]
 },
 {
  title:'Block 4 · Reaktorhalle & Ruine',tab:'Block 4',
  places:[['galerie','Reaktorhalle'],['unfallnacht','Ruine 26. April'],['roter-wald','Roter Wald'],['schutzhuelle','Schutzhülle 2019'],['kuehlturm-2019','Kühlturm 2019'],['saor-1986','САОР 018/2'],['blockdosimetrie-1986','АКРБ 302/3'],['pumpensaal','Pumpensaal +12,5 m'],['verteiler-1986','Verteiler РГК 404/4'],['deaerator-1986','Entgaser 617/4'],['armaturen-1986','Armaturen 702/2'],['kranantrieb-1986','Kranantrieb 1004/2'],['schaltwarte-1986','6-kV-Schaltanlage 1313/8'],['geblaesehalle-1986','Gebläse ВЦ-2 5004'],['separatoren','Separatoren +31,5 m'],['wartungshalle-1986','Wartungshalle 803/2'],['zuluft-1986','Zuluft 915/4'],['motorensaal-1986','Motorensaal 6001'],['filterhalle-1986','Filterhalle 504/4'],['kanalpruefung-1986','КЦТК 706/4'],['antriebssaal-1986','Antriebssaal 5002'],['drainage-1986','Drainage 105/2'],['mechanik-1986','Werkstatt 412'],['filtergang-1986','Filtergang 2016/2'],['luftkanaele-1986','Luftkanäle 805/4'],['elektrowerkstatt-1986','Elektrowerkstatt 220/2'],['telemetrie-1986','Telemetrie 1006/8'],['zuluft43-1986','Zuluft 2001/4'],['speisewassermess-1986','Speisewasser 609/2'],['dekonwerkstatt-1986','Dekon 819/2'],['sanitaerschleuse-1986','Sanitärschleuse 815/4'],['messraum-sued-1986','Messraum Süd 304/3'],['kranwerkstatt-1986','Kranwerkstatt 1007/4'],['zuluft-sued-1986','Zuluft Süd 915/3'],['abluft55-1986','Abluft 5001'],['pumpenschicht-1986','Schichtleitstelle 431'],['armaturenwerkstatt-1986','Armaturen 246/4'],['entgaserwarte-1986','Entgaserwarte 612/4'],['filter50-1986','Filter 4003/2'],['filterstation-1986','Filterstation 7001'],['messraum-1986','Messraum 304/4'],['barboter-1986','Barboter 012/6'],['unterreaktor','Unterreaktor 305/2'],['korium-2019','Korium 210/7'],['block-4','Grundrisse (O)']],
  known:'NRC NUREG-1250 nennt rund 24 × 80 × 35 m lichte Größe der Reaktorhalle und ca. 160 × 72 m für den Doppelblock. IAEA INSAG-7 (Abb. 6) belegt Hallenboden +35,50 m, Dach +71,50 m, Maschinenebene +12,00 m und Schornstein +150 m. Unter dem Reaktor liegen die zweistöckigen Barboter-Becken (0,00 m und +3,00 m, Räume 012/5–8 und 012/13–16), der Unterreaktorraum 305/2 (+9,00 m) sowie Rohrgalerien auf +6,00 m (210/7); auf +31,50 m liegen die Separatoren-Hallen 804/4 und 804/3. Westlich des Werks erstreckte sich der Rote Wald (Рудий ліс). Die Neue Schutzhülle (2019) misst 257 m Spannweite, 162 m Länge und 108 m Höhe.',
  model:'Lage von Besuchergalerie, Treppe, Einbauten, gekippter Reaktorplatte, Brennelement-Abklingbecken (inkl. KT-Transportbehälter und Wandkonsolen) und Dachbruch folgen Vergleichsfotos als Annäherung. In den Separatoren-Hallen (804/4, 804/3) zeigen 1986/2019 Verformungen und eine Arbeitsleuchte; in den Barboter-Becken stehen Steg, Fallrohre und Notablassventile; 305/2 zeigt das Stützkreuz („ОР“) bzw. abgerissene НВК-Stutzen. Der „Elefantenfuß“ in 210/7 (+6,00 m) ist eine schematische historische Verortung. Die Baukräne an Block 5/6, der 72-m-Kran БК-1000 am Kühlturm 1 sowie Dachaufbauten auf Dieselhallen, Gaswerk, Gasspeicher und Wasseraufbereitung sind Modellergänzungen.',
  links:[['NRC NUREG-1250','https://www.govinfo.gov/content/pkg/GOVPUB-Y3_N88-PURL-gpo80236/pdf/GOVPUB-Y3_N88-PURL-gpo80236.pdf#page=28'],['IAEA INSAG-7','https://www.ilankelman.org/miscellany/chernobyl.pdf#page=95'],['CHNPP · Schutzhülle','https://chnpp.gov.ua/en/activity/shelter-object-transformation/project-nsc-construction'],['EBRD Übergabe 2019','https://www.ebrd.com/home/news-and-events/news/2021/chernobyl-the-next-phase.html'],['Luftbilder 1986','https://rarehistoricalphotos.com/chernobyl-disaster-pictures-1986/']]
 },
 {
  title:'Leitwarte 4 & Maschinenhalle',tab:'Leitwarte & Turbinen',
  places:[['leitwarte','Leitwarte 4'],['plantisch','Plantisch'],['pult-links','Linkes Pult'],['pult-mitte','Mittelpult'],['schichtbuch','Schichtbuch'],['schichttasse','Tasse'],['aktenregal','Aktenregal'],['wandtelefon','Wandtelefon'],['feuerloescher','Feuerlöscher'],['pult-rechts','Rechtes Pult'],['schreiber','Kurvenschreiber'],['zeigertafel','Zeigertafel'],['kanaltafel','Kanaltafel'],['leitwarte-1986','Unfallnacht 26. April'],['leitwarte-2019','Zustand 2019'],['leitwarte3','Leitwarte 3 (1986)'],['leitwarte3-2019','Leitwarte 3 (2019)'],['maschinenhalle-1986','Turbinenhalle 26. April'],['maschinenhalle-2019','Trennwand 2019'],['korridor-2019','Trennwand & Denkmal 2019'],['schaltanlage','Schaltanlage 330/750 kV'],['elektro43-1986','Schaltanlage 2002/4'],['antrieb50-1986','Abluftantrieb 4002/2'],['barbotermess-1986','Messgalerie 106/6'],['abluft0-1986','Abluftkammer 014/2'],['pumpen6-1986','Pumpenraum 211/2'],['dachmess-1986','Dach-Messwarte 1312/2'],['kabelraum-1986','Kabelraum 502/6'],['tankkammer-1986','Tankkammer 2008/1'],['schlotgalerie-1986','Schlotgalerie 6004'],['gelaende','Geländeplan'],['galerie','Zur Galerie']],
  known:'GRS-121 zeigt die ca. 750 m lange, gemeinsame Maschinenhalle (51 m breit) für acht Turbogeneratoren K-500-65/3000. Filmtranskript und EBRD-Bericht belegen den Goldenen Korridor auf +10 m Höhe als Verbindung zwischen den Blöcken. Fotos aus Vergleichsblöcken zeigen den Bogen aus Instrumententafeln und drei Bedienpulten.',
  model:'Reihenfolge und Anzeigen der Einzelinstrumente in Leitwarte 4, genaue Aufstellung der Abscheider-Überhitzer (СПП-500) sowie Nebenräume auf +5 bis +30 m sind rekonstruierte Ergänzungen. Im Stand 2019 trennt eine 20 m hohe Stahlbeton-Schutzwand mit Durchfahrtsportal (x = 62,5 m) die Maschinenhalle zwischen Block 3 und Block 4; im Goldenen Korridor steht daneben die Gedenktafel für Walerij Chodemtschuk.',
  links:[['GRS-121 Lageplan','https://www.grs.de/sites/default/files/2024-03/GRS_121_eng_0.pdf#page=20'],['CHNPP · Maschinenhalle','https://chnpp.gov.ua/panorama/180/turbine.html'],['Carl Willis · Fotos','https://carlwillis.wordpress.com/tag/chernobyl/'],['EBRD · Korridor','https://www.ebrd.com/content/dam/ebrd_dxp/assets/pdfs/nuclear-safety/chernobyl-book.pdf#page=38']]
 },
 {
  title:'Kino Prometej & Musikschule',tab:'Prometej & Musik',
  places:[['prometej','Vorplatz 1986'],['prometej-2019','Sockel 2019'],['kino','Kinosaal'],['vorfuehrraum','Vorführraum'],['musikschule','Musikschule'],['konzertsaal','Konzertsaal']],
  known:'Kino Prometej (OSM 84141486, ca. 40 × 38 m) und die Musikschule an der vul. Kurchatova 4A (OSM 84141772, ca. 46 × 39 m) stehen am östlichen Rand des Zentrums. Die historische Prometheus-Statue vor dem Kino wurde später abgebaut und an den Haupteingang des Kernkraftwerks versetzt.',
  model:'Mosaikfries, Kassenhäuschen, zwei 35-mm-Filmprojektoren (КПТ), Konzertflügel und Übungsräume sind Modellrekonstruktionen. Im Jahr 2019 zeigt der Kinovorplatz den leeren Betonsockel, während die Statue am Werkseingang steht.',
  links:[['Kino Prometej (OSM)','https://www.openstreetmap.org/way/84141486'],['Musikschule (OSM)','https://www.openstreetmap.org/way/84141772'],['Wikimedia · Prometheus','https://commons.wikimedia.org/wiki/Category:Prometheus_monument_(Chornobyl)']]
 },
 {
  title:'Feuerwache СВПЧ-6 & Mittelschule Nr. 3',tab:'Feuerwache & Schule',
  places:[['feuerwache','Vorplatz 1986'],['feuerwache-2019','Zustand 2019'],['wachschicht','Alarm 26. April'],['fahrzeughalle','Fahrzeughalle'],['schule','Schulhof'],['aula','Aula'],['chemieraum','Chemieraum']],
  known:'Die spezialisierte Feuerwache СВПЧ-6 (OSM 84141514, ca. 29,5 × 18,1 m) entsandte in der Unfallnacht die ersten Löschzüge zum Reaktorblock 4. Die viergeschossige Mittelschule Nr. 3 (OSM 3864267, ca. 72 × 55 m) liegt im fünften Wohnviertel.',
  model:'Schlauchturm (Каланча), Löschfahrzeuge im Stil АЦ-40 / ЗИЛ-130, Leitstelle, Mannschaftsraum, Sportplatz, Chemieraum, Tafel mit Datum 25. April 1986 und Aula sind Modellrekonstruktionen.',
  links:[['Feuerwache (OSM)','https://www.openstreetmap.org/way/84141514'],['Mittelschule Nr. 3 (OSM)','https://www.openstreetmap.org/way/3864267'],['Wikimedia · Schule Nr. 3','https://commons.wikimedia.org/wiki/Category:Secondary_school_no._3_(Pripyat)']]
 },
 {
  title:'Busbahnhof, Postamt, Kaufhaus, Möbelhaus & Prospekt Lenina',tab:'Handel & Verkehr',
  places:[['busbahnhof','Busbahnhof'],['wartehalle','Wartehalle'],['postamt','Postamt'],['schalterhalle','Schalterhalle'],['vermittlung','Vermittlung (АТС)'],['kaufhaus','Kaufhaus'],['verkaufshalle','Verkaufshalle'],['moebelhaus','Möbelhaus Mebli'],['moebelhaus-2019','Mebli 2019'],['elektrowaren','Elektrowaren'],['sportwaren','Sportwaren'],['textilhaus','Textilhaus Switanok'],['melodija','Melodija'],['schuhhaus','Schuhhaus Wzutja'],['juwelier','Rubin (Uhren/Optik)'],['schreibwaren','Schreibwaren Schkoljar'],['lebensmittelbasis','Lebensmittelbasis ОРС'],['reinigung','Chem. Reinigung'],['okean','Fisch Okean'],['berjoska','Berjoska'],['haushaltswaren','Haushaltswaren'],['blumenladen','Blumen & Geschenke'],['dienstleistung','Pobut (Salon/Foto)'],['milchbar','Milchbar'],['speisekombinat','Speisekombinat'],['gastronom','Gastronom'],['apotheke','Stadtapotheke'],['olympia','Café Olympia'],['mosaik','Lenina-Mosaike'],['buchhandlung','Buchhandlung'],['baeckerei','Bäckerei Kolosok'],['kinderwelthalle','Kinderwelt'],['passage','Einkaufspassage'],['sparkasse','Sparkasse'],['sputnik','Reisebüro Sputnik']],
  known:'Busbahnhof (OSM 84141949), Postamt (OSM 84141435), Kaufhaus „Uniwermag“ (OSM 84141651), Möbelhaus „Mebli“ (OSM 260103129), Handelszentrum & Gastronom (OSM 4122139), Stadtapotheke (OSM 279251230), Café Olympia (OSM 84141584), die sechs Pavillons am Prospekt Lenina (u. a. Buchhandlung 231386602, Bäckerei 231386601) und Kaufhaus „Kinderwelt“ (OSM 84141649) folgen heutigen OpenStreetMap-Umrissen.',
  model:'Bahnsteigdach, Wartebänke, Postschalter, АТС-Relaisräume, Kühltheken, Möbel-Inseln mit Konzertflügel und Klavieren („Mebli“), monumentale Keramikmosaike auf den Attiken am Prospekt Lenina, Bücherregale, Brotrutschen („Kolosok“) und Spielzeugpodeste („Kinderwelt“) sind rekonstruierte Modellergänzungen.',
  links:[['Busbahnhof (OSM)','https://www.openstreetmap.org/way/84141949'],['Postamt (OSM)','https://www.openstreetmap.org/way/84141435'],['Kaufhaus (OSM)','https://www.openstreetmap.org/way/84141651'],['Möbelhaus Mebli (OSM)','https://www.openstreetmap.org/way/260103129'],['Soviet Mosaics in Ukraine','https://sovietmosaicsinukraine.org/']]
 },
 {
  title:'Werk Jupiter, Stadtverwaltung, Miliz & Awanhard',tab:'Industrie & Stadt',
  places:[['jupiter','Werk Jupiter'],['werkhalle','Werkhalle'],['dosimetrie','Dosimetrie'],['brotfabrik','Großbäckerei'],['waescherei','Dampfwäscherei'],['zentrallager','Zentrallager'],['druckerei','Stadtdruckerei'],['umspannwerk','Fernwärme ЦТП'],['baustofflager','Baustoffdepot'],['stadtarchiv','Stadtarchiv'],['lokwerkstatt','Lokwerkstatt'],['betonwerk','Betonfertigteilwerk'],['kesselhaus','Stadtkesselhaus'],['kuehlhaus','Kühlhaus'],['reparaturhof','Reparaturhof'],['wasserwerk','Wasserpumpwerk'],['ruderhalle','Ruderhalle'],['trafostation','Trafostation 10 kV'],['stahlbau','Stahlbauwerk'],['elektronikwerk','Elektronikwerk Bau 2'],['rohrkombinat','Rohrkombinat'],['jugendklub','Jugendklub Budiwelnyk'],['volksgericht','Volksgericht'],['bauleitung','Bauleitung УБ ЧАЕС'],['autowerkstatt-1986','АТП-Halle 1986'],['autowerkstatt-2019','АТП-Halle 2019'],['garagen','Garagen Energetik'],['rathaus','Stadtverwaltung'],['krisenstab','Krisenstab 26. April'],['miliz','Miliz (МВС)'],['milizhof','Streifenwagen'],['awanhard','Sporthalle'],['trainingshalle','Tribüne EG'],['sprecherkabine','Sprecherkabine']],
  known:'Werk Jupiter (OSM 11578989), die Stadtverwaltung / Горисполком an der vul. Kurchatova 6 (OSM 84141252), die Stadtabteilung der Miliz МВС an der vul. Lesi Ukrainky 5 (OSM 84141706) und der Sportkomplex Awanhard (OSM 84141824) folgen heutigen OpenStreetMap-Umrissen.',
  model:'Drehmaschinen, Brückenkran, Testroboter, radiochemisches Labor, Kulman-Zeichentische, U-Tisch des Krisenstabs, Diensthabenden-Raum und Arrestzelle (КПЗ) mit Streifenwagen sowie Basketballhalle und Kraftraum sind rekonstruierte Modellergänzungen.',
  links:[['Werk Jupiter (OSM)','https://www.openstreetmap.org/way/11578989'],['Stadtverwaltung (OSM)','https://www.openstreetmap.org/way/84141252'],['Miliz МВС (OSM)','https://www.openstreetmap.org/way/84141706'],['Sportkomplex Awanhard (OSM)','https://www.openstreetmap.org/way/84141824']]
 },
 {
  title:'Bahnhof Janow, Bootshaus, Kindergärten & Kliniken',tab:'Janow & Alltag',
  places:[['bahnhof','Bahnhof Janow'],['bahnhof-2019','Zugfriedhof 2019'],['bootshaus','Bootshaus'],['bootshaus-2019','Bootshaus 2019'],['wasserrettung','Wasserrettung'],['rosenhaus','Rosengärtnerei'],['palmenhaus','Palmenhaus'],['kindergarten','Kindergarten'],['gewaechshaus-2019','Gewächshaus 2019'],['grossgewaechshaus','Großgewächshaus'],['entbindung','Entbindungsstation'],['kinderklinik','Kinderklinik']],
  known:'Bahnhof Janow (OSM 84141636) liegt südlich der Stadt an der Bahnstrecke. Das Bootshaus am Fluss (OSM 279285777), 17 Kindergärten (u. a. OSM 84141641), fünf Gewächshäuser (OSM 84141661), Entbindungsstation (OSM 84141285) und Kinderklinik (OSM 84141463) folgen heutigen Umrissen.',
  model:'Der zweiteilige Dieseltriebzug im Stil ДР1А auf Schotterbett, Slipp-Anlage und Motorboote am Bootshaus, kindgerechte Pastelltische mit Bauklötzen und Plüschbären, Pflanztische, Säuglingsbetten und das Kinderklinik-Inventar sind rekonstruierte Modellergänzungen.',
  links:[['Bahnhof Janow (OSM)','https://www.openstreetmap.org/way/84141636'],['Bootshaus (OSM)','https://www.openstreetmap.org/way/279285777'],['Kindergarten (OSM)','https://www.openstreetmap.org/way/84141641'],['Entbindungsstation (OSM)','https://www.openstreetmap.org/way/84141285'],['Kinderklinik (OSM)','https://www.openstreetmap.org/way/84141463']]
 },
 {
  title:'Alle 5 Mittelschulen (Nr. 1–5), СПТУ-25, „Raduga“ & Neubaugebiet',tab:'Bildung & Neubau',
  places:[['schule1','Schule Nr. 1'],['schule1-2019','Einsturz 2019'],['zivilschutz-2019','Zivilschutz 2019'],['werkunterricht','Werkraum (Nr. 2)'],['schule','Schule Nr. 3'],['biologieraum','Biologie (Nr. 4)'],['schulbibliothek','Bibliothek (Nr. 5)'],['schulbibliothek-2019','Bibliothek 2019'],['technikum','Technikum СПТУ-25'],['labor','КВП-Labor'],['raduga','Kaufhalle Raduga'],['radugahalle','Verkaufshalle'],['neubau','Baukräne КБ-403'],['neubau-2019','Baukräne 2019'],['kunstschule','Kinderkunstschule'],['stadtbibliothek','Stadtbücherei']],
  known:'Mittelschule Nr. 1 (OSM 291269234), Mittelschule Nr. 2 (OSM 2815251), Mittelschule Nr. 5 (OSM 7618286), Berufsfachschule СПТУ-25 (OSM 84141921), Kaufhalle „Raduga“ (OSM 84141360) und die unvollendeten Rohbauten im 6. Mikrodistrikt (OSM 84141709) folgen heutigen OpenStreetMap-Umrissen.',
  model:'Die drei 38 m hohen Turmdrehkräne КБ-403, Fassadenplattenstapel, Gasmasken-Verteilung im Zivilschutzraum, Schulbibliothek (2019 mit verstreuten Büchern), Pionierzimmer, Werkraum mit Holzdrehbänken СТД-120, das RBMK-Schulungspult (КВП і А) sowie Kronleuchter und „Україна“-Klaviere in der Kaufhalle „Raduga“ sind rekonstruierte Modellergänzungen.',
  links:[['Mittelschule Nr. 1 (OSM)','https://www.openstreetmap.org/way/291269234'],['Mittelschule Nr. 5 (OSM)','https://www.openstreetmap.org/way/7618286'],['Mittelschule Nr. 2 (OSM)','https://www.openstreetmap.org/way/2815251'],['СПТУ-25 (OSM)','https://www.openstreetmap.org/way/84141921'],['Kaufhalle Raduga (OSM)','https://www.openstreetmap.org/way/84141360'],['Neubau 6. Mikrodistrikt (OSM)','https://www.openstreetmap.org/way/84141709']]
 },
 {
  title:'Gesundheitsamt (СЕС), Infektionsabteilung, Wohnheim & Lenina-Läden',tab:'Gesundheit & Wohnheime',
  places:[['gesundheitsamt','СЕС-Labor'],['infektion','Infektionsabteilung'],['zahnklinik','Zahnpoliklinik'],['diagnostik','Diagnostik-Labor'],['wohnheimkueche','Gemeinschaftsküche'],['wohnheim','Arbeiterzimmer'],['spezialisten','Uferstraße 4'],['hochhaus','Fujiyama 15. OG'],['aufzugshalle','Fujiyama Lobby'],['gaestehaus','Gästehaus Energetik'],['uferwohnheim','Ufer-Wohnheim'],['buchhandlung','Buchhandlung'],['baeckerei','Bäckerei Kolosok'],['kinderwelthalle','Kinderwelt'],['passage','Einkaufspassage'],['sparkasse','Sparkasse'],['sputnik','Reisebüro Sputnik']],
  known:'Sanitär-epidemiologische Station СЕС (OSM 84141779, vul. Entuziastiv 13), Infektionsabteilung (OSM 84141762, vul. Entuziastiv 19) und Arbeiterwohnheim (OSM 84141224, vul. Serzhanta Lazareva 8) folgen heutigen OpenStreetMap-Umrissen.',
  model:'Aerosol-Messmast auf dem СЕС-Dach, Blei-Abschirmungen („Свинцевий будиночок“), Isolationsbox mit UV-Röhre, ВК-75-Autoklaven, Gemeinschaftsküche mit ПГ-4-Gasherden, „Roter Winkel“ mit Schachtisch sowie das Arbeiterzimmer mit Wandteppich und Gitarre sind Modellrekonstruktionen.',
  links:[['СЕС (OSM)','https://www.openstreetmap.org/way/84141779'],['Infektionsabteilung (OSM)','https://www.openstreetmap.org/way/84141762'],['Arbeiterwohnheim (OSM)','https://www.openstreetmap.org/way/84141224'],['Hochhaus Fujiyama (OSM)','https://www.openstreetmap.org/way/84141390'],['Prospekt Lenina · Druschba (OSM)','https://www.openstreetmap.org/way/231386602']]
 }
]
export {files}
function reactorDrawing(){
 const {centralHall:h,machines:m,arch:a,stack:st}=dimensions
 // Vertical datum ±0 m at y = 178, scale 1.32 px per metre.
 const y=v=>178-v*1.32
 return `<svg viewBox="0 0 760 215" role="img" aria-label="Querschnitt durch Block 4, Maschinenhalle, Schornstein und Neue Schutzhülle">
  <defs><pattern id="unit4Grid" width="26.4" height="26.4" x="40" y="12" patternUnits="userSpaceOnUse"><path d="M26.4 0H0V26.4" fill="none" stroke="#8bcccc" opacity=".2" fill-opacity="0"/></pattern></defs>
  <rect width="760" height="215" fill="url(#unit4Grid)"/>
  <path d="M24 ${y(0)}H736" stroke="#7ea29e" stroke-width="1.3"/>
  <path d="M180 ${y(0)}Q380 ${y(a.height*1.92)} 580 ${y(0)}" fill="#52707428" stroke="#ffd094" stroke-width="2" stroke-dasharray="6 4"/>
  <rect x="255" y="${y(-5)}" width="125" height="${y(-5)-y(0)}" fill="none" stroke="#6aa6a3" stroke-dasharray="3 2"/>
  <rect x="330" y="${y(h.floor)}" width="92" height="${y(0)-y(h.floor)}" fill="#264044" stroke="#90c9c7" stroke-width="1.5"/>
  <rect x="330" y="${y(h.floor+h.clear)}" width="92" height="${y(h.floor)-y(h.floor+h.clear)}" fill="#315358" stroke="#90c9c7" stroke-width="1.6"/>
  <rect x="355" y="${y(h.floor+1.4)}" width="42" height="4" fill="#efbe6c"/>
  <rect x="422" y="${y(m.roof)}" width="102" height="${y(0)-y(m.roof)}" fill="#2b474b" stroke="#90c9c7" stroke-width="1.4"/>
  <path d="M422 ${y(m.deck)}H524" stroke="#ffd094" stroke-width="1.6"/>
  <path d="M316 ${y(10)}H422" stroke="#e2b45a" stroke-width="3"/>
  <path d="M294 ${y(0)}V${y(st.old*.96)}M304 ${y(0)}V${y(st.old*.96)}" stroke="#cf7f69" stroke-width="2"/>
  <g fill="#ddeee8" font-size="11.5" text-anchor="middle">
   <text x="380" y="${y(a.height)-4}" fill="#ffd094">Schutzhülle 2019 · ${a.span} m Spannweite / ${a.height} m Höhe</text>
   <text x="376" y="${y(h.floor+h.clear/2)+3}">Halle ${h.width} × ${h.length} m</text>
   <text x="473" y="${y(m.roof)-5}">Maschinenhalle (${m.width} m)</text>
   <text x="473" y="${y(m.deck)+13}" fill="#ffd094">+${m.deck} m</text>
   <text x="278" y="${y(98)}" fill="#e59e8a">Schlot ${st.old} m</text>
   <text x="260" y="${y(10)+4}" fill="#e2b45a">Korridor +10 m</text>
   <text x="150" y="${y(h.floor)+4}" text-anchor="end">Hallenboden +${h.floor.toFixed(1).replace('.',',')} m</text>
   <text x="150" y="${y(0)-4}" text-anchor="end">±0,0 m</text>
   <text x="240" y="${y(-5)+12}">Rohrstollen −5 m</text>
   <text x="735" y="206" text-anchor="end" fill="#efc987" font-size="10.5" letter-spacing="2">MODELL</text>
  </g>
 </svg>`
}
// Schematic symbols for the reconstructed workstations, not instrument readings.
const controlIcons={
 zeigertafel:'<circle r="17"/>'+[-1,0,1].flatMap(x=>[-1,0,1].map(y=>`<g transform="translate(${x*9} ${y*9})"><circle r="3.1"/><path d="M0 0l1 -2"/></g>`)).join(''),
 schreiber:'<rect x="-20" y="-15" width="40" height="30" rx="2"/><path d="M-14 -10h28M-14 10h28M-15 4l6 -5 5 4 6 -10 4 12 9 -4"/>',
 kanaltafel:'<circle r="17"/>'+Array.from({length:25},(_,i)=>[0,4,20,24].includes(i)?'':`<rect x="${(i%5-2)*6-1.5}" y="${(Math.floor(i/5)-2)*6-1.5}" width="3" height="3" fill="${i%3?'currentColor':'#ffc876'}" stroke="none"/>`).join(''),
 'pult-links':'<path d="M-21 -12h19v24h-19zM2 -12h19v24H2zM-18 5l4 -8 4 5 5 -8M5 3l6 -7 3 8 4 -6"/>',
 'pult-mitte':'<path d="M0 -10Q-10 -15 -20 -11V12Q-10 8 0 13Q10 8 20 12V-11Q10 -15 0 -10V13M-16 -5h11m10 0h11M-16 0h11m10 0h11M-16 5h11m10 0h11"/>',
 'pult-rechts':'<path d="M-20 -12h13l4 4h23v18h-40zM-19 14h38M-16 -2h12v6h-12z"/>'
}
function controlPlan(places){
 const names=new Map(places)
 return `<section class="controlPlan" aria-label="Instrumente und Bedienpulte">${Object.entries(controlIcons).map(([slug,icon])=>`<button data-visit="${slug}"><svg aria-hidden="true" viewBox="-26 -20 52 40" fill="none" stroke="currentColor" stroke-width="1.4">${icon}</svg>${slug==='schreiber'?'Schreiber':names.get(slug)}</button>`).join('')}</section>`
}
const tableNotes={
 zeigertafel:'Auf der linken Rundtafel sitzen viele kleine Zeigerinstrumente. Vergleiche die Skalen mit den leeren Öffnungen im Jahr 2019.',
 schreiber:'Die Kurvenschreiber zeichnen Verläufe auf Rasterpapier. Im Modell siehst du im April 1986 auch abgerollte Papierstreifen auf dem Boden.',
 kanaltafel:'Die zweite Rundtafel besteht aus einem Raster einzelner Anzeigefelder. Die Lichtpunkte ändern sich mit dem Zeitstand.',
 'pult-links':'Links liegen zwei Diagramme mit roten und blauen Kurven. Dahinter stehen die analogen Messgeräte.',
 'pult-mitte':'Am mittleren Arbeitsplatz liegen das aufgeschlagene Schichtbuch und ein Telefon. Achte beim Zeitwechsel auf die Tasse.',
 'pult-rechts':'Am rechten Arbeitsplatz liegen drei farbige Mappen. 2019 sind die persönlichen Gegenstände verschwunden.'
}
function tableSheet(places,date){
 const names=new Map(places)
 return `<div class="title"><b>BLOCK 4 · PLANTISCH</b><button aria-label="Schließen" id="closeNotes">×</button></div>
 <article class="tableSheet">
  <h2>Leitwarte 4</h2>
  <div class="deskSketch" role="group" aria-label="Standort wählen">
   ${Object.keys(tableNotes).map(id=>`<button data-desk="${id}">${id==='schreiber'?'Schreiber':names.get(id)}</button>`).join('')}
  </div>
  <p class="deskNote" aria-live="polite"></p>
  ${visitDate(date)}
  <div class="deskActions"><button id="toArchive">Quellen</button><button data-visit="pult-mitte"></button></div>
  <small>Modellskizze · Anordnung und Anzeigen sind angenähert.</small>
 </article>`
}
function controlDrawing(){
 const cx=168,cy=108,R=64,rDesk=31
 let boards=''
 for(let i=0;i<16;i++){
  if(i===4||i===8)continue
  const t=-Math.PI/2+(i+.5)*(Math.PI/16)
  const x=cx+Math.cos(t)*R,y=cy+Math.sin(t)*R
  boards+=`<rect x="${(x-4).toFixed(1)}" y="${(y-4).toFixed(1)}" width="8" height="8" fill="${i===3||i===7?'#ffd094':'#74c7c0'}" transform="rotate(${(t*180/Math.PI).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`
 }
 let desks=''
 for(const m of [-.95,0,.95]){
  const x=cx+Math.cos(m)*rDesk,y=cy+Math.sin(m)*rDesk
  desks+=`<rect x="${(x-5).toFixed(1)}" y="${(y-10).toFixed(1)}" width="10" height="20" rx="2" fill="#e4a957" transform="rotate(${(m*180/Math.PI).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`
 }
 const tgs=Array.from({length:8},(_,i)=>`<rect x="${366+i*44}" y="76" width="32" height="22" rx="2" fill="${i>5?'#e2a452':'#4f8c91'}" stroke="#9bd3cf"/><text x="${382+i*44}" y="91" fill="#f3f5ee" font-size="9.5" text-anchor="middle">ТГ-${8-i}</text>`).join('')
 return `<svg viewBox="0 0 760 205" role="img" aria-label="Grundriss von Leitwarte 4 und schematischer Überblick der Maschinenhalle">
  <defs><pattern id="ctrlGrid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#8bcccc" opacity=".2"/></pattern></defs>
  <rect width="760" height="205" fill="url(#ctrlGrid)"/>
  <g fill="none" stroke="#90c9c7" stroke-width="1.4">
   <rect x="78" y="34" width="166" height="148" fill="#233a3d"/>
   <path d="M${cx-52} ${cy-R}H${cx}A${R} ${R} 0 0 1 ${cx} ${cy+R}H${cx-52}" stroke="#9bd3cf"/>
   ${boards}${desks}
   <rect x="352" y="60" width="368" height="72" fill="#233a3d" stroke="#90c9c7"/>
   ${tgs}
   <path d="M352 150H720" stroke="#e2b45a" stroke-width="4"/>
  </g>
  <g fill="#ddeee8" font-size="12" text-anchor="middle">
   <text x="161" y="23" fill="#ffd094">Leitwarte 4 · Bogen R ≈ 6,95 m</text>
   <text x="161" y="196">2 runde Kernfelder · 3 Bedienpulte</text>
   <text x="536" y="47" fill="#ffd094">Maschinenhalle · ≈ 750 × 51 m (8 Turbinen)</text>
   <text x="536" y="168" fill="#e2b45a">Goldener Korridor (+10 m)</text>
   <text x="735" y="196" text-anchor="end" fill="#efc987" font-size="10.5" letter-spacing="2">MODELL</text>
  </g>
 </svg>`
}
function hospitalDrawing(){
 return `<svg viewBox="0 0 760 205" role="img" aria-label="Grundriss von Hauptbau und Empfang des Krankenhauses Nr. 126">
  <defs><pattern id="hospGrid" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M0 26V0H26" stroke="#8bcccc" opacity=".2" fill="none"/></pattern></defs>
  <rect width="760" height="205" fill="url(#hospGrid)"/>
  <g transform="translate(380 112)" fill="none" stroke-width="1.6">
   <rect x="-270" y="6" width="540" height="62" fill="#2b4549" stroke="#90c9c7"/>
   <rect x="-270" y="-4" width="32" height="10" fill="#2b4549" stroke="#90c9c7"/>
   <rect x="-92" y="-17" width="184" height="23" fill="#3a5e5c" stroke="#ffd094"/>
   <rect x="-28" y="-58" width="56" height="41" fill="#4f6c66" stroke="#ffd094" stroke-dasharray="4 3"/>
   <path d="M0 -17V6" stroke="#74d7b8" stroke-width="4"/>
   <path d="M-196 6V-4" stroke="#74d7b8" stroke-width="4"/>
   <rect x="-64" y="-50" width="22" height="10" rx="2" fill="#b52b22" stroke="#f2f0e6"/>
   <rect x="44" y="-48" width="22" height="10" rx="2" fill="#b52b22" stroke="#f2f0e6"/>
  </g>
  <g fill="#ddeee8" font-size="14" text-anchor="middle">
   <text x="380" y="28" fill="#ffd094">Vorfahrt &amp; Vordach (МСЧ-126) · 1986 mit Krankenwagen</text>
   <text x="380" y="109" fill="#ffe2a8">Empfang / Schleuse · ≈ 35,4 × 5,2 m</text>
   <text x="380" y="156">Hauptbau (5 Etagen) · ≈ 103,1 × 14,3 m</text>
   <text x="184" y="96" font-size="12" fill="#92d8cd">Poliklinik-Eingang</text>
   <text x="735" y="193" text-anchor="end" fill="#efc987" font-size="11" letter-spacing="2">MODELL</text>
  </g>
 </svg>`
}
function parkDrawing(){
 const m=n=>n.toFixed(2).replace('.',',')
 const outer=Array.from({length:wheel.count},(_,i)=>cabin(i))
 const plan=({w,d},ink)=>`<rect x="${-d/2}" y="${-w/2}" width="${d}" height="${w}" stroke="${ink}" stroke-width=".14"/>`
 return `<svg viewBox="0 0 760 210" role="img" aria-label="Modellansicht des Riesenrads und Grundriss des Autoscooters mit zwölf Wagen">
  <defs><pattern id="parkGrid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M0 30V0H30" stroke="#8bcccc" opacity=".22" fill="none"/></pattern></defs>
  <rect width="760" height="210" fill="url(#parkGrid)"/>
  <g fill="none" stroke="#90c9c7" stroke-width=".135" transform="translate(163 176) scale(6 -6)">
    <polygon points="${outer.map(v=>v.join(',')).join(' ')}"/>
    ${outer.map(([x,y])=>`<path d="M0 ${wheel.hub} L${x} ${y}"/><rect x="${x-.91}" y="${y-1.89}" width="1.82" height=".82" rx=".27" fill="#eeb450" stroke="none"/>`).join('')}
    <path d="M-5 0 L0 ${wheel.hub} 5 0" stroke-width=".44"/>
    <path d="M-15 0h29M-14 0v26m-1 0h2" stroke="#ffd094"/>
  </g>
  <g transform="translate(542 99) scale(11.4)" fill="none">
    ${plan(canopy,'#ffd094')}${plan(track,'#90c9c7')}
    ${cars.map(c=>`<rect x="-.957" y="-.604" width="1.914" height="1.208" rx=".51" fill="#75a9a7" transform="translate(${c.z} ${c.x}) rotate(${c.a*180/Math.PI})"/>`).join('')}
  </g>
  <g fill="#ddeee8" font-size="15" text-anchor="middle">
    <text x="41" y="101">≈ ${wheel.height} m</text><text x="163" y="202">${wheel.count} Gondeln</text>
    <text x="542" y="24" fill="#ffd094">Dach ≈ ${m(canopy.d)} × ${m(canopy.w)} m</text>
    <text x="542" y="185">Fahrbahn ≈ ${m(track.d)} × ${m(track.w)} m</text>
  </g>
 </svg>`
}
function palaceDrawing(){
 const len=palace.right-palace.left
 const scale=7,span=pitch*scale,left=219,width=len*scale
 const number=n=>n.toFixed(2).replace('.',',')
 return `<svg viewBox="0 0 760 200" role="img" aria-label="Platzfassade im Modell mit Bühnenturm und 18 Fensterachsen">
  <defs><pattern id="palaceGrid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M0 28V0H28" stroke="#8bcccc" opacity=".23" fill="none"/></pattern></defs>
  <rect width="760" height="200" fill="url(#palaceGrid)"/>
  <g stroke="#87bdbb" stroke-width="1.3" fill="#284045">
   <path d="M26 161V65H44V16H168V65H201V53H219V161Z"/>
   <rect x="${left}" y="57" width="${width}" height="104"/>
   ${Array.from({length:palace.bays},(_,i)=>`<path d="M${left+i*span} 137v-68h${span}v68zM${left+i*span} 127h${span}" fill="#5197a066"/>`).join('')}
   <path d="M24 161H643 M219 132H615M221 40V23M615.55 40V23M221 31H350M487 31H615 M217 36l8 -10M611 36l8 -10" fill="none" stroke="#ffd094"/>
  </g>
  <g fill="#ddeee8" text-anchor="middle" font-size="15"><text x="106" y="43">Bühnenturm</text><text x="419" y="36">≈ ${number(len)} m</text>
   <text x="418" y="186">Platzfront · ${palace.bays} Felder zu je ≈ ${number(pitch)} m</text></g>
  <text x="737" y="181" text-anchor="end" fill="#efc987" font-size="12" letter-spacing="2">MODELL</text>
 </svg>`
}
function elevation(){
 const pitch=hotel.w*10/16
 let panes=''
 for(let i=0;i<16;i++){
   if(i===2||i===3)continue
   for(let f=1;f<=5;f++)panes+='<rect width="21" height="16.9" x="'+(i*pitch+5)+'" y="'+(224-f*30.5-24)+'"/>'
 }
 return `<svg viewBox="0 0 760 254" role="img" aria-label="Schematische Platzfassade des Modells mit fünf großen Fensterreihen und Dachterrasse">
   <defs><pattern id="hotelGrid" width="30.5" height="30.5" x="35" y="10" patternUnits="userSpaceOnUse"><path d="M30.5 0H0V30.5" fill="none" stroke="#9dd1cf" stroke-opacity=".21"/></pattern></defs>
   <rect width="760" height="254" fill="url(#hotelGrid)"/>
   <g transform="translate(34,18) scale(1 .91)">
     <path d="M0 224V10.5H65V-4H128V10.5H256V-14H441L512-18V224Z" stroke="#a3c6be" fill="#56716e55" stroke-width="1.8"/>
     <path d="M0 41H512M0 193.5H512M65 10.5V193.5M128 10.5V193.5M256 10.5H512" fill="none" stroke="#7aa299"/>
     <g fill="#a1d2ce">${panes}</g>
     <g fill="#eabe7c"><rect x="132" y="199" width="34" height="25"/><rect x="310" y="-8" width="55" height="16"/><rect x="373" y="-8" width="55" height="16"/><rect x="436" y="-8" width="63" height="16"/></g>
   </g>
   <g fill="#cfe4e1" font-size="15"><text x="572" y="28">Dachterrasse</text><text x="572" y="106">5 Gästeetagen</text><text x="572" y="128">je 16 Zimmer</text><text x="572" y="211">Empfang</text><text x="35" y="244" fill="#eabe7c">Modellansicht · Platzseite ohne Vorbau</text></g>
 </svg>`
}
function lanePlan(){
 const start=(lane,end)=>{
  const block=startingBlocks.find(b=>b.lane===lane&&b.end===end)
  if(!block)return lane===3?'<button data-visit="turmprofil">Turm</button>':'<button data-visit="sprungbrett">Brett</button>'
  return `<button data-visit="${block.slug}" aria-label="Bahn ${lane} von der ${end<0?'Uhrseite':'Turmseite'}">${end<0?lane+' →':'← '+lane}</button>`
 }
 return `<section class="lanePlan" aria-label="Standort am Beckenrand">
  <b>Uhrseite</b><span>25 m</span><b>Turmseite</b>
  ${[1,2,3,4,5].map(n=>start(n,-1)+'<i aria-hidden="true"></i>'+start(n,1)).join('')}
  <button class="wheelVisit" data-visit="stellrad">Stellrad am Sprungbrett</button>
 </section>`
}
function section(){
 const line=grade.map(([x,y])=>'L'+(380+x*24)+' '+(58+y*24)).join('')
 return `<svg viewBox="0 0 760 195" aria-label="Modellschnitt des Beckens von der flachen Seite zum Sprungturm" role="img">
   <defs><pattern id="millimetre" width="24" height="24" x="80" y="58" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#9dd1cf" stroke-opacity=".23"/></pattern></defs>
   <rect width="760" height="195" fill="url(#millimetre)"/>
   <path d="M80 58${line}V58Z" fill="#407f88" fill-opacity=".4" stroke="#87cac9"/>
   <path d="M80 58${line}V58" fill="none" stroke="#ffc070" stroke-width="2.4"/>
   <path d="M12 54H80V30M746 54H680V30M80 34H342M418 34H680M75 39l10 -10M675 39l10 -10M56 58v29M48 58h16M48 87h16M707 58v96M699 58h16M699 154h16" stroke="#acd6d3" fill="none"/>
   <g font-size="17" text-anchor="middle" fill="#eff4ea"><text x="380" y="39">${pool.half*2} m</text><text x="107" y="114">≈ 1,2 m</text><text x="643" y="140">bis 4 m</text></g>
   <g font-size="13" fill="#aac6c7" letter-spacing="1.1"><text x="24" y="176">FLACHES ENDE</text><text x="736" y="176" text-anchor="end">SPRUNGTURM</text></g>
 </svg>`
}
export function recordAt(player,plan){
 const c=plan.rooms.find(c=>player.x>=c.l&&player.x<=c.r&&player.z>=c.t&&player.z<=c.b)
 if(plan.b.id===hotel.id)return 5
 if(plan.b.id===84141808){
   if(c?.k==='pool')return player.floor?1:0
   return 2
 }
 if(plan.b.id===9198635)return 3
 if(plan.b.id===209878496)return 4
 if(plan.b.id===hospital.id||plan.b.id===reception.id)return 7
 if(plan.b.id===cinema.id||plan.b.id===musicSchool.id)return 10
 if(plan.b.id===firehouse.id||plan.b.id===school.id)return 11
 if([busStation.id,postOffice.id,departmentStore.id,gastronom.id,pharmacy.id,olympia.id,mebli.id,canteen.id,260103187,231386602,231386601,84141649,84141367,443441969,443441970,231386600].includes(plan.b.id))return 12
 if([jupiter.id,council.id,avanhard.id,miliz.id,atp.id].includes(plan.b.id))return 13
 if([yaniv.id,84141641,84141661,84141285,84141463].includes(plan.b.id))return 14
 if([school1.id,school2.id,school4.id,school5.id,college.id,raduga.id,constructionBlock.id].includes(plan.b.id))return 15
 if([ses.id,infection.id,dorm.id,specialist.id].includes(plan.b.id))return 16
 return 0
}
function cafeDrawing(){
 return `<svg viewBox="0 0 760 205" role="img" aria-label="Lageplan von Café Prypjat, Uferterrasse, Flusshafen und Schiffsanleger">
  <defs><pattern id="cafeGrid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#8bcccc" opacity=".2"/></pattern></defs>
  <rect width="760" height="205" fill="url(#cafeGrid)"/>
  <path d="M0 78Q280 56 760 40V0H0Z" fill="#1e4957" opacity=".82"/>
  <path d="M0 78Q280 56 760 40" fill="none" stroke="#75c7cf" stroke-width="2"/>
  <g stroke-width="1.6" fill="none">
   <rect x="332" y="10" width="26" height="84" fill="#6b6354" stroke="#ffd094"/>
   <rect x="366" y="16" width="16" height="58" rx="4" fill="#2c6f91" stroke="#eef0e6"/>
   <rect x="130" y="92" width="110" height="54" fill="#2f4d50" stroke="#90c9c7"/>
   <rect x="440" y="98" width="136" height="82" fill="#2b4549" stroke="#90c9c7"/>
   <path d="M440 98H576" stroke="#f0a856" stroke-width="4.5"/>
   <rect x="442" y="66" width="132" height="32" fill="#3a524c88" stroke="#90c9c7" stroke-dasharray="4 3"/>
  </g>
  <g fill="#ddeee8" font-size="12" text-anchor="middle">
   <text x="640" y="25" fill="#9bd8e0">Prypjat · Flussarm</text>
   <text x="185" y="123">Flusshafen</text>
   <text x="185" y="162" font-size="11" fill="#92d8cd">Wartehalle (≈ 21,5 × 12 m)</text>
   <text x="345" y="114" fill="#ffd094">Anleger</text>
   <text x="415" y="45" font-size="10.5" fill="#eef0e6">Boot (1986)</text>
   <text x="508" y="86" font-size="11">Uferterrasse</text>
   <text x="508" y="143">Café Prypjat (2 Etagen)</text>
   <text x="508" y="196" font-size="11" fill="#f0a856">Farbglaswand (≈ 20 m)</text>
   <text x="735" y="194" text-anchor="end" fill="#efc987" font-size="10.5" letter-spacing="2">MODELL</text>
  </g>
 </svg>`
}
function cinemaDrawing(){
 return `<svg viewBox="0 0 760 198" role="img" aria-label="Lageplan von Kino Prometej, Musikschule und Prometheus-Denkmal">
  <defs><pattern id="cinGrid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#8bcccc" opacity=".2"/></pattern></defs>
  <rect width="760" height="198" fill="url(#cinGrid)"/>
  <g stroke="#90c9c7" stroke-width="1.6" fill="#2b4549">
   <rect x="82" y="54" width="110" height="96"/>
   <rect x="192" y="96" width="38" height="34" fill="#3a5254"/>
   <rect x="230" y="34" width="110" height="106"/>
   <rect x="448" y="42" width="150" height="122"/>
   <rect x="598" y="62" width="20" height="82" fill="#f0a85644" stroke="#f0a856"/>
  </g>
  <circle cx="672" cy="103" r="14" fill="#5b4933" stroke="#ffd094" stroke-width="2"/>
  <g fill="#ddeee8" font-size="12" text-anchor="middle">
   <text x="210" y="168">Musikschule (2 Etagen · Konzertsaal)</text>
   <text x="523" y="102">Kino Prometej</text>
   <text x="523" y="121" font-size="10.5" fill="#92d8cd">Saal + Vorführraum (1. OG)</text>
   <text x="672" y="138" font-size="11" fill="#ffd094">Prometheus</text>
   <text x="672" y="153" font-size="9.5" fill="#aaa">1986 hier · 2019 KKW</text>
   <text x="735" y="188" text-anchor="end" fill="#efc987" font-size="10.5" letter-spacing="2">MODELL</text>
  </g>
 </svg>`
}
function fireSchoolDrawing(){
 return `<svg viewBox="0 0 760 198" role="img" aria-label="Schema der Feuerwache СВПЧ-6 und der Mittelschule Nr. 3">
  <defs><pattern id="fsGrid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#8bcccc" opacity=".2"/></pattern></defs>
  <rect width="760" height="198" fill="url(#fsGrid)"/>
  <g stroke-width="1.6">
   <rect x="64" y="64" width="176" height="92" fill="#5e2a23" stroke="#e89a87"/>
   <rect x="52" y="34" width="30" height="30" fill="#7c3a2e" stroke="#ffd094"/>
   ${[0,1,2,3].map(i=>`<rect x="${126+i*26}" y="148" width="20" height="10" fill="#c94b3b" stroke="#f0dfd8"/>`).join('')}
   <rect x="380" y="38" width="290" height="120" fill="#2c454a" stroke="#90c9c7"/>
   <rect x="360" y="64" width="20" height="68" fill="#3a595c" stroke="#90c9c7"/>
   <rect x="670" y="64" width="20" height="68" fill="#3a595c" stroke="#90c9c7"/>
   <line x1="380" y1="98" x2="670" y2="98" stroke="#ffd094" stroke-dasharray="5 3"/>
  </g>
  <g fill="#ddeee8" font-size="11.5" text-anchor="middle">
   <text x="152" y="106">Feuerwache СВПЧ-6</text>
   <text x="152" y="124" font-size="10" fill="#ffd094">4 Tore · АЦ-40 (Halle + Vorplatz)</text>
   <text x="108" y="50" font-size="10" fill="#ffd094">Turm 16 m</text>
   <text x="525" y="72">Mittelschule Nr. 3 · 4 Etagen</text>
   <text x="525" y="118" font-size="10.5" fill="#92d8cd">Klassen · Chemieraum · Aula · Turnhalle</text>
   <text x="735" y="188" text-anchor="end" fill="#efc987" font-size="10.5" letter-spacing="2">MODELL</text>
  </g>
 </svg>`
}
function commerceDrawing(){
 return `<svg viewBox="0 0 760 198" role="img" aria-label="Grundrisse von Busbahnhof, Postamt und Kaufhaus">
  <defs><pattern id="comGrid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#8bcccc" opacity=".2"/></pattern></defs>
  <rect width="760" height="198" fill="url(#comGrid)"/>
  <g stroke="#90c9c7" stroke-width="1.6" fill="#2b4549">
   <rect x="44" y="64" width="160" height="72"/>
   <rect x="24" y="96" width="20" height="40" fill="#3a595c"/>
   <path d="M270 36h48v92h136v38H270Z"/>
   <rect x="518" y="48" width="194" height="106"/>
  </g>
  <g fill="#ddeee8" font-size="11.5" text-anchor="middle">
   <text x="124" y="102">Busbahnhof</text>
   <text x="124" y="119" font-size="9.5" fill="#92d8cd">2 Etagen · Bahnsteig</text>
   <text x="362" y="148">Postamt (3 Etagen · АТС)</text>
   <text x="362" y="102" font-size="9.5" fill="#ffd094">L-Grundriss</text>
   <text x="615" y="102">Kaufhaus „Uniwermag“</text>
   <text x="615" y="119" font-size="9.5" fill="#92d8cd">Schalter · Verkaufshalle</text>
   <text x="735" y="188" text-anchor="end" fill="#efc987" font-size="10.5" letter-spacing="2">MODELL</text>
  </g>
 </svg>`
}
function civicDrawing(){
 return `<svg viewBox="0 0 760 198" role="img" aria-label="Schema von Werk Jupiter, Stadtverwaltung und Sportkomplex Awanhard">
  <defs><pattern id="civGrid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#8bcccc" opacity=".2"/></pattern></defs>
  <rect width="760" height="198" fill="url(#civGrid)"/>
  <g stroke="#90c9c7" stroke-width="1.6" fill="#2b4549">
   <rect x="44" y="34" width="218" height="130"/>
   <rect x="308" y="64" width="180" height="62"/>
   <rect x="530" y="54" width="186" height="90"/>
  </g>
  <g fill="#ddeee8" font-size="11.5" text-anchor="middle">
   <text x="153" y="96">Werk Jupiter (4 Etagen)</text>
   <text x="153" y="114" font-size="9.5" fill="#92d8cd">Halle · Elektronik · Dosimetrie · KB</text>
   <text x="398" y="92">Stadtverwaltung</text>
   <text x="398" y="109" font-size="9.5" fill="#ffd094">4 Etagen · Krisenstab (2. OG)</text>
   <text x="623" y="96">Sportkomplex Awanhard</text>
   <text x="623" y="114" font-size="9.5" fill="#92d8cd">2 Etagen · Halle · Kraft · Turnen</text>
   <text x="735" y="188" text-anchor="end" fill="#efc987" font-size="10.5" letter-spacing="2">MODELL</text>
  </g>
 </svg>`
}
function yanivDrawing(){
 return `<svg viewBox="0 0 760 198" role="img" aria-label="Schema von Bahnhof Janow, Dieseltriebzug ДР1А, Kindergarten und Gewächshaus">
  <defs><pattern id="yanGrid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#8bcccc" opacity=".2"/></pattern></defs>
  <rect width="760" height="198" fill="url(#yanGrid)"/>
  <line x1="20" y1="62" x2="740" y2="62" stroke="#999b96" stroke-width="4" stroke-dasharray="10 4"/>
  <rect x="210" y="42" width="160" height="28" rx="4" fill="#26587a" stroke="#e4dfd0" stroke-width="1.5"/>
  <rect x="378" y="42" width="160" height="28" rx="4" fill="#26587a" stroke="#e4dfd0" stroke-width="1.5"/>
  <rect x="130" y="96" width="180" height="58" fill="#2b4549" stroke="#90c9c7" stroke-width="1.6"/>
  <rect x="360" y="102" width="170" height="52" fill="#2b4549" stroke="#ffd094" stroke-width="1.5"/>
  <rect x="560" y="102" width="140" height="52" fill="#24423b" stroke="#88c996" stroke-width="1.5"/>
  <g fill="#ddeee8" font-size="11.5" text-anchor="middle">
   <text x="374" y="34" fill="#ffd094">Zweiteiliger Dieseltriebzug (ДР1А)</text>
   <text x="220" y="129">Bahnhof Janow</text>
   <text x="445" y="131">Kindergärten (17)</text>
   <text x="630" y="131">Gewächshäuser (5)</text>
   <text x="735" y="188" text-anchor="end" fill="#efc987" font-size="10.5" letter-spacing="2">MODELL</text>
  </g>
 </svg>`
}
function districtsDrawing(){
 return `<svg viewBox="0 0 760 198" role="img" aria-label="Schema von Schule Nr. 1, Technikum СПТУ-25, Kaufhalle Raduga und Baukränen КБ-403">
  <defs><pattern id="disGrid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#8bcccc" opacity=".2"/></pattern></defs>
  <rect width="760" height="198" fill="url(#disGrid)"/>
  <g stroke="#90c9c7" stroke-width="1.6" fill="#2b4549">
   <rect x="40" y="54" width="150" height="86"/>
   <rect x="218" y="44" width="150" height="96"/>
   <rect x="396" y="58" width="142" height="82"/>
   <rect x="570" y="64" width="140" height="76" fill="#3a3d3b" stroke="#e2a028" stroke-dasharray="5 3"/>
  </g>
  <g stroke="#e2a028" stroke-width="2.2">
   <line x1="692" y1="140" x2="692" y2="28"/><line x1="666" y1="34" x2="728" y2="34"/>
  </g>
  <g fill="#ddeee8" font-size="11.5" text-anchor="middle">
   <text x="115" y="92">Schule Nr. 1</text><text x="115" y="110" font-size="9.5" fill="#ffd094">Zivilschutz · Einsturz 2019</text>
   <text x="293" y="88">СПТУ-25</text><text x="293" y="106" font-size="9.5" fill="#92d8cd">RBMK-Schulungspult</text>
   <text x="467" y="94">Raduga</text><text x="467" y="112" font-size="9.5" fill="#92d8cd">Leuchter · Klaviere</text>
   <text x="640" y="104" fill="#ffd094">6. Mikrodistrikt</text><text x="640" y="121" font-size="9.5" fill="#e2a028">3 × КБ-403</text>
   <text x="735" y="188" text-anchor="end" fill="#efc987" font-size="10.5" letter-spacing="2">MODELL</text>
  </g>
 </svg>`
}
function healthDormDrawing(){
 return `<svg viewBox="0 0 760 198" role="img" aria-label="Schema von СЕС, Infektionsabteilung und Arbeiterwohnheim Lasarewa 8">
  <defs><pattern id="hdGrid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#8bcccc" opacity=".2"/></pattern></defs>
  <rect width="760" height="198" fill="url(#hdGrid)"/>
  <g stroke="#90c9c7" stroke-width="1.6" fill="#2b4549">
   <rect x="44" y="64" width="184" height="64"/>
   <rect x="274" y="48" width="196" height="92"/>
   <rect x="514" y="66" width="206" height="62"/>
  </g>
  <circle cx="136" cy="52" r="5" fill="#ffd094"/>
  <g fill="#ddeee8" font-size="11.5" text-anchor="middle">
   <text x="136" y="92">СЕС · Gesundheitsamt</text><text x="136" y="109" font-size="9.5" fill="#92d8cd">3 Etagen · Messmast</text>
   <text x="372" y="88">Infektionsabteilung</text><text x="372" y="106" font-size="9.5" fill="#ffd094">6 Etagen · Box · Autoklav</text>
   <text x="617" y="93">Arbeiterwohnheim</text><text x="617" y="110" font-size="9.5" fill="#92d8cd">5 Etagen · Küche · Zimmer</text>
   <text x="735" y="188" text-anchor="end" fill="#efc987" font-size="10.5" letter-spacing="2">MODELL</text>
  </g>
 </svg>`
}
export function drawingFor(index){
 return index===0?section():index===3?palaceDrawing():index===4?cafeDrawing():index===5?elevation():index===6?parkDrawing():index===7?hospitalDrawing():index===8?reactorDrawing():index===9?controlDrawing():index===10?cinemaDrawing():index===11?fireSchoolDrawing():index===12?commerceDrawing():index===13?civicDrawing():index===14?yanivDrawing():index===15?districtsDrawing():index===16?healthDormDrawing():''
}
function theatreDirectory(row,position){
 return `<section class="hotelDirectory theatreDirectory" aria-label="Blick zur Bühne">
   <div><b>Blick zur Bühne</b>
    <select aria-label="Reihe im Zuschauersaal">${Array.from({length:20},(_,i)=>`<option value="${i+1}" ${row===i+1?'selected':''}>Reihe ${i+1}</option>`).join('')}</select>
   </div>
   ${position?`<div class="aislePosition">Standort · Reihe ${position.row} · ${['links','Mittelgang','rechts'][position.side]}</div>`:''}
   <div class="hallRows" aria-hidden="true">${Array.from({length:20},(_,i)=>`<i class="${position?.row===i+1?'here aisle'+position.side+' ':''}${row===i+1?'chosen':''}"></i>`).join('')}</div>
   <div class="seatLinks">${['Links','Mittelgang','Rechts'].map((text,i)=>`<button data-visit="saal-${row}-${aisles[i]}">${text}</button>`).join('')}</div>
   <p>Am Kassenschalter</p>
   <div>${ticketStops.map(({id,row},i)=>`<button data-visit="${id}">Kasse ${i+1}<br>Reihe ${row}</button>`).join('')}</div>
 </section>`
}
const directories={
 5:{title:'Zimmer wählen',place:'Hotel',prefix:'zimmer-',floors:5,sides:[['Rückseite',8],['Platzseite',8]]},
 7:{title:'Zimmer wählen',place:'Krankenhaus',prefix:'station-',floors:4,sides:[['Westseite',4],['Ostseite',5]]}
}
const bedsideLabel=(floor,date)=>(date===2?'Nachttisch':'Ruftaster')+' · '+(100*floor+6)
function roomDirectory(config,floor,date){
 const {title,place,prefix,floors,sides}=config
 let n=floor*100
 return `<section class="hotelDirectory ${prefix}wahl" aria-label="${title}">
  <div><b>${title}</b><select aria-label="Etage im ${place}">${Array.from({length:floors},(_,i)=>`<option value="${i+1}" ${floor===i+1?'selected':''}>${i+1}. Etage</option>`).join('')}</select></div>
  ${prefix==='station-'?`<div class="wardLinks"><button class="dutyVisit" data-visit="${dutySlug(floor)}">Dienstzimmer · ${floor}. OG</button>
   <button class="bedsideVisit" data-visit="ruftaster-${floor}">${bedsideLabel(floor,date)}</button></div>`:''}
  ${sides.map(([label,count])=>`<div class="hotelSide"><span>${label}</span>${Array.from({length:count},()=>{
   n++
   return `<button data-visit="${prefix}${n}" aria-label="Zimmer ${n}">${n}</button>`
  }).join('')}</div>`).join('')}
 </section>`
}
function visitDate(date){
 return `<div class="visitDate" role="group" aria-label="Zeitstand für die Standortwahl">
  ${['25.04.1986','26.04.1986','2019'].map((label,i)=>`<button data-date="${i}" aria-pressed="${date===i}">${label}</button>`).join('')}
 </div>`
}
// The paper is 72% of a 320 mm case and 80% of its 360 mm height.
// Plot the model's own eleven strokes without assigning physical readings.
function stripChart(points){
 const x=i=>(115.2+points[i]*320).toFixed(2),y=i=>(144+(.38-i*.068)*360).toFixed(2)
 return `<svg viewBox="0 0 230.4 288" aria-hidden="true">
  <rect width="100%" height="100%" fill="#ede8cd"/>
  <path d="${Array.from({length:24},(_,i)=>'M'+i*9.6+' 0v288M0 '+i*12+'h230.4').join('')}" stroke="#9fb5a2" stroke-width=".55"/>
  <path d="M115.2 0v288M0 144h230.4" stroke="#739082"/>
  ${points.slice(1).map((_,i)=>`<path d="M${x(i)} ${y(i)}L${x(i+1)} ${y(i+1)}" stroke="${i%2?'#ac3c2b':'#214c79'}" stroke-width="3" stroke-linecap="round"/>`).join('')}
 </svg>`
}
// Original miniature of the fairground. Each cabin pivots about its hanger.
function wheelFilm(){
 return `<svg viewBox="0 0 480 216" role="img" aria-label="Gezeichnetes Riesenrad vor den Wohnblocks von Prypjat">
  <defs>
   <linearGradient id="fairSky" x2="0" y2="1"><stop stop-color="#427f90"/><stop offset="1" stop-color="#f2c894"/></linearGradient>
   <pattern id="fairWindows" width="11" height="9" patternUnits="userSpaceOnUse"><rect width="7" height="5" fill="#466572"/></pattern>
  </defs>
  <rect width="480" height="216" fill="url(#fairSky)"/>
  <circle cx="92" cy="74" r="34" fill="#ffe2a5"/>
  <path stroke="#fff2d6" opacity=".54" stroke-width="3" d="M36 53h43m-18 4h88m226-24h54m-83 5h55"/>
  ${Array.from({length:9},(_,i)=>{
    const h=38+i*37%67
    return `<g transform="translate(${59*i-10} ${193-h})"><rect width="54" height="${h}" fill="#abb6aa"/><rect x="3" y="4" width="49" height="${h-5}" fill="url(#fairWindows)"/><path fill="#708889" d="M0 0h9v${h}H0Z"/></g>`
  }).join('')}
  ${Array.from({length:44},(_,i)=>`<ellipse cx="${i*11}" cy="179" rx="11" ry="${16+i*19%37}" fill="${i%2?'#305858':'#4a7162'}"/>`).join('')}
  <rect y="184" width="480" height="32" fill="#334b47"/>
  <path fill="#cb9968" d="M120 216L228 186H330L446 216Z"/>
  <path d="M225 193L268 94 311 193M236 166H300" stroke="#233c47" stroke-width="7" fill="none"/>
  <g transform="translate(268 94)">
   <g id="fairWheel" stroke="#612f29" fill="none">
    <circle r="82" stroke-width="3"/><circle r="71" stroke-width="2"/>
    ${Array.from({length:20},(_,i)=>`<g transform="rotate(${i*18})">
     <path d="M0 0V-82L22 -67.5M0 -82L-22 -67.5" stroke-width="1.35"/>
     <g transform="translate(0 -82)"><g class="fairCabin">
      <path d="M0 0L-7 11H7Z" stroke-width="1.5"/>
      <path fill="#efaa35" d="M-9 10H9L6 18H-6Z"/>
      <path stroke="#fee5a4" stroke-width="2" d="M-8 11H8"/>
     </g></g>
    </g>`).join('')}
   </g>
   <circle r="10" fill="#db663a" stroke="#643d33" stroke-width="3"/><circle r="4" fill="#ffe2a5"/>
  </g>
  <path fill="#20393b" d="M0 170L83 184 147 216H0ZM480 158L438 185 393 216H480Z"/>
 </svg>`
}
function inspectFilm(root){
 root.innerHTML=`<div class="title"><b>ENERGETIK · FILMTISCH</b><button aria-label="Schließen" id="closeNotes">×</button></div>
 <article id="filmViewer">
  <select aria-label="Film auswählen" id="filmChoice"><option>Auf dem Prypjat</option><option>Das Riesenrad</option></select>
  <svg viewBox="0 0 480 216" role="img" aria-label="Illustration eines fahrenden Flussschiffs vor dem bewaldeten Ufer">
   <rect width="480" height="216" fill="#eed2a3"/>
   <circle cx="360" cy="69" r="40" fill="#e57f55"/>
   <path fill="#919e86" d="M0 88L72 72 143 92 222 80 315 105 380 88 480 69V137H0Z"/>
   <path fill="#3e6159" d="M0 125${Array.from({length:84},(_,i)=>'L'+(i*6)+' '+(96+14*Math.sin(i*.09)-i*19%17)+'l4 16').join('')}V140H0Z"/>
   <rect y="133" width="480" height="83" fill="#53878a"/>
   <g fill="#e5d19e">${Array.from({length:20},(_,i)=>`<rect x="${323+i*17%32}" y="${136+4*i}" width="${64-i*1.6}" height="1.6"/>`).join('')}</g>
   <g id="boat">
    <path fill="#f8e9bc" d="M-120 8L-39 -2 55 0 13 5Z"/>
    <path fill="#263d43" d="M-48 -12H62L49 0H-42Z"/>
    <path fill="#fdf1cd" d="M-43 -13V-24H28L44 -13ZM5 -24V-32H23L28 -24Z"/>
    <path stroke="#344b4e" stroke-width="5" stroke-dasharray="7 2" d="M-39 -19H32M9 -28H22"/>
    <path stroke="#bf553a" stroke-width="3" d="M-47 -11H61"/>
    <path stroke="#303c39" stroke-width="2" d="M0 -24V-42"/>
    <path fill="#c55843" d="M0 -42L-14 -39 0 -36Z"/>
   </g>
  </svg>
  <input type="range" min="1" max="96" value="1" aria-label="Einzelbild">
  <div><button id="filmPrev" aria-label="Vorheriges Einzelbild">←</button>
   <button id="filmPlay">Abspielen</button>
   <button id="filmNext" aria-label="Nächstes Einzelbild">→</button>
   <output aria-live="off"></output></div>
  <div class="filmSettings">
   <select id="filmRate" aria-label="Wiedergabetempo">
    <option value="6">0,25×</option><option value="12">0,5×</option><option value="24" selected>1×</option><option value="48">2×</option>
   </select>
   <button id="filmRepeat" aria-pressed="false">Wiederholen</button>
  </div>
  <p>Frei gezeichnet · 24 Bilder pro Sekunde bei 1×</p>
 </article>`
 const range=root.querySelector('input'),play=root.querySelector('#filmPlay'),counter=root.querySelector('output')
 const prev=root.querySelector('#filmPrev'),next=root.querySelector('#filmNext')
 const choice=root.querySelector('#filmChoice'),river=root.querySelector('svg')
 const rate=root.querySelector('#filmRate'),repeat=root.querySelector('#filmRepeat')
 let timer,wheel,cabins,loop=false
 repeat.onclick=()=>{
   loop=!loop
   repeat.setAttribute('aria-pressed',String(loop))
   if(timer)run()
 }
 rate.onchange=()=>{if(timer)run()}
 choice.onchange=()=>{
   stop()
   const current=root.querySelector('svg')
   if(choice.selectedIndex){
    current.outerHTML=wheelFilm()
    wheel=root.querySelector('#fairWheel')
    cabins=root.querySelectorAll('.fairCabin')
   }else{
    current.replaceWith(river)
    wheel=cabins=null
   }
   range.value='1'
   draw()
 }
 function draw(){
   const n=Number(range.value)
   if(wheel){
    const angle=(n-1)*.24
    wheel.setAttribute('transform','rotate('+angle+')')
    cabins.forEach((c,i)=>c.setAttribute('transform','rotate('+(-angle-i*18)+')'))
   }else river.querySelector('#boat').setAttribute('transform','translate('+(57+3.7*n)+' '+(169+1.3*Math.sin(n*.22))+')')
   prev.disabled=n===1
   next.disabled=n===96
   counter.textContent='Bild '+n+' / 96'
 }
 function stop(){
   clearInterval(timer)
   timer=null
   play.textContent='Abspielen'
 }
 function run(){
   clearInterval(timer)
   play.textContent='Pause'
   const start=performance.now(),first=Number(range.value),fps=Number(rate.value)
   timer=setInterval(()=>{
     const frame=first+Math.floor((performance.now()-start)*fps/1000)
     const n=loop?1+(frame-1)%96:Math.min(96,frame)
     if(n!==Number(range.value)){
       range.value=n
       draw()
     }
     if(!loop&&frame>=96)stop()
   },1000/fps)
 }
 play.onclick=()=>{
   if(timer)return stop()
   if(range.value==='96')range.value='1'
   draw()
   run()
 }
 function step(delta){
   stop()
   range.value=Number(range.value)+delta
   draw()
 }
 prev.onclick=()=>step(-1)
 next.onclick=()=>step(1)
 range.oninput=()=>{stop();draw()}
 root.addEventListener('close',stop,{once:true})
 root.querySelector('#closeNotes').onclick=()=>root.close()
 draw()
 root.showModal()
 root.scrollTop=0
}

function inspectStrips(root,strips,date){
 const names=['oben links','oben Mitte','oben rechts','unten links','unten Mitte','unten rechts']
 root.innerHTML=`<div class="title"><b>LEITWARTE 4 · ${['25.04.1986','26.04.1986','2019'][date]}</b><button aria-label="Schließen" id="closeNotes">×</button></div>
 <article class="stripViewer">
  <div><h2>Kurvenschreiber</h2>
   <div class="stripGrid">${strips.map((points,i)=>`<button data-strip="${i}" aria-label="Schreiber ${i+1}, ${names[i]}${points?'':', ausgebaut'}" ${points?'':'disabled'}>${points?stripChart(points):'–'}<span>${i+1}</span></button>`).join('')}</div>
   <p>Wähle einen Papierstreifen. Die Kurven sind frei gezeichnet und zeigen keine historischen Messwerte.</p>
  </div>
  <figure><div></div><figcaption aria-live="polite"></figcaption></figure>
 </article>`
 const buttons=root.querySelectorAll('[data-strip]')
 function select(i){
  buttons.forEach((btn,j)=>btn.setAttribute('aria-pressed',j===i))
  root.querySelector('figure div').innerHTML=stripChart(strips[i])
  root.querySelector('figcaption').textContent='Schreiber '+(i+1)+' · '+names[i]
 }
 buttons.forEach((btn,i)=>{if(strips[i])btn.onclick=()=>select(i)})
 select(strips.findIndex(Boolean))
 root.querySelector('#closeNotes').onclick=()=>root.close()
 root.scrollTop=0
 if(!root.open)root.showModal()
}

function coachSheet({elapsed,running,count,rows}){
 const status=running?'Stand beim Öffnen · Uhr läuft weiter':count||elapsed!=='0:00,0'?'Gestoppte Zeit':'Bereit'
 return `<div class="title"><b>LASURNYJ · TRAINERTISCH</b><button aria-label="Schließen" id="closeNotes">×</button></div>
  <article class="coachSheet">
   <h2>Trainingsprotokoll</h2>
   <div class="coachTotal"><span>${status}</span><strong>${elapsed}</strong></div>
   ${rows.length?`<table>
    <caption>${count>rows.length?'Letzte '+rows.length+' von '+count+' Zwischenzeiten':'Zwischenzeiten'}</caption>
    <thead><tr><th scope="col">Nr.</th><th scope="col">Abschnitt</th><th scope="col">Gesamt</th></tr></thead>
    <tbody>${rows.slice().reverse().map(r=>`<tr><th scope="row">${r.number}</th><td>${r.interval}</td><td>${r.total}</td></tr>`).join('')}</tbody>
   </table>`:'<p>Keine Zwischenzeiten. Starte die Trainingsuhr mit E und drücke 4 oder tippe auf „Zwischenzeit“.</p>'}
  </article>
  <footer><button data-visit="trainingsuhr">Zur Trainingsuhr →</button></footer>`
}

const riverPair={label:'Vom Flussbild zum Anleger',stops:[['flussbild','Hotel Polissja','Flussbild · Zimmer 414'],['bootsblick','Schiffsanleger','Liegeplatz am Café']]}
const pairedViews={
 2:{label:'Fliesenbild im Lehrbecken',stops:[['fliesenbild','Wellen','Möwen'],['abendsonne','Wellen','Sonne']]},
 0:{label:'Zeitmessung',stops:[['trainingsuhr','Beckenrand','Trainingsuhr'],['trainertisch','Beckenrand','Trainertisch']]},
 3:{label:'Auf der Bühne',stops:[['buehnenorgel','Auf der Bühne','Orgel'],['schlagzeug','Auf der Bühne','Schlagzeug']]},
 4:riverPair,5:riverPair,
 7:{label:'Eingriffsraum',stops:[['behandlung','Eingriffsraum','OP-Tisch'],['instrumentenwagen','Eingriffsraum','Instrumenten&shy;wagen']]}
}
export function fieldbook(root,go,currentDate=()=>0,wardFloor=()=>0,currentAisle=()=>null){
 const floors={5:4,7:1}
 let selectedDesk='pult-mitte'
 let row=10
 const show=(index=0,date=currentDate(),table=false,log=null)=>{
   if(log?.film)return inspectFilm(root)
   if(log?.strips)return inspectStrips(root,log.strips,date)
   if(index===7&&!root.open&&wardFloor())floors[7]=wardFloor()
   const position=index===3?currentAisle():null
   if(position&&!root.open)row=position.row
   const file=files[index]
   const picker=index===9?controlPlan(file.places):index===0?lanePlan():directories[index]?roomDirectory(directories[index],floors[index],date):index===3?theatreDirectory(row,position):''
   const pairs=pairedViews[index]?[pairedViews[index]]:[]
   if(index===9)pairs.push({label:'Eingang',stops:[['wandtelefon','Eingang','Wand&shy;telefon'],['feuerloescher','Eingang','Feuer&shy;löscher'],['aktenregal','Eingang','Akten&shy;regal']]})
   if(index===9)pairs.push({label:'Mittelpult',stops:[['schichtbuch','Mittelpult','Schichtbuch'],['schichttasse','Mittelpult','Tasse']]})
   if(index===0)pairs.push({label:'Unter der Galerie',stops:[['sporttasche','Sitzbank','Sporttasche'],['rettungsring','Beckenrand','Rettungsring']]})
   if(index===3)pairs.push({label:'Vorführraum',stops:[['filmtisch','Vorführraum','Filmtisch'],['projektor','Vorführraum','Projektor']]})
   if(index===5)pairs.push({label:'Hotelrestaurant',stops:[['restaurant','Speisesaal','Mittelgang'],['samowar','Speisesaal','Teewagen']]})
   if(index===5)pairs.push({label:'Zimmer 414',stops:[['hotelfernseher','Zimmer 414','Fernseher'],['reisewecker','Zimmer 414','Reise&shy;wecker'],['zimmerschluessel','Rezeption','Schlüssel']]})
   const links=file.places.filter(([id])=>id!=='dienstzimmer'&&!pairs.some(pair=>pair.stops.some(([slug])=>id===slug))&&!(index===9&&Object.hasOwn(controlIcons,id)))
   const area=(index===8||index===9)?'KRAFTWERK':'PRYPJAT'
   root.innerHTML=log?coachSheet(log):table?tableSheet(file.places,date):`<div class="title"><b>${area} &nbsp; / &nbsp; QUELLEN</b><button aria-label="Schließen" id="closeNotes">×</button></div>
    <nav>${files.map((f,i)=>`<button data-file="${i}" aria-pressed="${i===index}">${f.tab}</button>`).join('')}</nav>
    <article>
      <h2>${file.title}</h2>
      ${picker||pairs.length?visitDate(date):''}
      ${pairs.map(pair=>`<div class="pairedStops${pair.stops.length===3?' threeStops':''}" role="group" aria-label="${pair.label}">
       ${pair.stops.map(([id,place,text])=>`<button data-visit="${id}"><small>${place}</small>${text}</button>`).join(pair.stops.length===3?'':'<span aria-hidden="true">↔</span>')}
      </div>`).join('')}
      ${picker}
      ${index===9?'<button id="readTable">Raumplan mit Erklärungen öffnen →</button>':''}
      ${drawingFor(index)}
      <div class="provenance">
       <div><b>ÖFFENTLICHE QUELLEN</b>${file.known}</div>
       <div><b>ANNAHMEN IM MODELL</b>${file.model}</div>
      </div>
      <div class="citations">${file.links.map(([text,url])=>`<a target="_blank" rel="noopener noreferrer" href="${url}">${text} ↗</a>`).join('')}</div>
    </article>
    <footer>${links.map(([id,text])=>`<button data-visit="${id}">${text} →</button>`).join('')}</footer>`
   if(table){
    const buttons=root.querySelectorAll('[data-desk]'),visit=root.querySelector('[data-visit]')
    const choose=id=>{
     selectedDesk=id
     for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.desk===id))
     root.querySelector('.deskNote').textContent=tableNotes[id]
     visit.dataset.visit=id
     visit.textContent=new Map(file.places).get(id)+' ansehen →'
    }
    for(const button of buttons)button.onclick=()=>choose(button.dataset.desk)
    root.querySelector('#toArchive').onclick=()=>show(9,date)
    choose(selectedDesk)
   }
   if(index===9&&!table)root.querySelector('#readTable').onclick=()=>show(9,date,true)
   root.scrollTop=0
   if(!root.open)root.showModal()
   if(position)root.querySelector(".hallRows").scrollIntoView({block:"center"})
   else if(table)root.querySelector('[data-desk][aria-pressed=true]').focus()
   else if(index===9)root.querySelector('#readTable').focus({preventScroll:true})
   const hall=root.querySelector('.theatreDirectory')
   if(hall)hall.querySelector('select').onchange=e=>{
     row=Number(e.target.value)
     hall.querySelectorAll('i').forEach((line,i)=>line.classList.toggle('chosen',row===i+1))
     hall.querySelectorAll('.seatLinks [data-visit]').forEach((button,i)=>button.dataset.visit='saal-'+row+'-'+aisles[i])
   }
   const directory=root.querySelector('.hotelDirectory:not(.theatreDirectory)')
   if(directory){
    const select=directory.querySelector('select')
    select.onchange=()=>{
     const floor=floors[index]=Number(select.value)
     const desk=directory.querySelector('.dutyVisit')
     if(desk){
      desk.dataset.visit=dutySlug(floor)
      desk.textContent='Dienstzimmer · '+floor+'. OG'
      const bed=directory.querySelector('.bedsideVisit')
      bed.dataset.visit='ruftaster-'+floor
      bed.textContent=bedsideLabel(floor,date)
     }
     directory.querySelectorAll('.hotelSide [data-visit]').forEach((button,i)=>{
      const n=floor*100+i+1
      button.textContent=n
      button.dataset.visit=directories[index].prefix+n
      button.setAttribute('aria-label','Zimmer '+n)
     })
    }
   }
   const dates=root.querySelectorAll('[data-date]')
   for(const button of dates)button.onclick=()=>{
    date=Number(button.dataset.date)
    if(index===7)directory.querySelector('.bedsideVisit').textContent=bedsideLabel(floors[index],date)
    for(const option of dates)option.setAttribute('aria-pressed',String(option===button))
   }
   root.querySelector('#closeNotes').onclick=()=>root.close()
   for(const button of root.querySelectorAll('[data-file]'))button.onclick=()=>{show(+button.dataset.file,date);root.querySelector('nav [aria-pressed=true]').focus()}
   for(const button of root.querySelectorAll('[data-visit]'))button.onclick=()=>{root.close();go(button.dataset.visit,(button.closest('article')||button.dataset.visit==='lehrbecken')?date:undefined)}
 }
 return show
}
