import { useState, useMemo, useCallback } from 'react';
import DeckGL from '@deck.gl/react';
import { OrbitView, LineLayer } from 'deck.gl';
import { SimpleMeshLayer } from '@deck.gl/mesh-layers';
import { generateChunksData, CHUNK_SIZE, WORLD_HEIGHT } from '../utils/chunkGenerator';
import { BLOCK_COLORS } from '../utils/blockTypes';
import { createBoxMesh } from '../utils/boxMesh';

const BOX_MESH = createBoxMesh();

const INITIAL_VIEW_STATE = {
  target: [24, 24, 40],
  rotationX: 35,
  rotationOrbit: -45,
  zoom: -1.3,
  minZoom: -4,
  maxZoom: 3,
};

const VIEWS = [new OrbitView({ id: 'orbit', controller: true })];

function buildGridLines(centerX, centerZ, radius, chunkSize) {
  const lines = [];
  const minX = (centerX - radius) * chunkSize;
  const maxX = (centerX + radius + 1) * chunkSize;
  const minZ = (centerZ - radius) * chunkSize;
  const maxZ = (centerZ + radius + 1) * chunkSize;
  const y = 0;

  for (let cx = centerX - radius; cx <= centerX + radius + 1; cx++) {
    const x = cx * chunkSize;
    lines.push({ from: [x, minZ, y], to: [x, maxZ, y] });
  }
  for (let cz = centerZ - radius; cz <= centerZ + radius + 1; cz++) {
    const z = cz * chunkSize;
    lines.push({ from: [minX, z, y], to: [maxX, z, y] });
  }
  return lines;
}

export default function ChunkViewer({ settings, onVoxelHover, onViewStateChange, onVoxelsChange }) {
  const { centerChunkX, centerChunkZ, radius, maxY, showGrid, showWater, showLeaves } = settings;

  const [viewState, setViewState] = useState(INITIAL_VIEW_STATE);

  const rawVoxels = useMemo(() => {
    return generateChunksData(centerChunkX, centerChunkZ, radius, maxY);
  }, [centerChunkX, centerChunkZ, radius, maxY]);

  const voxels = useMemo(() => {
    const filtered = rawVoxels.filter(v => {
      if (!showWater && v.blockType === 10) return false;
      if (!showLeaves && v.blockType === 12) return false;
      return true;
    });
    if (onVoxelsChange) onVoxelsChange(filtered);
    return filtered;
  }, [rawVoxels, showWater, showLeaves]);

  const gridLines = useMemo(() => {
    if (!showGrid) return [];
    return buildGridLines(centerChunkX, centerChunkZ, radius, CHUNK_SIZE);
  }, [centerChunkX, centerChunkZ, radius, showGrid]);

  const handleViewStateChange = useCallback(({ viewState: vs }) => {
    setViewState(vs);
    if (onViewStateChange) onViewStateChange(vs);
  }, [onViewStateChange]);

  const meshLayer = useMemo(() => new SimpleMeshLayer({
    id: 'chunks',
    data: voxels,
    mesh: BOX_MESH,
    getPosition: d => d.position,
    getColor: d => BLOCK_COLORS[d.blockType] || [200, 200, 200, 255],
    getTransformMatrix: null,
    sizeScale: 1,
    pickable: true,
    autoHighlight: true,
    highlightColor: [255, 255, 100, 80],
    onHover: info => {
      if (onVoxelHover) onVoxelHover(info.object || null);
    },
    parameters: {
      depthTest: true,
      depthMask: true,
    },
    updateTriggers: {
      getColor: [showWater, showLeaves],
    },
  }), [voxels, showWater, showLeaves, onVoxelHover]);

  const gridLayer = useMemo(() => new LineLayer({
    id: 'grid',
    data: gridLines,
    getSourcePosition: d => d.from,
    getTargetPosition: d => d.to,
    getColor: [80, 80, 100, 180],
    getWidth: 1,
    widthUnits: 'pixels',
  }), [gridLines]);

  const layers = useMemo(() => [meshLayer, gridLayer], [meshLayer, gridLayer]);

  return (
    <DeckGL
      views={VIEWS}
      viewState={viewState}
      onViewStateChange={handleViewStateChange}
      layers={layers}
      controller={{ inertia: true }}
      style={{ width: '100%', height: '100%' }}
      parameters={{ clearColor: [0.07, 0.07, 0.1, 1] }}
    />
  );
}
