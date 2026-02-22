import { useState, useMemo, useCallback } from 'react';
import DeckGL from '@deck.gl/react';
import { OrbitView, SolidPolygonLayer, LineLayer, ScatterplotLayer } from 'deck.gl';
import { generateCity } from '../utils/cityGenerator';

const INITIAL_VIEW = {
  target: [0, 0, 80],
  rotationX: 48,
  rotationOrbit: -35,
  zoom: -2.5,
  minZoom: -5,
  maxZoom: 2,
};

const VIEWS = [new OrbitView({ id: 'main', controller: true })];

export default function CityViewer({ settings, onStats }) {
  const { seed, size, nightMode, showRoads, showHighways, showLights, wireframe } = settings;
  const [viewState, setViewState] = useState(INITIAL_VIEW);

  const cityData = useMemo(() => {
    const data = generateCity({ seed, size, nightMode });
    if (onStats) {
      onStats({
        buildings: data.tiers.length,
        roads: data.roads.filter(r => !r.highway).length,
        highways: data.roads.filter(r => r.highway).length,
        lights: data.lights.length,
      });
    }
    return data;
  }, [seed, size, nightMode]);

  const handleViewStateChange = useCallback(({ viewState: vs }) => setViewState(vs), []);

  const bgColor = nightMode ? [0.02, 0.02, 0.06, 1] : [0.38, 0.47, 0.62, 1];

  const groundLayer = useMemo(() => new SolidPolygonLayer({
    id: 'ground',
    data: cityData.groundPolygons,
    getPolygon: d => d.contour,
    getFillColor: d => d.color,
    extruded: false,
    stroked: false,
  }), [cityData.groundPolygons]);

  const buildingLayer = useMemo(() => new SolidPolygonLayer({
    id: 'buildings',
    data: cityData.tiers,
    getPolygon: d => d.polygon,
    getFillColor: d => d.color,
    getElevation: d => d.elevation,
    extruded: true,
    wireframe,
    pickable: true,
    autoHighlight: true,
    highlightColor: [255, 255, 80, 50],
    material: {
      ambient: 0.18,
      diffuse: 0.82,
      shininess: 80,
      specularColor: [200, 220, 255],
    },
  }), [cityData.tiers, wireframe]);

  const normalRoadData = useMemo(() => showRoads ? cityData.roads.filter(r => !r.highway) : [], [cityData.roads, showRoads]);
  const hwRoadData = useMemo(() => showHighways ? cityData.roads.filter(r => r.highway) : [], [cityData.roads, showHighways]);

  const roadLayer = useMemo(() => new LineLayer({
    id: 'roads',
    data: normalRoadData,
    getSourcePosition: d => d.from,
    getTargetPosition: d => d.to,
    getColor: nightMode ? [55, 55, 75, 180] : [65, 65, 85, 210],
    getWidth: 1.2,
    widthUnits: 'pixels',
  }), [normalRoadData, nightMode]);

  const highwayLayer = useMemo(() => new LineLayer({
    id: 'highways',
    data: hwRoadData,
    getSourcePosition: d => d.from,
    getTargetPosition: d => d.to,
    getColor: nightMode ? [255, 190, 60, 230] : [230, 160, 40, 240],
    getWidth: 2.5,
    widthUnits: 'pixels',
  }), [hwRoadData, nightMode]);

  const lightLayer = useMemo(() => {
    if (!showLights || !nightMode) return null;
    return new ScatterplotLayer({
      id: 'lights',
      data: cityData.lights,
      getPosition: d => d.position,
      getColor: d => d.color,
      getRadius: 0.35,
      radiusUnits: 'meters',
      opacity: 1.0,
      radiusMinPixels: 0.5,
      radiusMaxPixels: 2.8,
    });
  }, [cityData.lights, showLights, nightMode]);

  const layers = useMemo(() => [
    groundLayer, roadLayer, highwayLayer, buildingLayer, lightLayer,
  ].filter(Boolean), [groundLayer, roadLayer, highwayLayer, buildingLayer, lightLayer]);

  return (
    <DeckGL
      views={VIEWS}
      viewState={viewState}
      onViewStateChange={handleViewStateChange}
      layers={layers}
      controller={{ inertia: true }}
      style={{ width: '100%', height: '100%' }}
      parameters={{ clearColor: bgColor }}
    />
  );
}
