// Proyecta el contorno de Chile y países vecinos (Natural Earth 1:50m, vía world-atlas) a coordenadas SVG.
// Uso: node mapa.mjs <carpeta con node_modules de world-atlas, topojson-client y d3-geo> <salida.json>
import {createRequire} from 'module';
import fs from 'fs';
const [dir, out] = process.argv.slice(2);
const req = createRequire(dir + '/');
const topo = req('world-atlas/countries-50m.json');
const {feature} = req('topojson-client');
const d3 = await import(dir + '/node_modules/d3-geo/src/index.js');
const proj = d3.geoMercator().center([-71, -31]).scale(3450).translate([540, 960]);
const path = d3.geoPath(proj).digits(1);
const fc = feature(topo, topo.objects.countries);
const want = {Chile: 'chile', Argentina: 'argentina', Bolivia: 'bolivia', Peru: 'peru'};
const res = {countries: {}, places: {}};
for (const f of fc.features) if (want[f.properties.name]) res.countries[want[f.properties.name]] = path(f);
const P = {iquique: [-70.15, -20.21], caldera: [-70.82, -27.07], valparaiso: [-71.62, -33.05], santiago: [-70.66, -33.45], concon: [-71.52, -32.92],
  placilla: [-71.56, -33.11], quintero: [-71.53, -32.78], malleco: [-72.43, -37.95], antofagasta: [-70.4, -23.65]};
for (const [k, v] of Object.entries(P)) res.places[k] = proj(v).map((n) => Math.round(n * 10) / 10);
fs.writeFileSync(out, JSON.stringify(res));
console.log(Object.keys(res.countries), res.places, Object.values(res.countries).map((s) => s.length));
