import { useState } from 'react';
import { geoEqualEarth, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import world from 'world-atlas/countries-50m.json';
import { Pyramid, Sun, Clover, Flower2, Drum, Moon, Landmark, Hammer, Mountain, Globe, ZoomIn } from 'lucide-react';

// [longitude, latitude, icon, highlighted country codes]
export const PLACES = {
  egyptian: [32.6, 25.7, Pyramid, ['818']],
  aztec: [-99.13, 19.43, Sun, ['484']],
  celtic: [-8, 53.3, Clover, ['372', '826']],
  hindu: [83, 25.3, Flower2, ['356']],
  yoruba: [4.56, 7.48, Drum, ['566', '204']],
  philippine: [122, 12, Moon, ['608']],
  greek: [22.35, 40.08, Landmark, ['300']],
  norse: [9, 61, Hammer, ['578', '752', '208', '352']],
  japanese: [136.7, 34.5, Mountain, ['392']],
};
const VIEWS = { World: [-170, 78, 180, -56], 'Europe and Africa': [-25, 68, 50, 0], Asia: [65, 45, 150, 0] };

const projection = geoEqualEarth().fitSize([900, 440], { type: 'Sphere' });
const draw = geoPath(projection);
const countries = feature(world, world.objects.countries).features;

export default function WorldMap({ myths }) {
  const [view, setView] = useState('World');
  const [w, n, e, s] = VIEWS[view];
  // Project points along the whole edge, because the projection curves.
  const edge = [];
  for (let i = 0; i <= 10; i++) {
    const lon = w + ((e - w) * i) / 10;
    const lat = s + ((n - s) * i) / 10;
    edge.push(projection([lon, n]), projection([lon, s]), projection([w, lat]), projection([e, lat]));
  }
  const xs = edge.map((p) => p[0]);
  const ys = edge.map((p) => p[1]);
  const x0 = Math.min(...xs);
  const width = Math.max(...xs) - x0;
  const scale = width / 750;
  const y0 = Math.min(...ys) - 30 * scale;
  const height = Math.max(...ys) - y0;
  const colorOf = (id) => myths.find((m) => PLACES[m.id]?.[3].includes(id))?.color;

  return (
    <section>
      <div className="row">
        {Object.keys(VIEWS).map((v) => (
          <button key={v} aria-pressed={v === view} onClick={() => setView(v)}>
            {v === 'World' ? <Globe size={16} /> : <ZoomIn size={16} />}{v}
          </button>
        ))}
      </div>
      <svg className="map" viewBox={`${x0} ${y0} ${width} ${height}`} role="group" aria-label="Map of mythologies">
        {countries.map((c, i) => {
          const color = colorOf(c.id);
          return <path key={i} className="land" d={draw(c)} style={color && { fill: color, fillOpacity: 0.3 }} />;
        })}
        {myths.map((m) => {
          const [lon, lat, Icon] = PLACES[m.id];
          const [x, y] = projection([lon, lat]);
          return (
            <a key={m.id} href={`#/myth/${m.id}`} aria-label={m.name}>
              <title>{m.name}</title>
              <g transform={`translate(${x} ${y}) scale(${scale})`}>
                <path className="pin" style={{ fill: m.color }} d="M0 0C-3-9-13-14-13-25a13 13 0 1 1 26 0C13-14 3-9 0 0z" />
                <Icon x="-8" y="-33" width="16" height="16" color="#fff" />
              </g>
            </a>
          );
        })}
      </svg>
    </section>
  );
}
