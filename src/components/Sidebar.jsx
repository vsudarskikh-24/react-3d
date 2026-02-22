export default function Sidebar({ settings, onChange, stats }) {
  const set = (key, value) => onChange({ ...settings, [key]: value });

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <span className="sidebar-icon">🏙</span>
        <div>
          <h1>Мегаполис 3D</h1>
          <span className="sidebar-subtitle">Процедурный генератор</span>
        </div>
      </div>

      {stats && (
        <section className="control-section stats-section">
          <h2>Статистика сцены</h2>
          <div className="stat-grid">
            <div className="stat-item">
              <span className="stat-val">{stats.buildings.toLocaleString()}</span>
              <span className="stat-lbl">зданий</span>
            </div>
            <div className="stat-item">
              <span className="stat-val">{stats.roads.toLocaleString()}</span>
              <span className="stat-lbl">дорог</span>
            </div>
            <div className="stat-item">
              <span className="stat-val">{stats.highways}</span>
              <span className="stat-lbl">хайвеев</span>
            </div>
            <div className="stat-item">
              <span className="stat-val">{stats.lights.toLocaleString()}</span>
              <span className="stat-lbl">огней</span>
            </div>
          </div>
        </section>
      )}

      <section className="control-section">
        <h2>Генерация</h2>
        <div className="control-row">
          <label>Сид мира</label>
          <div className="number-control">
            <button onClick={() => set('seed', settings.seed - 1)}>−</button>
            <span>{settings.seed}</span>
            <button onClick={() => set('seed', settings.seed + 1)}>+</button>
          </div>
        </div>
        <div className="control-row">
          <label>Размер</label>
          <div className="number-control">
            <button onClick={() => set('size', Math.max(160, settings.size - 80))}>−</button>
            <span>{settings.size}</span>
            <button onClick={() => set('size', Math.min(640, settings.size + 80))}>+</button>
          </div>
        </div>
        <div className="btn-row">
          <button className="btn-regen" onClick={() => set('seed', Math.floor(Math.random() * 9999))}>
            🎲 Новый город
          </button>
        </div>
      </section>

      <section className="control-section">
        <h2>Режим</h2>
        <label className="toggle-row">
          <input type="checkbox" checked={settings.nightMode} onChange={e => set('nightMode', e.target.checked)} />
          <span>🌙 Ночной режим</span>
        </label>
        <label className="toggle-row">
          <input type="checkbox" checked={settings.wireframe} onChange={e => set('wireframe', e.target.checked)} />
          <span>🔲 Каркас</span>
        </label>
      </section>

      <section className="control-section">
        <h2>Слои</h2>
        <label className="toggle-row">
          <input type="checkbox" checked={settings.showRoads} onChange={e => set('showRoads', e.target.checked)} />
          <span>🛣 Улицы</span>
        </label>
        <label className="toggle-row">
          <input type="checkbox" checked={settings.showHighways} onChange={e => set('showHighways', e.target.checked)} />
          <span>🛤 Хайвеи</span>
        </label>
        <label className="toggle-row">
          <input type="checkbox" checked={settings.showLights} onChange={e => set('showLights', e.target.checked)} />
          <span>💡 Огни зданий</span>
        </label>
      </section>

      <section className="control-section legend-dist">
        <h2>Кварталы</h2>
        <div className="dist-item"><span className="dswatch" style={{background:'#3c78c8'}}/>Деловой центр</div>
        <div className="dist-item"><span className="dswatch" style={{background:'#505564'}}/>Мидтаун</div>
        <div className="dist-item"><span className="dswatch" style={{background:'#828064'}}/>Пригород</div>
        <div className="dist-item"><span className="dswatch" style={{background:'#6e5040'}}/>Промзона</div>
        <div className="dist-item"><span className="dswatch" style={{background:'#3d7040'}}/>Парки</div>
        <div className="dist-item"><span className="dswatch" style={{background:'#1464a0'}}/>Вода</div>
        <div className="dist-item"><span className="dswatch" style={{background:'#1e4878'}}/>Гавань</div>
      </section>

      <div className="sidebar-footer">
        <span>deck.gl + React · {new Date().getFullYear()}</span>
      </div>
    </aside>
  );
}
