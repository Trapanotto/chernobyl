export const kraftwerk = { grid: { chunk: 24, cell: 2 }, build(b, era) {
  b.bounds = [-40, -40, 40, 40]; b.spawn('start', 0, 14, 0, 0)
  b.field([[-40, -40], [40, -40], [40, 40], [-40, 40]], 0, 'grass')
  b.wall(-8, -6, 8, -6, 0, 6, .4, 'panels', { holes: [{ u0: 2, u1: 5, v0: 1, v1: 3, pane: 'glass' }, { u0: 7, u1: 9, v0: 0, v1: 2.6 }] })
  b.box(3, 0, 0, 5, 1.4, 2, 'rust', { solid: true }); b.cyl(-4, 0, 0, 5, .5, 16, 'tiles', { solid: true }); b.sphere(0, 1, 2, 1, 'steel')
  b.tube([[-6, 1, 4], [-6, 3, 4], [-2, 3, 4]], .15, 10, 'gloss'); b.rail([[-3, 8], [3, 8]], 0, 'gloss', { color: '#d9a020' })
  b.sign(0, 4, -5.7, 4, 1, { text: 'ПРИПЯТЬ', fg: '#fff', bg: '#a02020' }); b.effect('smoke', 6, 0, -9, 2, { color: '#555' }); b.effect('fire', 6, 0, -9, 1)
  b.tree(-9, 2, 'birch', 11); b.tree(9, 3, 'maple', 9); b.tree(12, -8, 'pine', 14); b.tree(-14, -10, 'spruce', 12); b.tree(-18, 0, 'poplar', 13); b.tree(6, 6, 'bush', 2); for (let i = 0; i < 40; i++) b.tree(b.range(-39, 39), b.range(-39, -16), b.pick(['birch', 'pine', 'aspen']), b.range(8, 15))
  b.meadow([[-40, -40], [40, -40], [40, 40], [-40, 40]], era === 2 ? .7 : .12, .8, era === 2 ? 1 : 0); b.meadow([[-6, 4], [6, 4], [6, 12], [-6, 12]], 0, 0)
  b.instance('kiste', m => m.box(-.4, 0, -.4, .4, .8, .4, 'parquet', { solid: true }), [[-1, 0, 5], [1, 0, 5, .4]])
} }
