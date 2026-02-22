import { BLOCK, BLOCK_COLORS, BLOCK_NAMES, VISIBLE_BLOCKS } from '../utils/blockTypes';

function colorToCss(rgba) {
  return `rgba(${rgba[0]},${rgba[1]},${rgba[2]},${(rgba[3] ?? 255) / 255})`;
}

export default function Legend() {
  return (
    <div className="legend">
      <div className="legend-title">Легенда блоков</div>
      {VISIBLE_BLOCKS.map(id => (
        <div className="legend-item" key={id} title={BLOCK_NAMES[id]}>
          <span
            className="legend-swatch"
            style={{ background: colorToCss(BLOCK_COLORS[id]) }}
          />
          <span className="legend-label">{BLOCK_NAMES[id]}</span>
        </div>
      ))}
    </div>
  );
}
