// Sudamérica (Natural Earth 1:50m vía world-atlas) para las juntas de 1810.
// Uso: node mapa.mjs <carpeta con node_modules de world-atlas, topojson-client y d3-geo> <salida.json>
import {createRequire} from 'module';
import fs from 'fs';
const [dir, out] = process.argv.slice(2);
const req = createRequire(dir + '/');
const topo = req('world-atlas/countries-50m.json');
const {feature} = req('topojson-client');
const d3 = await import(dir + '/node_modules/d3-geo/src/index.js');
const fc = feature(topo, topo.objects.countries);
const proj = d3.geoMercator().fitExtent([[150, 380], [930, 1320]], {type: 'MultiPoint', coordinates: [[-82, 13], [-34, 13], [-82, -56], [-34, -56]]});
const path = d3.geoPath(proj).digits(1);
const res = {countries: [], places: {}};
for (const f of fc.features) {
  const [lo, la] = d3.geoCentroid(f);
  if (lo < -95 || lo > -30 || la < -60 || la > 25) continue;
  const d = path(f); if (d) res.countries.push({n: f.properties.name, d});
}
const P = {caracas: [-66.9, 10.5], buenosaires: [-58.4, -34.6], bogota: [-74.07, 4.71], santiago: [-70.66, -33.45]};
for (const [k, v] of Object.entries(P)) res.places[k] = proj(v).map((n) => Math.round(n * 10) / 10);
fs.writeFileSync(out, JSON.stringify(res));
console.log(res.countries.length, res.places);
