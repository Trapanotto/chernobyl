import {supportsDate} from './arrivals.js'
import {searchIndex,searchKeys} from './search.js'
// Curated starting points across the plant, Prypjat and the three eras, plus
// one-time discovery hints so visitors find comparisons, sources and interactions.
export const interactiveStops=[
 ['plantisch','Plantisch · Leitwarte 4','Mit E die Raumskizze öffnen und eines von sechs Pulten und Instrumenten erkunden.'],
 ['schichtbuch','Schichtbuch · Leitwarte 4','Mit E vom aufgeschlagenen Buch zur Tasse am Mittelpult wechseln.'],
 ['hotelfernseher','Fernseher · Hotel Polissja','In Zimmer 414 mit E einschalten und mit 4 zwischen drei Testbildern wechseln.'],
 ['reisewecker','Reisewecker · Hotel Polissja','Den Schlüssel in Zimmer 414 betrachten und mit E zur Rezeption gehen.'],
 ['lichtbruecke','Lichtbrücke · Kulturpalast Energetik','Vom Mittelgang aus mit E Warmweiß, Blau und Sololicht auf der Bühne vergleichen.'],
 ['filmtisch','Filmtisch · Kulturpalast Energetik','Mit 4 zwischen Flussfahrt und Riesenrad wählen oder mit E zum Projektor wechseln.'],
 ['leuchtkasten','Leuchtkasten · Krankenhaus 126','Mit E die Röntgenbilder von Brustkorb und Hand einzeln beleuchten.'],
 ['dienstzimmer','Dienstzimmer · Krankenhaus 126','Am Stationspult mit E der leuchtenden Rufanzeige zu Zimmer 106 folgen.'],
 ['trainingsuhr','Trainingsuhr · Schwimmbad Lasurnyj','Mit E starten, stoppen und zurücksetzen. Mit 4 Zwischenzeiten festhalten.'],
 ['sporttasche','Sporttasche · Schwimmbad Lasurnyj','Schwimmbrille und Spindschlüssel suchen. Mit E zum Rettungsring wechseln.']
].map(([slug,title,summary])=>({id:slug,slug,title,summary,group:'Interaktive Orte',eraLabel:'25. April 1986',era:0,day:true}))

// Keep the route visible on the other side of an interactive stop.
const returnStops=new Map([['schichttasse','schichtbuch'],['gaestebuch','reisewecker'],['projektor','filmtisch'],['station-106','dienstzimmer'],['ruftaster-1','dienstzimmer'],['rettungsring','sporttasche']])
export function routeStop(slug){
 const id=slug.replace(/-(1986|2019)$/,'')
 return interactiveStops.find(stop=>stop.slug===(returnStops.get(id)||id))?.id
}

export const chapters=[
 {
  id:'galerie',group:'Kraftwerk Block 4',title:'Reaktorhalle vor dem Unfall',eraLabel:'25. April 1986',
  summary:'Blick von der Besuchergalerie über den runden Reaktordeckel, Halle und Kran.',
  slug:'',era:0,day:true
 },
 {
  id:'leitwarte',group:'Kraftwerk Block 4',title:'Leitwarte 4 & Goldener Korridor',eraLabel:'25. April 1986',
  summary:'Auf +10,00 m vor der gebogenen Instrumentenwand mit Übergang in den Korridor.',
  slug:'leitwarte',era:0,day:true
 },
 {
  id:'pumpensaal',group:'Kraftwerk Block 4',title:'Pumpensaal +12,50 m (402/4)',eraLabel:'25. April 1986',
  summary:'Hauptumwälzpumpen der Planstudie von Block 4 auf +12,50 m.',
  slug:'pumpensaal',era:0,day:true
 },
 {
  id:'barboter-1986',group:'Kraftwerk Block 4',title:'Barboter-Becken unter Block 4 (012/6)',eraLabel:'26. April 1986 · Nacht',
  summary:'Zweistöckige Druckabbau-Becken mit Fallrohren, Steg, Notablassventilen und Handlampe.',
  slug:'barboter-1986',era:1,day:false
 },
 {
  id:'separatoren',group:'Kraftwerk Block 4',title:'Trommelseparatoren +31,50 m (804/4)',eraLabel:'25. April 1986',
  summary:'Inspektionsgang zwischen den beiden 30 m langen RBMK-Dampftrommel-Separatoren.',
  slug:'separatoren',era:0,day:true
 },
 {
  id:'filterstation-1986',group:'Kraftwerk Block 4',title:'Filterstation ВТ-2 +67,00 m (7001)',eraLabel:'26. April 1986 · Nacht',
  summary:'Vier HEPA-Aerosol- und Aktivkohlebänke samt Abluft-Strahlungsmonitor РКС-2/„Калина“.',
  slug:'filterstation-1986',era:1,day:false
 },
 {
  id:'verteiler-1986',group:'Kraftwerk Block 4',title:'Verteilerraum РГК +12,50 m (404/4)',eraLabel:'26. April 1986 · Nacht',
  summary:'Gruppen-Verteilerkollektoren mit 22 Steigrohren, Antrieben und НВК-Zuleitungen.',
  slug:'verteiler-1986',era:1,day:false
 },
 {
  id:'schaltwarte-1986',group:'Kraftwerk Block 4',title:'6-kV-Schaltanlage & Auslauftest (1313/8)',eraLabel:'26. April 1986 · Nacht',
  summary:'Zwei КРУ-6-кВ-Schaltfeldreihen und Oszillografen-Prüfplatz zum Turbinen-Auslauftest.',
  slug:'schaltwarte-1986',era:1,day:false
 },
 {
  id:'deaerator-1986',group:'Kraftwerk Block 4',title:'Entgasersaal +22,30 m (617/4)',eraLabel:'26. April 1986 · Nacht',
  summary:'Zwei liegende Speisewasser-Entgaser ДП-3200 mit Dom, Schauglas und Ventilen.',
  slug:'deaerator-1986',era:1,day:false
 },
 {
  id:'zuluft-1986',group:'Kraftwerk Block 4',title:'Zuluftzentrale Nord +35,50 m (915/4)',eraLabel:'26. April 1986 · Nacht',
  summary:'Drei Lüftungszüge КТ-120 unter dem 34-m-Zuluftkanal samt Pneumatik-Schaltschränken.',
  slug:'zuluft-1986',era:1,day:false
 },
 {
  id:'filterhalle-1986',group:'Kraftwerk Block 4',title:'Bypass-Reinigung +19,50 m (504/4)',eraLabel:'26. April 1986 · Nacht',
  summary:'Vier Ionenaustauscher-Säulen ФСД-2000 mit Sammelkollektor und Probenahmepult.',
  slug:'filterhalle-1986',era:1,day:false
 },
 {
  id:'drainage-1986',group:'Kraftwerk Block 4',title:'Drainage-Pumpenraum +3,00 m (105/2)',eraLabel:'26. April 1986 · Nacht',
  summary:'Drei ЦНС-60-Sumpfpumpen unter dem Sammelrohr samt Bodenrost und Notbeleuchtung.',
  slug:'drainage-1986',era:1,day:false
 },
 {
  id:'luftkanaele-1986',group:'Kraftwerk Block 4',title:'Luftkanäle Nord +31,50 m (805/4)',eraLabel:'26. April 1986 · Nacht',
  summary:'Drei verzinkte Lüftungskanäle mit Brandschutzklappen КЛОП und Bypass-Rohrleitung.',
  slug:'luftkanaele-1986',era:1,day:false
 },
 {
  id:'zuluft43-1986',group:'Kraftwerk Block 4',title:'Zuluft & Lufterhitzer +43,00 m (2001/4)',eraLabel:'26. April 1986 · Nacht',
  summary:'Drei 4,2 m hohe КСК-4-Lufterhitzertürme unter der Dampfsammelleitung.',
  slug:'zuluft43-1986',era:1,day:false
 },
 {
  id:'sanitaerschleuse-1986',group:'Kraftwerk Block 4',title:'Sanitärschleuse +31,50 m (815/4)',eraLabel:'26. April 1986 · Nacht',
  summary:'Dekontaminationsduschen, РЗБА-04-Kontrollportale und Schutzanzug-Spinde.',
  slug:'sanitaerschleuse-1986',era:1,day:false
 },
 {
  id:'pumpenschicht-1986',group:'Kraftwerk Block 4',title:'Schichtleitstelle ГЦН +12,50 m (431)',eraLabel:'26. April 1986 · Nacht',
  summary:'Überwachungstafel für Hauptumwälzpumpen-Lager und Schichtbuchpult.',
  slug:'pumpenschicht-1986',era:1,day:false
 },
 {
  id:'filter50-1986',group:'Kraftwerk Block 4',title:'Aerosolfilter +50,80 m (4003/2)',eraLabel:'26. April 1986 · Nacht',
  summary:'Zwei ФАРТОС-Kassettenkammern samt Sammelkanal und Strahlungswarnung.',
  slug:'filter50-1986',era:1,day:false
 },
 {
  id:'barbotermess-1986',group:'Kraftwerk Block 4',title:'Barboter-Messgalerie 106/6 (+3,00 m)',eraLabel:'26. April 1986 · Nacht',
  summary:'Zwei Füllstands- und Druckschrankreihen mit Kupfer-Impulsleitungen und Warnleuchte.',
  slug:'barbotermess-1986',era:1,day:false
 },
 {
  id:'dachmess-1986',group:'Kraftwerk Block 4',title:'Dach-Strahlungsmesswarte 1312/2 (+49,95 m)',eraLabel:'26. April 1986 · Nacht',
  summary:'Dosimetrie- und Telemetrieschränke (АКРБ-06) samt Schichtbuchpult und Alarmleuchte.',
  slug:'dachmess-1986',era:1,day:false
 },
 {
  id:'schlotgalerie-1986',group:'Kraftwerk Block 4',title:'Schlot-Dosimetriegalerie 6004 (+61,00 m)',eraLabel:'26. April 1986 · Nacht',
  summary:'Zwei isokinetische Aerosol-Messschrankreihen unter dem Edelstahlsammelrohr.',
  slug:'schlotgalerie-1986',era:1,day:false
 },
 {
  id:'leitwarte-1986',group:'Kraftwerk Block 4',title:'Leitwarte 4 · Unfallnacht',eraLabel:'26. April 1986 · Nacht',
  summary:'Instrumentenwand mit offener АЗ-5-Klappe, abgerollten Schreiberstreifen und Warnleuchten.',
  slug:'leitwarte-1986',era:1,day:false
 },
 {
  id:'unfallnacht',group:'Kraftwerk Block 4',title:'Unfallnacht an Block 4',eraLabel:'26. April 1986 · Nacht',
  summary:'Nordseite der aufgerissenen Ruine mit Schutthalde, Scheinwerfermasten und Rauchfahne.',
  slug:'unfallnacht',era:1,day:false
 },
 {
  id:'maschinenhalle-1986',group:'Kraftwerk Block 4',title:'Maschinenhalle · Dachbrand an ТГ-7',eraLabel:'26. April 1986 · Nacht',
  summary:'Blick über den Löschangriff, offene Dachstellen und Turbogenerator ТГ-7 auf +12,00 m.',
  slug:'maschinenhalle-1986',era:1,day:false
 },
 {
  id:'roter-wald',group:'Kraftwerk Block 4',title:'Westseite & Roter Wald',eraLabel:'26. April 1986 · Tag',
  summary:'Blick nach Westen auf den verfärbten Kiefernwald (Рудий ліс) und Warnschilder am Kraftwerksrand.',
  slug:'roter-wald',era:1,day:true
 },
 {
  id:'zentrum',group:'Prypjat & Unfallfolgen',title:'Zentralplatz, Polissja & Energetik',eraLabel:'25. April 1986',
  summary:'Alltag vor Hotel Polissja und Kulturpalast Energetik mit direktem Eintritt.',
  slug:'zentrum',era:0,day:true
 },
 {
  id:'bandprobe',group:'Prypjat & Unfallfolgen',title:'Energetik · Vor der Bühne',eraLabel:'25. April 1986',
  summary:'Im Mittelgang des Kulturpalasts steht die Bühne für eine fiktive Bandprobe bereit. Wechsle ins Jahr 2019, um den verlassenen Saal zu sehen.',
  slug:'bandprobe',era:0,day:true
 },
 {
  id:'gastronom',group:'Prypjat & Unfallfolgen',title:'Handelszentrum & Gastronom',eraLabel:'25. April 1986',
  summary:'Supermarkt mit Kühltheken, Kassen und Einkaufswagen am Zentralplatz.',
  slug:'gastronom',era:0,day:true
 },
 {
  id:'prypjat',group:'Prypjat & Unfallfolgen',title:'Freizeitpark vor dem 1. Mai',eraLabel:'25. April 1986',
  summary:'Riesenrad, Karussell und Autoscooter; mit E in Gondel oder Wagen Platz nehmen.',
  slug:'prypjat',era:0,day:true
 },
 {
  id:'schwimmbad',group:'Prypjat & Unfallfolgen',title:'Schwimmhalle Lasurnyj',eraLabel:'25. April 1986',
  summary:'25-Meter-Becken mit Sprungturm, Galerie und Lehrbecken am Ufer.',
  slug:'schwimmbad',era:0,day:true
 },
 {
  id:'anleger',group:'Prypjat & Unfallfolgen',title:'Café Prypjat & Schiffsanleger',eraLabel:'25. April 1986',
  summary:'Uferterrasse, 28 m langer Anleger über dem Fluss und Tragflächenboot.',
  slug:'anleger',era:0,day:true
 },
 {
  id:'prometej',group:'Prypjat & Unfallfolgen',title:'Kino Prometej & Statue',eraLabel:'25. April 1986',
  summary:'Vorplatz mit Mosaikfries und der historischen Prometheus-Statue vor dem Kino.',
  slug:'prometej',era:0,day:true
 },
 {
  id:'konzertsaal',group:'Prypjat & Unfallfolgen',title:'Musikschule · Konzertsaal',eraLabel:'25. April 1986',
  summary:'Vortragssaal mit Bühne und geöffnetem Konzertflügel an der Kurchatova-Straße.',
  slug:'konzertsaal',era:0,day:true
 },
 {
  id:'wachschicht',group:'Prypjat & Unfallfolgen',title:'Feuerwache СВПЧ-6 · Alarmnacht',eraLabel:'26. April 1986 · Nacht',
  summary:'Schlauchturm, vier Tore und Löschfahrzeuge im Stil АЦ-40 bei Nachtalarm.',
  slug:'wachschicht',era:1,day:false
 },
 {
  id:'notaufnahme',group:'Prypjat & Unfallfolgen',title:'Krankenhaus Nr. 126 · Unfallnacht',eraLabel:'26. April 1986 · Nacht',
  summary:'Vorfahrt mit Krankenwagen vor Empfang, Sanitärschleuse und Hauptbau (МСЧ-126).',
  slug:'notaufnahme',era:1,day:false
 },
 {
  id:'krisenstab',group:'Prypjat & Unfallfolgen',title:'Stadtverwaltung · Krisenstab',eraLabel:'26. April 1986',
  summary:'Sitzungssaal im 2. OG mit U-Tisch, Kartenwand und Einsatzunterlagen.',
  slug:'krisenstab',era:1,day:true
 },
 {
  id:'autowerkstatt-1986',group:'Prypjat & Unfallfolgen',title:'Kraftfahrzeugbetrieb АТП · Bleischutz',eraLabel:'26. April 1986',
  summary:'Viersäulen-Hebebühnen mit bleigepanzerter ЗИЛ-130-Kabine und Dekontaminationstank.',
  slug:'autowerkstatt-1986',era:1,day:true
 },
 {
  id:'evakuierung',group:'Prypjat & Unfallfolgen',title:'Evakuierung am 27. April 1986',eraLabel:'27. April 1986 · Tag',
  summary:'Buskolonnen und Gepäck auf den Straßen rund um den Zentralplatz.',
  slug:'evakuierung',era:1,day:true
 },
 {
  id:'bahnhof',group:'Prypjat & Unfallfolgen',title:'Bahnhof Janow & Zug ДР1А',eraLabel:'25. April 1986',
  summary:'Südlicher Bahnsteig mit zweiteiligem sowjetischem Dieseltriebzug auf dem Nebengleis.',
  slug:'bahnhof',era:0,day:true
 },
 {
  id:'kindergarten',group:'Prypjat & Unfallfolgen',title:'Kindergarten „Goldenes Schlüsselchen“',eraLabel:'25. April 1986',
  summary:'Gruppenraum mit niedrigen Pastelltischen, Bauklötzen und Spielzeug.',
  slug:'kindergarten',era:0,day:true
 },
 {
  id:'labor',group:'Prypjat & Unfallfolgen',title:'Technikum СПТУ-25 · КВП-Labor',eraLabel:'25. April 1986',
  summary:'Ausbildungslabor mit RBMK-Instrumententafel, Schaltpult und Oszilloskopen.',
  slug:'labor',era:0,day:true
 },
 {
  id:'neubau',group:'Prypjat & Unfallfolgen',title:'6. Wohnviertel im Bau & Kräne КБ-403',eraLabel:'25. April 1986',
  summary:'Drei 38 m hohe Turmdrehkräne und Plattenstapel neben den Rohbauten im Westen.',
  slug:'neubau',era:0,day:true
 },
 {
  id:'mosaik',group:'Prypjat & Unfallfolgen',title:'Prospekt Lenina · Ladenmosaike',eraLabel:'25. April 1986',
  summary:'Monumentale Keramikmosaike auf sechs Ladenpavillons samt Buchhandlung und Bäckerei.',
  slug:'mosaik',era:0,day:true
 },
 {
  id:'hochhaus',group:'Prypjat & Unfallfolgen',title:'Hochhaus „Fujiyama“ · 15. OG',eraLabel:'25. April 1986',
  summary:'Panoramawohnung im 16-Geschosser mit Schrankwand, Samowar und Kalender vom 26. April.',
  slug:'hochhaus',era:0,day:true
 },
 {
  id:'sprecherkabine',group:'Prypjat & Unfallfolgen',title:'Stadion Awanhard · Sprecherkabine',eraLabel:'25. April 1986',
  summary:'Presse- und Ansagertribüne mit Mikrofonen, Bandgerät und Anzeigetafel-Konsole.',
  slug:'sprecherkabine',era:0,day:true
 },
 {
  id:'brotfabrik',group:'Prypjat & Unfallfolgen',title:'Großbäckerei (Хлібозавод)',eraLabel:'25. April 1986',
  summary:'18-m-Tunnelofen ФТЛ-2, Spiralkneter und Kühlwagen mit frischen Laiben.',
  slug:'brotfabrik',era:0,day:true
 },
 {
  id:'okean',group:'Prypjat & Unfallfolgen',title:'Fischgeschäft „Okean“',eraLabel:'25. April 1986',
  summary:'Gefliestes Lebendfisch-Becken, offene Kaviar- und Fischtheke sowie Konservenpyramiden.',
  slug:'okean',era:0,day:true
 },
 {
  id:'sportwaren',group:'Prypjat & Unfallfolgen',title:'Sport- & Touristikwaren',eraLabel:'25. April 1986',
  summary:'Firstzelt, Faltkajak „Салют“, Skier, „Україна“-Räder und Kassentheke mit Bällen.',
  slug:'sportwaren',era:0,day:true
 },
 {
  id:'druckerei',group:'Prypjat & Unfallfolgen',title:'Stadtdruckerei „Tribuna Energetika“',eraLabel:'25. April 1986',
  summary:'Offsetdruckmaschine ПОЛ-54, Zeitungsrollen und Setzer-Pult an der Kurtschatowa-Straße.',
  slug:'druckerei',era:0,day:true
 },
 {
  id:'melodija',group:'Prypjat & Unfallfolgen',title:'Schallplatten- & Fotohaus „Melodija“',eraLabel:'25. April 1986',
  summary:'Vinyl-Stöbertröge, Hörkabinen und offene Theke mit Зеніт-Kameras und Вега-Spielern.',
  slug:'melodija',era:0,day:true
 },
 {
  id:'stadtarchiv',group:'Prypjat & Unfallfolgen',title:'Stadtarchiv & Katasteramt',eraLabel:'25. April 1986',
  summary:'Vier Stahl-Archivregale mit Aktenbänden, Bauplan-Lesetisch und Karteischrank.',
  slug:'stadtarchiv',era:0,day:true
 },
 {
  id:'wasserrettung',group:'Prypjat & Unfallfolgen',title:'Wasserrettungsstation (ОСВОД)',eraLabel:'25. April 1986',
  summary:'Rettungsboot auf Holzschlitten, Tauchkompressor, Pressluftflaschen und Funkpult.',
  slug:'wasserrettung',era:0,day:true
 },
 {
  id:'kesselhaus',group:'Prypjat & Unfallfolgen',title:'Stadtkesselhaus & Fernheizwerk',eraLabel:'25. April 1986',
  summary:'Zwei ДКВР-10-Heizkessel mit Feuerung, Speisewasserpumpen und Enthärtungstanks.',
  slug:'kesselhaus',era:0,day:true
 },
 {
  id:'wasserwerk',group:'Prypjat & Unfallfolgen',title:'Wasserpumpwerk (Водоканал)',eraLabel:'25. April 1986',
  summary:'Drei Д-320-Druckerhöhungspumpen unter blauer Sammelleitung samt Chlorierungstank.',
  slug:'wasserwerk',era:0,day:true
 },
 {
  id:'rosenhaus',group:'Prypjat & Unfallfolgen',title:'Rosengärtnerei & Blumenhaus',eraLabel:'25. April 1986',
  summary:'Vier gemauerte Rosenbeete unter Sprührohren mit Pflanztisch.',
  slug:'rosenhaus',era:0,day:true
 },
 {
  id:'sparkasse',group:'Prypjat & Unfallfolgen',title:'Sparkasse (Ощадкаса) · Lesi Ukrainky 28',eraLabel:'25. April 1986',
  summary:'Kassentresen mit Messinggittern, Abakus und Schreibpulten für Kunden.',
  slug:'sparkasse',era:0,day:true
 },
 {
  id:'sputnik',group:'Prypjat & Unfallfolgen',title:'Reise- & Kulturbüro „Sputnik“ · Kurtschatowa 10A',eraLabel:'25. April 1986',
  summary:'Reiseplakat-Ausstellung, Buchungstresen mit Globus und UdSSR-Routenkarte.',
  slug:'sputnik',era:0,day:true
 },
 {
  id:'bauleitung',group:'Prypjat & Unfallfolgen',title:'Bauleitung & Projektierungsbüro (УБ ЧАЕС)',eraLabel:'25. April 1986',
  summary:'Kulman-Zeichentische mit Blaupausen und Stadtmodell-Tisch an der Druschby Narodiw.',
  slug:'bauleitung',era:0,day:true
 },
 {
  id:'schutzhuelle',group:'33 Jahre später',title:'Neue Schutzhülle (NSC 2019)',eraLabel:'2019',
  summary:'Die 108 Meter hohe Bogenhalle über Block 4 mit dem neuen Schornstein.',
  slug:'schutzhuelle',era:2,day:true
 },
 {
  id:'korridor-2019',group:'33 Jahre später',title:'Goldener Korridor · Trennwand & Denkmal',eraLabel:'2019',
  summary:'Beton- und Bleiportal zwischen Block 3 und 4 sowie das Walerij-Chodemtschuk-Denkmal.',
  slug:'korridor-2019',era:2,day:true
 },
 {
  id:'korium-2019',group:'33 Jahre später',title:'Rohrgalerie +6,00 m · Korium („Elefantenfuß“)',eraLabel:'2019',
  summary:'Erstarrte Koriummasse in Raum 210/7 mit Warnstativ und Arbeitsleuchte (schematische Verortung).',
  slug:'korium-2019',era:2,day:true
 },
 {
  id:'schule1-2019',group:'33 Jahre später',title:'Mittelschule Nr. 1 · Teileinsturz',eraLabel:'2019',
  summary:'Eingestürzte Außenwand des Westflügels mit Schuttberg und Zivilschutzraum.',
  slug:'schule1-2019',era:2,day:true
 },
 {
  id:'kuehlturm-2019',group:'33 Jahre später',title:'Kühlturm · Bauabschnitt 3',eraLabel:'2019',
  summary:'Unvollendeter Kühlturm 1 mit 72-m-Kran БК-1000, Ringleitung, Wandbild und Innenwald.',
  slug:'kuehlturm-2019',era:2,day:true
 },
 {
  id:'stadion-2019',group:'33 Jahre später',title:'Überwachsenes Stadion Awanhard',eraLabel:'2019',
  summary:'Wald auf dem ehemaligen Spielfeld vor der verwitterten Haupttribüne.',
  slug:'stadion-2019',era:2,day:true
 },
 {
  id:'prypjat-2019',group:'33 Jahre später',title:'Waldstadt Prypjat & Riesenrad',eraLabel:'2019',
  summary:'Wald in Straßen und Höfen rund um das verlassene Riesenrad.',
  slug:'prypjat-2019',era:2,day:true
 },
 {
  id:'moebelhaus-2019',group:'33 Jahre später',title:'Möbelhaus „Mebli“ & Konzertflügel',eraLabel:'2019',
  summary:'Gealterte Wohnzimmer-Inseln, Klaviere und der geöffnete Konzertflügel im Ausstellungsraum.',
  slug:'moebelhaus-2019',era:2,day:true
 },
 ...interactiveStops
]

export const searchChapters=searchIndex(chapters,c=>[c.title,c.summary,c.eraLabel,c.id,c.slug,c.group].join(' '))
const groups=['Kraftwerk Block 4','Prypjat & Unfallfolgen','33 Jahre später','Interaktive Orte']

export function chapterMenu(dialog,onSelect,onTour,visited=new Set()){
 const filters=[['all','Alle'],['0','25. Apr 1986'],['1','26.–27. Apr'],['2','2019'],['interactive','Interaktiv']]
 const show=(activeId='')=>{
  let query='',eraFilter='all'
  const index=interactiveStops.findIndex(stop=>stop.id===activeId)
  const count=interactiveStops.length
  const step=(delta,label)=>{
   const stop=interactiveStops[(index+delta+count)%count]
   return `<button data-stop="${stop.id}" aria-label="${label} · ${stop.title}"><span>${label}</span>${stop.title.split(' · ')[0]}</button>`
  }
  dialog.innerHTML=`<div class="title"><b>TSCHERNOBYL &nbsp; / &nbsp; STATIONEN &amp; ZEITSTÄNDE (${chapters.length})</b><button id="closeChapters" aria-label="Schließen">×</button></div>
   ${index<0?'':`<nav class="stopRoute" aria-label="Interaktiver Rundgang">
    ${step(-1,'← Zurück')}
    <strong>Rundgang · ${index+1}/${count}<small>${interactiveStops[index].title.split(' · ')[0]}</small></strong>
    ${step(1,'Weiter →')}
   </nav>`}
   <div class="chapterBar">
    <input id="chapterSearch" type="search" placeholder="Station suchen (z. B. Barboter, Schule, 2019)" aria-label="Station suchen">
    <div class="chapterFilters">${filters.map(([v,label])=>`<button data-era="${v}" aria-pressed="${v==='all'}">${label}</button>`).join('')}</div>
   </div>
   <div class="chapterBody"></div>
   <footer>
    <span class="chapterTip">Überall: <kbd>X</kbd> Zeitvergleich &nbsp;·&nbsp; <kbd>Q</kbd> Quellen &nbsp;·&nbsp; <kbd>M</kbd> Karte</span>
    <button id="startTour">Fototour öffnen <kbd>X</kbd></button>
   </footer>`
  const body=dialog.querySelector('.chapterBody')
  const remaining=interactiveStops.find(stop=>!visited.has(stop.id))
  const resume=remaining?`<button data-resume="${remaining.id}">${visited.size?'Fortsetzen':'Starten'} · ${remaining.title.split(' · ')[0]} →</button>`:'<span class="routeDone">✓ Alle Stationen besucht</span>'
  const render=()=>{
   const matches=searchChapters(query).filter(c=>eraFilter==='interactive'?interactiveStops.includes(c):eraFilter==='all'||String(c.era)===eraFilter)
   const sections=groups.map(group=>{
    const items=matches.filter(c=>c.group===group)
    if(!items.length)return ''
    const progress=group==='Interaktive Orte'&&!query?`<h3 class="routeProgress">Rundgang · ${visited.size} von ${count} besucht</h3>`:`<h3>${group} (${items.length})</h3>`
    return `<section class="chapterGroup">${progress}${group==='Interaktive Orte'&&eraFilter==='interactive'&&!query?resume:''}<div class="chapterGrid">${items.map(c=>
     `<button data-chapter="${c.id}" aria-current="${c.id===activeId}"><span>${c.eraLabel}${visited.has(c.id)?' <em class="routeVisited">✓ Besucht</em>':''}</span><strong>${c.title}</strong><small>${c.summary}</small></button>`
    ).join('')}</div></section>`
   }).join('')
   body.innerHTML=sections||'<p class="chapterEmpty">Keine passenden Stationen gefunden.</p>'
  }
  const visit=id=>{
   dialog.close()
   onSelect(chapters.find(c=>c.id===id))
  }
  for(const button of dialog.querySelectorAll('[data-stop]'))button.onclick=()=>visit(button.dataset.stop)
  body.onclick=e=>{
    const btn=e.target.closest('[data-chapter],[data-resume]')
    if(!btn)return
    visit(btn.dataset.chapter||btn.dataset.resume)
  }
  render()
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
  dialog.querySelector('#closeChapters').onclick=()=>dialog.close()
  dialog.querySelector('#startTour').onclick=()=>{dialog.close();onTour()}
  const search=dialog.querySelector('#chapterSearch')
  search.oninput=e=>{query=e.target.value;render()}
  searchKeys(search,body)
  for(const btn of dialog.querySelectorAll('[data-era]')){
   btn.onclick=()=>{
    eraFilter=btn.dataset.era
    for(const b of dialog.querySelectorAll('[data-era]'))b.setAttribute('aria-pressed',b.dataset.era===eraFilter)
    render()
   }
  }
 }
 return show
}

/** Shows each contextual tip at most once per session so the view stays calm. */
export function createHints(show){
 const seen=new Set()
 return {
  hint(key,text){
   if(seen.has(key))return false
   seen.add(key)
   show(text)
   return true
  },
  has:key=>seen.has(key)
 }
}

// Shared by startup, deep links and visits from the source archive.
const accidentViews=new Set(['unfallnacht','ruine','notaufnahme','evakuierung','wachschicht','krisenstab','roter-wald'])
export function arrivalEra(slug){
 if(slug.endsWith('-2019')||slug==='schutzhuelle')return 2
 return slug.endsWith('-1986')||accidentViews.has(slug)?1:0
}
export function recordDestination(id,current){
 // Dated captions take precedence. Undated places retain the current era.
 if(id==='fensterfront')return {slug:'fensterfront-2019',at:2}
 const explicit=arrivalEra(id)
 if(explicit)return {slug:id,at:explicit}
 const at=['leitwarte3','prometej','feuerwache'].includes(id)?0:current
 return {slug:at===2?id+'-2019':at===1&&supportsDate(id)?id+'-1986':id,at}
}
