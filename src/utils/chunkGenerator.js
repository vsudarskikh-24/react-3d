import { BLOCK } from './blockTypes';
import { octaveNoise } from './noise';

const CHUNK_SIZE = 16;
const WORLD_HEIGHT = 128;
const SEA_LEVEL = 52;
const SNOW_LEVEL = 90;
const BEDROCK_LAYERS = 3;

function getTerrainHeight(wx, wz) {
  const base = octaveNoise(wx, wz, 5, 0.5, 0.008);
  const detail = octaveNoise(wx + 1000, wz + 1000, 3, 0.4, 0.04);
  return Math.floor(40 + base * 50 + detail * 10);
}

function getCaveNoise(wx, wy, wz) {
  const n1 = octaveNoise(wx * 0.05, wz * 0.05 + wy * 0.07, 2, 0.5, 1);
  const n2 = octaveNoise(wx * 0.05 + 500, wz * 0.05 - wy * 0.07 + 300, 2, 0.5, 1);
  return n1 * n1 + n2 * n2;
}

function shouldPlaceTree(wx, wz) {
  const v = octaveNoise(wx * 0.3 + 200, wz * 0.3 + 700, 1, 1, 1);
  return v > 0.82;
}

function buildChunkBlocks(offsetX, offsetZ) {
  const blocks = new Uint8Array(CHUNK_SIZE * WORLD_HEIGHT * CHUNK_SIZE);

  const idx = (x, y, z) => x + z * CHUNK_SIZE + y * CHUNK_SIZE * CHUNK_SIZE;

  const treePositions = [];

  for (let lx = 0; lx < CHUNK_SIZE; lx++) {
    for (let lz = 0; lz < CHUNK_SIZE; lz++) {
      const wx = offsetX + lx;
      const wz = offsetZ + lz;
      const height = getTerrainHeight(wx, wz);
      const clampedH = Math.min(height, WORLD_HEIGHT - 2);

      for (let y = 0; y < WORLD_HEIGHT; y++) {
        let blockType = BLOCK.AIR;

        if (y < BEDROCK_LAYERS) {
          blockType = BLOCK.BEDROCK;
        } else if (y <= clampedH) {
          const caveVal = getCaveNoise(wx, y, wz);
          if (y > 5 && caveVal < 0.12) {
            blockType = BLOCK.AIR;
          } else if (y === clampedH) {
            if (clampedH <= SEA_LEVEL + 1) {
              blockType = BLOCK.SAND;
            } else if (clampedH >= SNOW_LEVEL) {
              blockType = BLOCK.SNOW;
            } else {
              blockType = BLOCK.GRASS;
            }
          } else if (y >= clampedH - 3) {
            if (clampedH <= SEA_LEVEL + 1) {
              blockType = BLOCK.SAND;
            } else {
              blockType = BLOCK.DIRT;
            }
          } else {
            const oreRand = octaveNoise(wx * 2.1 + y * 3.7, wz * 2.1 + y * 1.3, 1, 1, 1);
            if (y < 16 && oreRand > 0.9) {
              blockType = BLOCK.DIAMOND_ORE;
            } else if (y < 40 && oreRand > 0.85) {
              blockType = BLOCK.IRON_ORE;
            } else if (oreRand > 0.82) {
              blockType = BLOCK.COAL_ORE;
            } else {
              const gravelRand = octaveNoise(wx * 3.7 + y, wz * 3.3 - y * 0.5, 1, 1, 1);
              blockType = gravelRand > 0.88 ? BLOCK.GRAVEL : BLOCK.STONE;
            }
          }
        } else if (y <= SEA_LEVEL && clampedH < SEA_LEVEL) {
          if (clampedH < 5) {
            blockType = y < 5 ? BLOCK.LAVA : BLOCK.AIR;
          } else {
            blockType = BLOCK.WATER;
          }
        }

        blocks[idx(lx, y, lz)] = blockType;
      }

      if (
        height > SEA_LEVEL + 2 &&
        height < SNOW_LEVEL - 5 &&
        shouldPlaceTree(wx, wz)
      ) {
        treePositions.push({ lx, lz, height });
      }
    }
  }

  for (const { lx, lz, height } of treePositions) {
    const trunkH = 5 + Math.floor(octaveNoise(lx + offsetX * 0.5, lz + offsetZ * 0.5, 1, 1, 1) * 3);
    for (let ty = height + 1; ty <= Math.min(height + trunkH, WORLD_HEIGHT - 2); ty++) {
      blocks[idx(lx, ty, lz)] = BLOCK.WOOD;
    }
    const topY = height + trunkH;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dlx = -2; dlx <= 2; dlx++) {
        for (let dlz = -2; dlz <= 2; dlz++) {
          if (dlx === 0 && dlz === 0) continue;
          const nx = lx + dlx;
          const nz = lz + dlz;
          const ny = topY + dy;
          if (nx >= 0 && nx < CHUNK_SIZE && nz >= 0 && nz < CHUNK_SIZE && ny >= 0 && ny < WORLD_HEIGHT) {
            if (blocks[idx(nx, ny, nz)] === BLOCK.AIR) {
              const dist = Math.sqrt(dlx * dlx + dlz * dlz + dy * dy);
              if (dist < 2.8) blocks[idx(nx, ny, nz)] = BLOCK.LEAVES;
            }
          }
        }
      }
    }
    for (let dy = topY - 1; dy <= topY + 1; dy++) {
      for (let dlz = -1; dlz <= 1; dlz++) {
        for (let dlx = -1; dlx <= 1; dlx++) {
          const nx = lx + dlx;
          const nz = lz + dlz;
          if (nx >= 0 && nx < CHUNK_SIZE && nz >= 0 && nz < CHUNK_SIZE && dy >= 0 && dy < WORLD_HEIGHT) {
            if (blocks[idx(nx, dy, nz)] === BLOCK.AIR) {
              blocks[idx(nx, dy, nz)] = BLOCK.LEAVES;
            }
          }
        }
      }
    }
  }

  return blocks;
}

function isSolid(blocks, x, y, z) {
  if (x < 0 || x >= CHUNK_SIZE || z < 0 || z >= CHUNK_SIZE || y < 0 || y >= WORLD_HEIGHT) return false;
  const b = blocks[x + z * CHUNK_SIZE + y * CHUNK_SIZE * CHUNK_SIZE];
  return b !== BLOCK.AIR;
}

export function generateChunksData(centerChunkX, centerChunkZ, radius, maxY) {
  const voxels = [];

  for (let cx = centerChunkX - radius; cx <= centerChunkX + radius; cx++) {
    for (let cz = centerChunkZ - radius; cz <= centerChunkZ + radius; cz++) {
      const offsetX = cx * CHUNK_SIZE;
      const offsetZ = cz * CHUNK_SIZE;
      const blocks = buildChunkBlocks(offsetX, offsetZ);
      const chunkIndex = ((cx - (centerChunkX - radius)) * (2 * radius + 1)) + (cz - (centerChunkZ - radius));

      for (let lx = 0; lx < CHUNK_SIZE; lx++) {
        for (let lz = 0; lz < CHUNK_SIZE; lz++) {
          for (let y = 0; y < Math.min(maxY, WORLD_HEIGHT); y++) {
            const b = blocks[lx + lz * CHUNK_SIZE + y * CHUNK_SIZE * CHUNK_SIZE];
            if (b === BLOCK.AIR) continue;

            const exposed =
              !isSolid(blocks, lx + 1, y, lz) ||
              !isSolid(blocks, lx - 1, y, lz) ||
              !isSolid(blocks, lx, y + 1, lz) ||
              !isSolid(blocks, lx, y - 1, lz) ||
              !isSolid(blocks, lx, y, lz + 1) ||
              !isSolid(blocks, lx, y, lz - 1) ||
              lx === 0 || lx === CHUNK_SIZE - 1 ||
              lz === 0 || lz === CHUNK_SIZE - 1;

            if (exposed) {
              voxels.push({
                position: [offsetX + lx, offsetZ + lz, y],
                blockType: b,
                chunkIndex,
              });
            }
          }
        }
      }
    }
  }

  return voxels;
}

export { CHUNK_SIZE, WORLD_HEIGHT };
