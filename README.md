# 🏙 Процедурный 3D Мегаполис

Интерактивный 3D-генератор города на основе **React** + **deck.gl**.  
Процедурная генерация небоскрёбов, улиц, хайвеев и световых огней прямо в браузере.

![deck.gl](https://img.shields.io/badge/deck.gl-v9-blue?style=flat-square)
![React](https://img.shields.io/badge/React-v19-61dafb?style=flat-square&logo=react)
![Vite](https://img.shields.io/badge/Vite-v8-646cff?style=flat-square&logo=vite)

## Возможности

- 🏢 **Многоуровневые небоскрёбы** высотой до 500 единиц с setback-архитектурой
- 🔷 **7 форм зданий** — крест, шестигранник, T-форма, L-форма, звезда, восьмигранник
- 🗺 **5 типов районов** — Даунтаун, Мидтаун, Пригород, Промзона, Парки + Вода
- 🌙 **Ночной режим** с тысячами оконных огней, маяками и прожекторами
- 🛤 **Дороги и хайвеи** с процедурными кривыми
- 🎲 **Бесконечная генерация** по случайному сиду

## Требования

- [Node.js](https://nodejs.org/) версии **18** или выше
- npm (идёт в комплекте с Node.js)

## Установка и запуск

```bash
# 1. Клонировать репозиторий
git clone https://github.com/vsudarskikh-24/react-3d.git
cd react-3d

# 2. Установить зависимости
npm install

# 3. Запустить режим разработки
npm run dev
```

Откройте браузер по адресу **http://localhost:5173**

## Сборка продакшена

```bash
# Собрать оптимизированную версию
npm run build

# Предпросмотр собранной версии
npm run preview
```

## Структура проекта

```
src/
├── components/
│   ├── CityViewer.jsx    # 3D-вьювер на deck.gl (SolidPolygonLayer)
│   ├── Sidebar.jsx       # Панель управления
│   ├── ChunkViewer.jsx   # Minecraft-чанковый вьювер (SimpleMeshLayer)
│   ├── Legend.jsx        # Легенда блоков
│   ├── Minimap.jsx       # 2D миникарта
│   └── Stats.jsx         # Панель статистики
└── utils/
    ├── cityGenerator.js  # Процедурный генератор мегаполиса
    ├── chunkGenerator.js # Генератор Minecraft-чанков
    ├── blockTypes.js     # Типы и цвета блоков
    ├── noise.js          # Value noise / fBm
    └── boxMesh.js        # Геометрия куба
```

## Управление камерой

| Действие | Управление |
|---|---|
| Вращение | Левая кнопка мыши + перемещение |
| Перемещение | Правая кнопка мыши + перемещение |
| Масштаб | Колесо мыши |

## Технологии

- [React 19](https://react.dev/)
- [deck.gl 9](https://deck.gl/)
- [Vite 8](https://vitejs.dev/)

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
