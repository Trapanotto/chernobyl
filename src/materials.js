// Oberflächen. Die Texturen sind auf Mittelwert 0,5 normiert, die Grundfarbe
// kommt immer aus dem Eckpunkt. So stimmen Farbe, Fernsicht und Lichtberechnung überein.
// [Quelle, Kachelgröße m, Rauheit, Metall, Reliefstärke, natürliche Farbe]
export const list = {
  plain:     [null, 1, .62, 0, 0, '#b9b6ad'],
  panels:    ['concrete_panels', 3.6, .85, 0, 1, '#a69d8f'],
  block:     ['concrete_wall_004', 3, .85, 0, 1, '#8d8b80'],
  plaster:   ['painted_plaster_wall', 3, .8, 0, .7, '#c9c5bb'],
  peel:      ['peeling_painted_wall', 2.6, .75, 0, 1, '#a9b3a4'],
  concrete:  ['concrete_floor_worn_02', 3, .8, 0, .8, '#8c857a'],
  hangar:    ['hangar_concrete_floor', 4, .45, 0, .6, '#6b6a66'],
  debris:    ['concrete_debris', 2.4, .92, 0, 1.2, '#8f897f'],
  asphalt:   ['asphalt_02', 4, .88, 0, 1, '#5d5c59'],
  pavers:    ['square_concrete_pavers', 2.4, .85, 0, 1, '#8f7f70'],
  facade:    ['concrete_tile_facade', 2.4, .7, 0, 1, '#b8b1a2'],
  tiles:     ['dirty_tiles', 2, .4, 0, .8, '#9a9c94'],
  parquet:   ['herringbone_parquet', 2, .5, 0, .6, '#8a6742'],
  tread:     ['metal_plate', 1.2, .5, .7, 1, '#6d6b62'],
  sheet:     ['blue_metal_plate', 2.4, .42, .25, .8, '#4c6a72'],
  rust:      ['rusty_metal_04', 2, .8, .3, 1, '#7a4a30'],
  rustpaint: ['rusty_painted_metal', 2, .6, .2, 1, '#8d4b3b'],
  grass:     ['sparse_grass', 3, .95, 0, 1, '#5a6b2f'],
  forest:    ['forrest_ground_01', 3, .95, 0, 1, '#75793f'],
  path:      ['grass_path_2', 3, .95, 0, 1, '#7f7a5c'],
  leaves:    ['leaves_forest_ground', 2.2, .9, 0, 1.2, '#7d6638'],
  bark:      ['pine_bark', 1.2, .95, 0, 1.3, '#6a5546'],
  birch:     ['Bark012', 1.2, .9, 0, 1, '#b9b5a6'],
  // ohne eigene Textur, Sonderbehandlung im Shader
  steel:     [null, 1, .34, .85, 0, '#8d9092'],
  gloss:     [null, 1, .22, 0, 0, '#b04030'],
  water:     [null, 1, .06, 0, 0, '#26343a'],
  pane:      [null, 1, .08, 0, 0, '#1d2a2e'],  // undurchsichtiges Fensterglas
  glass:     [null, 1, .05, 0, 0, '#9fb4b0'],  // durchsichtig, eigener Durchgang
  sign:      [null, 1, .5, 0, 0, '#ffffff'],   // Beschriftung aus dem Zeichenatlas
  leaf:      [null, 1, .8, 0, 0, '#ffffff'],   // Pflanzenatlas, Alphatest
  shaft:     [null, 1, 1, 0, 0, '#ffffff']     // additiver Lichtkegel
}
export const names = Object.keys(list)
export const id = Object.fromEntries(names.map((n, i) => [n, i]))
export const textured = names.filter(n => list[n][0])
// Ebene 0 bleibt neutral, danach folgen die texturierten Oberflächen in Reihenfolge.
export const LAYERS = 1 + textured.length
export const layerOf = names.map(n => list[n][0] ? 1 + textured.indexOf(n) : 0)
export const passOf = names.map(n => n === 'leaf' ? 1 : n === 'glass' || n === 'sign' ? 2 : n === 'shaft' ? 3 : 0)
export function hex(c) {
  if (Array.isArray(c)) return c
  const v = parseInt(c.slice(1), 16)
  return [v >> 16 & 255, v >> 8 & 255, v & 255]
}
