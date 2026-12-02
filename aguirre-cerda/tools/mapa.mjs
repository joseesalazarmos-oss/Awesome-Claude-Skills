// Mapas para los reels de Pedro Aguirre Cerda (Natural Earth 1:50m vía world-atlas).
// Uso: node mapa.mjs <carpeta con node_modules de world-atlas, topojson-client y d3-geo> <salida.json>
import {createRequire} from 'module';
import fs from 'fs';
const [dir, out] = process.argv.slice(2);
const req = createRequire(dir + '/');
const topo = req('world-atlas/countries-50m.json');
const {feature} = req('topojson-client');
const d3 = await import(dir + '/node_modules/d3-geo/src/index.js');
const fc = feature(topo, topo.objects.countries);
const byName = Object.fromEntries(fc.features.map((f) => [f.properties.name, f]));
const r1 = (p) => p.map((n) => Math.round(n * 10) / 10);
const res = {};

// 1) Chile (Mercator, igual que el reel de Balmaceda pero con todo el país)
{
  const proj = d3.geoMercator().center([-71, -38]).scale(1650).translate([540, 960]);
  const path = d3.geoPath(proj).digits(1);
  res.chile = {countries: {}, places: {}};
  for (const [n, k] of [['Chile', 'chile'], ['Argentina', 'argentina'], ['Bolivia', 'bolivia'], ['Peru', 'peru']]) res.chile.countries[k] = path(byName[n]);
  const P = {pocuro: [-70.6, -32.85], santiago: [-70.66, -33.45], puntaarenas: [-70.91, -53.16], chillan: [-72.1, -36.6], valparaiso: [-71.62, -33.05],
    arica: [-70.3, -18.48], iquique: [-70.15, -20.21], antofagasta: [-70.4, -23.65], copiapo: [-70.33, -27.37], laserena: [-71.25, -29.9], talca: [-71.66, -35.43],
    concepcion: [-73.05, -36.82], temuco: [-72.6, -38.74], valdivia: [-73.24, -39.81], puertomontt: [-72.94, -41.47], coyhaique: [-72.07, -45.57], rancagua: [-70.74, -34.17], losangeles: [-72.35, -37.47], osorno: [-73.13, -40.57], ovalle: [-71.2, -30.6]};
  for (const [k, v] of Object.entries(P)) res.chile.places[k] = r1(proj(v));
}
// 2) Ruta del Winnipeg (Francia -> Panamá -> Valparaíso)
{
  const proj = d3.geoMercator().fitExtent([[60, 380], [1020, 1300]], {type: 'MultiPoint', coordinates: [[-95, 50], [5, 50], [-95, -40], [5, -40]]});
  const path = d3.geoPath(proj).digits(1);
  res.world = {countries: [], route: '', places: {}};
  for (const f of fc.features) { const [lo, la] = d3.geoCentroid(f); if (lo < -125 || lo > 30 || la < -60 || la > 70) continue; const d = path(f); if (d) res.world.countries.push({n: f.properties.name, d}); }
  const route = [[-0.75, 45.2], [-9, 44], [-25, 32], [-50, 20], [-72, 15], [-79.9, 9.35], [-79.5, 8.8], [-81.5, 2], [-82, -10], [-78, -25], [-71.62, -33.05]];
  res.world.route = route.map((p, i) => (i ? 'L' : 'M') + r1(proj(p)).join(' ')).join(' ');
  res.world.places = {pauillac: r1(proj([-0.75, 45.2])), panama: r1(proj([-79.7, 9.1])), valparaiso: r1(proj([-71.62, -33.05]))};
}
// 3) Antártica (azimutal equivalente centrada en el sur)
{
  const proj = d3.geoAzimuthalEqualArea().rotate([70, 70]).scale(1150).translate([540, 900]).clipAngle(40);
  const path = d3.geoPath(proj).digits(1);
  res.ant = {countries: {}, wedge: '', graticule: ''};
  for (const [n, k] of [['Chile', 'chile'], ['Argentina', 'argentina'], ['Antarctica', 'antarctica']]) res.ant.countries[k] = path(byName[n]);
  const wedge = {type: 'Polygon', coordinates: [[[-90, -60], [-90, -89.9], [-53, -89.9], [-53, -60], ...Array.from({length: 38}, (_, i) => [-53 - i, -60]), [-90, -60]]]};
  wedge.coordinates[0].reverse(); res.ant.wedge = path(wedge);
  res.ant.graticule = path(d3.geoGraticule().step([10, 10])());
  res.ant.pole = r1(proj([0, -90]));
  res.ant.m53 = r1(proj([-53, -60])); res.ant.m90 = r1(proj([-90, -60]));
}
fs.writeFileSync(out, JSON.stringify(res));
console.log('chile', res.chile.places.puntaarenas, res.chile.places.arica, 'world', res.world.places, res.world.countries.length, 'ant', res.ant.pole, res.ant.m53, res.ant.m90, res.ant.wedge.length);
