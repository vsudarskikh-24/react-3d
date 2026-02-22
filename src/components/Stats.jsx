import { useMemo } from 'react';
import { BLOCK_NAMES } from '../utils/blockTypes';

export default function Stats({ voxels, settings }) {
  const total = voxels.length;

  const counts = useMemo(() => {
    const map = {};
    for (const v of voxels) {
      map[v.blockType] = (map[v.blockType] || 0) + 1;
    }
    return map;
  }, [voxels]);

  const chunkCount = (2 * settings.radius + 1) ** 2;
  const diamondCount = counts[6] || 0;
  const oreTotal = (counts[4] || 0) + (counts[5] || 0) + diamondCount;

  return (
    <div className="stats-bar">
      <div className="stats-title">Статистика</div>
      <div className="stat-row">
        <span className="stat-label">Чанков</span>
        <span className="stat-value">{chunkCount}</span>
      </div>
      <div className="stat-row">
        <span className="stat-label">Блоков (видим.)</span>
        <span className="stat-value">{total.toLocaleString('ru')}</span>
      </div>
      <div className="stat-row">
        <span className="stat-label">Срез Y</span>
        <span className="stat-value">{settings.maxY}</span>
      </div>
      <div className="stat-row">
        <span className="stat-label">Руды</span>
        <span className="stat-value gold">{oreTotal}</span>
      </div>
      <div className="stat-row">
        <span className="stat-label">Алмазы</span>
        <span className="stat-value diamond">{diamondCount}</span>
      </div>
    </div>
  );
}
