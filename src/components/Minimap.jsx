import { useEffect, useRef } from 'react';
import { octaveNoise } from '../utils/noise';

const CHUNK_SIZE = 16;
const SEA_LEVEL = 52;
const SNOW_LEVEL = 90;
const MAX_CANVAS = 224;

function cellSize(radius) {
  const chunks = 2 * radius + 1;
  return Math.max(2, Math.floor(MAX_CANVAS / (chunks * CHUNK_SIZE)));
}

function getColor(wx, wz) {
  const base = octaveNoise(wx, wz, 5, 0.5, 0.008);
  const detail = octaveNoise(wx + 1000, wz + 1000, 3, 0.4, 0.04);
  const h = Math.floor(40 + base * 50 + detail * 10);

  if (h < 5)           return [200,  60,  20];
  if (h <= SEA_LEVEL)  return [ 30, 100, 200];
  if (h <= SEA_LEVEL + 2) return [210, 196, 140];
  if (h >= SNOW_LEVEL) return [230, 240, 255];
  const t = (h - SEA_LEVEL) / (SNOW_LEVEL - SEA_LEVEL);
  const r = Math.round(60  + t * 60);
  const g = Math.round(140 + t * 60);
  const b = Math.round(45  + t * 30);
  return [r, g, b];
}

export default function Minimap({ settings }) {
  const { centerChunkX, centerChunkZ, radius } = settings;
  const canvasRef = useRef(null);
  const CELL = cellSize(radius);
  const size = (2 * radius + 1) * CHUNK_SIZE * CELL;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const minCX = centerChunkX - radius;
    const minCZ = centerChunkZ - radius;
    const totalBlocks = (2 * radius + 1) * CHUNK_SIZE;

    const imgData = ctx.createImageData(size, size);
    const d = imgData.data;

    for (let bx = 0; bx < totalBlocks; bx++) {
      for (let bz = 0; bz < totalBlocks; bz++) {
        const wx = minCX * CHUNK_SIZE + bx;
        const wz = minCZ * CHUNK_SIZE + bz;
        const [r, g, b] = getColor(wx, wz);

        for (let px = 0; px < CELL; px++) {
          for (let pz = 0; pz < CELL; pz++) {
            const ix = bx * CELL + px;
            const iz = bz * CELL + pz;
            const i = (iz * size + ix) * 4;
            d[i]     = r;
            d[i + 1] = g;
            d[i + 2] = b;
            d[i + 3] = 255;
          }
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);

    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 1;
    for (let cx = 0; cx <= 2 * radius + 1; cx++) {
      const x = cx * CHUNK_SIZE * CELL;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, size); ctx.stroke();
    }
    for (let cz = 0; cz <= 2 * radius + 1; cz++) {
      const z = cz * CHUNK_SIZE * CELL;
      ctx.beginPath(); ctx.moveTo(0, z); ctx.lineTo(size, z); ctx.stroke();
    }

    const cx = radius * CHUNK_SIZE * CELL;
    const cz = radius * CHUNK_SIZE * CELL;
    const cw = CHUNK_SIZE * CELL;
    ctx.strokeStyle = 'rgba(255,220,50,0.9)';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx, cz, cw, cw);

    ctx.fillStyle = 'rgba(255,220,50,0.9)';
    ctx.fillRect(cx + cw / 2 - 2, cz + cw / 2 - 2, 4, 4);
  }, [centerChunkX, centerChunkZ, radius, size, CELL]);

  return (
    <div className="minimap-wrapper">
      <div className="minimap-title">Миникарта</div>
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        className="minimap-canvas"
      />
    </div>
  );
}
