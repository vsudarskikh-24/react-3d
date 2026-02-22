import { useState } from 'react';
import CityViewer from './components/CityViewer';
import Sidebar from './components/Sidebar';
import './App.css';

const DEFAULT_SETTINGS = {
  seed: 42,
  size: 480,
  nightMode: false,
  showRoads: true,
  showHighways: true,
  showLights: true,
  wireframe: false,
};

export default function App() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [stats, setStats] = useState(null);

  return (
    <div className="app">
      <Sidebar settings={settings} onChange={setSettings} stats={stats} />
      <div className="viewer-container">
        <CityViewer settings={settings} onStats={setStats} />
        <div className="hint">
          ЛКМ: вращение · ПКМ: перемещение · Колесо: масштаб
        </div>
      </div>
    </div>
  );
}
