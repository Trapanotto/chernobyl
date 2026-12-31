# Block 4

Tschernobyl und Prypjat zu Fuß, im Browser: vier Orte, jeder in drei Zeiten. Ein Druck genügt, und du stehst an derselben Stelle am 25. April 1986, in der Unfallnacht oder im Jahr 2019.

**[Spielen](https://trapanotto.github.io/chernobyl/)** – ohne Anmeldung und ohne Installation, auf Telefon und Rechner.

## Steuerung

| | Telefon | Rechner |
|---|---|---|
| Gehen | links ziehen | WASD oder Pfeile hoch/runter, Umschalt zum Laufen |
| Umsehen | rechts ziehen | klicken, dann Maus; ohne Maus Pfeile links/rechts, Bild auf/ab |
| Zeit wechseln | unten antippen | 1, 2, 3 |
| Tür, Weg | Knopf antippen | E |
| Menü | oben rechts | M |

In jedem Ort liegen drei Spuren, eine je Zeit. Wer sie einen Moment ansieht, erfährt, was dort geschah.

## Technik

- Eigener kleiner WebGL2-Kern, keine Bibliotheken zur Laufzeit.
- Die Orte entstehen als Code in einem Worker. Das indirekte Licht ist vorab berechnet und liegt als kleine Datei bei.
- Zuerst lädt nur, was das erste Bild braucht. Feine Texturen und die anderen Zeiten folgen im Hintergrund.
- Vier Grafikstufen von Sparsam bis Ultra. Die Automatik wählt eine Stufe und senkt bei Bedarf erst die Auflösung, dann die Stufe.

## Entwickeln

```bash
npm ci
npm start
```

| Befehl | Zweck |
|---|---|
| `npm test` | Orte, Kollision, Licht und Startgröße prüfen |
| `npm run build` | fertige Seite nach `_site` bauen |
| `npm run bake -- halle-2` | Licht neu berechnen, nötig nach jeder Änderung an der Geometrie |
| `node tools/shot.mjs prypjat --tier 3` | Bilder aus dem Spiel |
| `node tools/perf.mjs` | Startzeit und Bildkosten messen |
| `node tools/ui.mjs` | Bedienung mit echten Eingaben prüfen |

Ein Push auf `main` veröffentlicht die Seite.

## Herkunft

Modelle, Texturen und Quellen stehen in [QUELLEN.md](QUELLEN.md). Die Ausstattung ist teils frei ergänzt, das Spiel ist keine maßstäbliche Rekonstruktion. Die frühere Fassung bleibt als [v1.13.1](https://github.com/Trapanotto/chernobyl/releases/tag/v1.13.1) erhalten.
