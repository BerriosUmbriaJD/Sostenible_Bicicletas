import React, { useState } from 'react';
import { Mountain, Plus, RotateCcw, Bus } from 'lucide-react';
import { Station } from '../types/proposal';

interface NetworkTopographyViewProps {
  stations: Station[];
  includeMediumTerm: boolean;
  onToggleMediumTerm: (val: boolean) => void;
  onUpdateStation: (id: string, patch: Partial<Station>) => void;
  onAddStation: (station: Station) => void;
  onResetStations: () => void;
}

export const NetworkTopographyView: React.FC<NetworkTopographyViewProps> = ({
  stations,
  includeMediumTerm,
  onToggleMediumTerm,
  onUpdateStation,
  onAddStation,
  onResetStations,
}) => {
  const visibleStations = includeMediumTerm
    ? stations
    : stations.filter((s) => s.phase === 'corto');

  const [selectedId, setSelectedId] = useState<string>(stations[0]?.id ?? 'est-01');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newSector, setNewSector] = useState('Sector Urbano');
  const [newElevation, setNewElevation] = useState(1750);
  const [newSlope, setNewSlope] = useState(4.2);

  const selectedStation =
    visibleStations.find((s) => s.id === selectedId) ?? visibleStations[0];

  const sortedByElevation = [...visibleStations].sort(
    (a, b) => a.elevationM - b.elevationM
  );
  const minElev = Math.min(...sortedByElevation.map((s) => s.elevationM)) - 60;
  const maxElev = Math.max(...sortedByElevation.map((s) => s.elevationM)) + 60;

  const handleCreateStation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const nextIdx = stations.length + 1;
    const created: Station = {
      id: `est-${Date.now()}`,
      code: `EST-${String(nextIdx).padStart(2, '0')}`,
      name: newName.trim(),
      sector: newSector.trim() || 'Casco Urbano',
      phase: 'corto',
      elevationM: newElevation,
      slopePercent: newSlope,
      x: 320 + ((nextIdx * 67) % 380),
      y: 160 + ((nextIdx * 53) % 210),
      docks: 10,
      initialBikes: 6,
      eAssistRatio: newSlope > 4.5 ? 70 : 45,
      transitHub: false,
      solarAutonomyHours: 72,
      demandWeight: 1.0,
      notes: 'Estación agregada por el equipo de Ingeniería Industrial.',
    };
    onAddStation(created);
    setSelectedId(created.id);
    setNewName('');
    setShowAddForm(false);
  };

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-10 space-y-8">
      {/* Header & Horizon Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#DDE2DC] pb-6">
        <div>
          <p className="text-xs uppercase tracking-widest text-zinc-500">
            Ingeniería Industrial · Implantación Territorial
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-zinc-900">
            Red de Estaciones y Perfil Topográfico
          </h1>
          <p className="mt-1 text-sm text-zinc-600 max-w-2xl">
            Seleccione cualquier estación en el plano esquemático o en la curva
            altimétrica para dimensionar anclajes, proporción de asistencia eléctrica
            (E-Assist) y articulación con transporte público.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="inline-flex items-center rounded-lg border border-[#DDE2DC] bg-white p-1">
            <button
              type="button"
              onClick={() => onToggleMediumTerm(false)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                !includeMediumTerm
                  ? 'bg-emerald-900 text-white'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Corto Plazo (8+ Est.)
            </button>
            <button
              type="button"
              onClick={() => onToggleMediumTerm(true)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                includeMediumTerm
                  ? 'bg-emerald-900 text-white'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Mediano Plazo (+Valera)
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDE2DC] bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 hover:bg-[#EFF2EE] whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            Nueva Estación
          </button>

          <button
            type="button"
            onClick={onResetStations}
            title="Restaurar red original"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDE2DC] bg-white px-3 py-2 text-xs font-medium text-zinc-600 hover:text-zinc-900 hover:bg-[#EFF2EE]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restaurar
          </button>
        </div>
      </div>

      {/* Add Station Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreateStation}
          className="rounded-xl border border-[#DDE2DC] bg-white p-5 grid grid-cols-1 sm:grid-cols-5 gap-4 items-end"
        >
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              Nombre de la Estación
            </label>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Ej. Paseo Los Ilustres"
              className="w-full rounded-lg border border-[#DDE2DC] bg-[#F7F8F6] px-3 py-2 text-sm text-zinc-900 focus:border-emerald-800 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              Altitud (m s.n.m.)
            </label>
            <input
              type="number"
              min={500}
              max={2100}
              value={newElevation}
              onChange={(e) => setNewElevation(Number(e.target.value))}
              className="w-full rounded-lg border border-[#DDE2DC] bg-[#F7F8F6] px-3 py-2 text-sm font-mono text-zinc-900 focus:border-emerald-800 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              Pendiente media (%)
            </label>
            <input
              type="number"
              step="0.1"
              min={0.5}
              max={12}
              value={newSlope}
              onChange={(e) => setNewSlope(Number(e.target.value))}
              className="w-full rounded-lg border border-[#DDE2DC] bg-[#F7F8F6] px-3 py-2 text-sm font-mono text-zinc-900 focus:border-emerald-800 focus:outline-none"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 rounded-lg bg-emerald-900 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              Añadir
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-lg border border-[#DDE2DC] px-3 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-50"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {/* Main Split: Left Map + Elevation Profile, Right Station Engineer Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* Topographic Schematic Map */}
          <div className="rounded-xl border border-[#DDE2DC] bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2 text-xs font-medium text-zinc-700">
                <Mountain className="h-4 w-4 text-emerald-900" />
                <span>
                  Cuadrícula Topográfica La Puerta — Valera (Radio urbano &lt; 5 km)
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500">
                <span>● Corto Plazo</span>
                <span>◆ Transporte Público</span>
                {includeMediumTerm && <span>○ Mediano Plazo</span>}
              </div>
            </div>

            <div className="relative w-full overflow-hidden rounded-lg border border-[#DDE2DC] bg-[#F4F6F2]">
              <svg
                viewBox="0 0 920 520"
                className="w-full h-auto block select-none"
                role="img"
                aria-label="Mapa topográfico en cuadrícula de las estaciones en La Puerta con curvas de nivel sombreadas según altitud"
              >
                <defs>
                  <pattern
                    id="topo-grid"
                    width="80"
                    height="65"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M 80 0 L 0 0 0 65"
                      fill="none"
                      stroke="#D3DBD0"
                      strokeWidth="0.75"
                      strokeDasharray="2 3"
                    />
                  </pattern>
                </defs>

                {/* Base Hypsometric Band: < 1.700 m (Valle / Acceso Sur) */}
                <rect x="0" y="0" width="920" height="520" fill="#F1F4EE" />

                {/* Contour Band 1.700 - 1.740 m */}
                <path
                  d="M 110 520 C 170 430, 260 360, 390 295 C 520 230, 620 140, 720 0 L 920 0 L 920 520 Z"
                  fill="#E2EAE0"
                  stroke="#C4D1C0"
                  strokeWidth="1.2"
                />

                {/* Contour Band 1.740 - 1.780 m */}
                <path
                  d="M 275 520 C 310 420, 340 310, 445 245 C 555 180, 650 110, 775 0 L 920 0 L 920 520 Z"
                  fill="#CEDBC9"
                  stroke="#AEBFB0"
                  strokeWidth="1.3"
                />

                {/* Contour Band 1.780 - 1.815 m */}
                <path
                  d="M 465 520 C 510 405, 555 290, 635 215 C 715 140, 770 80, 845 0 L 920 0 L 920 520 Z"
                  fill="#B4C6AE"
                  stroke="#8FA78A"
                  strokeWidth="1.4"
                />

                {/* Contour Band > 1.815 m (Cota Alta Mirador / Cordillera) */}
                <path
                  d="M 650 520 C 685 415, 700 280, 745 190 C 785 110, 835 55, 895 0 L 920 0 L 920 520 Z"
                  fill="#94AC8E"
                  stroke="#6D8768"
                  strokeWidth="1.5"
                />

                {/* Peak Ridge Shading > 1.835 m */}
                <path
                  d="M 745 200 C 780 125, 835 70, 920 25 L 920 270 C 845 265, 780 245, 745 200 Z"
                  fill="#758F70"
                  stroke="#536C4F"
                  strokeWidth="1.4"
                />

                {/* Coordinate Map Grid Overlay */}
                <rect x="0" y="0" width="920" height="520" fill="url(#topo-grid)" />

                {/* Grid Axis Labels (Metric Scale & Sectors) */}
                {['0.0 km', '1.0 km', '2.0 km', '3.0 km', '4.0 km'].map(
                  (label, i) => (
                    <text
                      key={label}
                      x={40 + i * 200}
                      y={18}
                      className="fill-zinc-600 text-[10px] font-mono tabular-nums"
                    >
                      {label}
                    </text>
                  )
                )}
                {['N 1.0', 'N 2.0', 'N 3.0', 'N 4.0'].map((label, i) => (
                  <text
                    key={label}
                    x={10}
                    y={78 + i * 130}
                    className="fill-zinc-500 text-[10px] font-mono tabular-nums"
                  >
                    {label}
                  </text>
                ))}

                {/* Elevation Contour Labels */}
                <text
                  x="255"
                  y="392"
                  transform="rotate(-28 255 392)"
                  className="fill-zinc-600 text-[10px] font-mono"
                >
                  1.700 m
                </text>
                <text
                  x="430"
                  y="270"
                  transform="rotate(-24 430 270)"
                  className="fill-zinc-700 text-[10px] font-mono"
                >
                  1.740 m
                </text>
                <text
                  x="612"
                  y="222"
                  transform="rotate(-32 612 222)"
                  className="fill-zinc-800 text-[10px] font-mono"
                >
                  1.780 m
                </text>
                <text
                  x="768"
                  y="148"
                  transform="rotate(-36 768 148)"
                  className="fill-zinc-900 text-[10px] font-mono font-semibold"
                >
                  1.820 m
                </text>

                {/* Primary Road Axis: Valera <-> Mendoza Fría <-> La Puerta <-> Mirador */}
                <path
                  d="M 45 495 L 165 380 L 245 325 L 365 265 L 470 235 L 575 185 L 685 140 L 780 95"
                  fill="none"
                  stroke="#3F4A3E"
                  strokeOpacity="0.35"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M 45 495 L 165 380 L 245 325 L 365 265 L 470 235 L 575 185 L 685 140 L 780 95"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  strokeDasharray="7 5"
                />

                {/* Secondary Urban Loop: Mercado <-> Ambulatorio <-> Plaza <-> Paseo */}
                <path
                  d="M 365 265 L 410 145 L 575 185"
                  fill="none"
                  stroke="#14532D"
                  strokeOpacity="0.55"
                  strokeWidth="2.5"
                  strokeDasharray="4 4"
                />

                {/* Geographic Labels */}
                <text
                  x="902"
                  y="45"
                  className="fill-zinc-900 text-[11px] font-mono font-semibold"
                  textAnchor="end"
                  paintOrder="stroke"
                  stroke="#FFFFFF"
                  strokeWidth="3"
                  strokeOpacity="0.7"
                >
                  COTA ALTA · 1.835 m
                </text>
                <text
                  x="30"
                  y="508"
                  className="fill-zinc-700 text-[11px] font-mono font-medium"
                >
                  VALLE / CORREDOR VALERA
                </text>

                {/* Station Nodes */}
                {visibleStations.map((st) => {
                  const isSelected = selectedStation?.id === st.id;
                  const fillColor =
                    st.phase === 'mediano'
                      ? '#0284C7'
                      : isSelected
                      ? '#14532D'
                      : '#18181B';

                  return (
                    <g
                      key={st.id}
                      onClick={() => setSelectedId(st.id)}
                      className="cursor-pointer"
                    >
                      {isSelected && (
                        <circle
                          cx={st.x}
                          cy={st.y}
                          r={23}
                          fill="#14532D"
                          opacity={0.18}
                        />
                      )}
                      {st.transitHub ? (
                        <rect
                          x={st.x - 9}
                          y={st.y - 9}
                          width={18}
                          height={18}
                          rx={4}
                          fill={fillColor}
                          stroke="#FFFFFF"
                          strokeWidth="2.5"
                        />
                      ) : (
                        <circle
                          cx={st.x}
                          cy={st.y}
                          r={9}
                          fill={fillColor}
                          stroke="#FFFFFF"
                          strokeWidth="2.5"
                        />
                      )}
                      <text
                        x={st.x}
                        y={st.y - 15}
                        textAnchor="middle"
                        paintOrder="stroke"
                        stroke="#FFFFFF"
                        strokeWidth="3.5"
                        strokeLinejoin="round"
                        className={`text-[11px] font-mono font-semibold ${
                          isSelected ? 'fill-emerald-950' : 'fill-zinc-900'
                        }`}
                      >
                        {st.code} · {st.elevationM}m
                      </text>
                      <text
                        x={st.x}
                        y={st.y + 23}
                        textAnchor="middle"
                        paintOrder="stroke"
                        stroke="#FFFFFF"
                        strokeWidth="3.5"
                        strokeLinejoin="round"
                        className="text-[10px] fill-zinc-800 font-semibold"
                      >
                        {st.name.length > 22
                          ? `${st.name.slice(0, 21)}…`
                          : st.name}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Hypsometric Contour Scale Legend */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-600">
              <span className="font-medium text-zinc-700">
                Escala hipsométrica (curvas de nivel):
              </span>
              <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-4 rounded-xs border border-[#C4D1C0] bg-[#F1F4EE]" />
                  &lt;1.700 m
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-4 rounded-xs border border-[#AEBFB0] bg-[#E2EAE0]" />
                  1.700–1.740 m
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-4 rounded-xs border border-[#8FA78A] bg-[#CEDBC9]" />
                  1.740–1.780 m
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-4 rounded-xs border border-[#6D8768] bg-[#B4C6AE]" />
                  1.780–1.815 m
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-4 rounded-xs border border-[#536C4F] bg-[#758F70]" />
                  &gt;1.815 m
                </span>
              </div>
            </div>
          </div>

          {/* Elevation Profile Chart */}
          <div className="rounded-xl border border-[#DDE2DC] bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="text-sm font-semibold text-zinc-900">
                  Perfil Altimétrico y Criterio de Asistencia Eléctrica (m s.n.m.)
                </h2>
                <p className="text-xs text-zinc-500">
                  Estaciones con pendiente &ge; 4,5% requieren &ge; 60% de flota
                  E-Assist de 250 W o transmisión de 7 velocidades.
                </p>
              </div>
              <span className="text-xs font-mono text-zinc-600 tabular-nums">
                Desnivel red: {Math.min(...visibleStations.map((s) => s.elevationM))}–
                {Math.max(...visibleStations.map((s) => s.elevationM))} m
              </span>
            </div>

            <svg
              viewBox="0 0 860 185"
              className="w-full h-auto block"
              role="img"
              aria-label="Perfil altimétrico de las estaciones"
            >
              <line
                x1="40"
                y1="145"
                x2="830"
                y2="145"
                stroke="#DDE2DC"
                strokeWidth="1"
              />
              {(() => {
                const pts = sortedByElevation.map((st, idx) => {
                  const px =
                    60 +
                    (idx / Math.max(1, sortedByElevation.length - 1)) * 740;
                  const py =
                    135 -
                    ((st.elevationM - minElev) / Math.max(1, maxElev - minElev)) *
                      105;
                  return { st, px, py };
                });

                const polylinePoints = pts
                  .map((p) => `${p.px},${p.py}`)
                  .join(' ');
                const areaPath =
                  pts.length > 0
                    ? `M ${pts[0].px},145 L ${pts
                        .map((p) => `${p.px},${p.py}`)
                        .join(' L ')} L ${pts[pts.length - 1].px},145 Z`
                    : '';

                return (
                  <>
                    <path d={areaPath} fill="#14532D" opacity="0.08" />
                    <polyline
                      fill="none"
                      stroke="#14532D"
                      strokeWidth="2.5"
                      points={polylinePoints}
                    />
                    {pts.map(({ st, px, py }) => {
                      const isSelected = selectedStation?.id === st.id;
                      const steep = st.slopePercent >= 4.5;
                      return (
                        <g
                          key={st.id}
                          onClick={() => setSelectedId(st.id)}
                          className="cursor-pointer"
                        >
                          <circle
                            cx={px}
                            cy={py}
                            r={isSelected ? 7 : 5}
                            fill={steep ? '#D97706' : '#14532D'}
                            stroke="#FFFFFF"
                            strokeWidth="2"
                          />
                          <text
                            x={px}
                            y={py - 11}
                            textAnchor="middle"
                            className="text-[10px] font-mono fill-zinc-700 tabular-nums"
                          >
                            {st.elevationM}m
                          </text>
                          <text
                            x={px}
                            y={165}
                            textAnchor="middle"
                            className={`text-[10px] font-mono ${
                              isSelected
                                ? 'fill-emerald-900 font-semibold'
                                : 'fill-zinc-500'
                            }`}
                          >
                            {st.code}
                          </text>
                        </g>
                      );
                    })}
                  </>
                );
              })()}
            </svg>
          </div>
        </div>

        {/* Right Column: Station Engineering Inspector */}
        {selectedStation && (
          <aside className="lg:col-span-4 rounded-xl border border-[#DDE2DC] bg-white p-6 space-y-6">
            <div className="border-b border-[#DDE2DC] pb-4">
              <div className="flex items-center justify-between text-xs font-mono text-zinc-500">
                <span className="text-emerald-900 font-semibold">
                  {selectedStation.code}
                </span>
                <span>
                  {selectedStation.phase === 'corto'
                    ? 'Corto Plazo'
                    : 'Mediano Plazo'}
                </span>
              </div>
              <h2 className="mt-1 font-display text-xl font-semibold text-zinc-900">
                {selectedStation.name}
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                {selectedStation.sector}
              </p>
            </div>

            {/* Key Physical Telemetry */}
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div className="rounded-lg bg-[#F7F8F6] p-3 border border-[#DDE2DC]">
                <dt className="text-xs text-zinc-500">Cota Altimétrica</dt>
                <dd className="mt-0.5 font-mono font-semibold text-zinc-900 tabular-nums">
                  {selectedStation.elevationM} m s.n.m.
                </dd>
              </div>
              <div className="rounded-lg bg-[#F7F8F6] p-3 border border-[#DDE2DC]">
                <dt className="text-xs text-zinc-500">Pendiente Acceso</dt>
                <dd className="mt-0.5 font-mono font-semibold text-zinc-900 tabular-nums">
                  {selectedStation.slopePercent.toFixed(1)}%{' '}
                  <span className="text-xs font-sans font-normal text-zinc-500">
                    ({selectedStation.slopePercent >= 4.5 ? 'Alta' : 'Moderada'})
                  </span>
                </dd>
              </div>
            </dl>

            {/* Engineering Parameter Sliders */}
            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <label
                    htmlFor="dock-slider"
                    className="font-medium text-zinc-700"
                  >
                    Anclajes Electromagnéticos
                  </label>
                  <span className="font-mono font-semibold text-zinc-900 tabular-nums">
                    {selectedStation.docks} puestos
                  </span>
                </div>
                <input
                  id="dock-slider"
                  type="range"
                  min={8}
                  max={20}
                  step={2}
                  value={selectedStation.docks}
                  onChange={(e) => {
                    const docks = Number(e.target.value);
                    onUpdateStation(selectedStation.id, {
                      docks,
                      initialBikes: Math.min(selectedStation.initialBikes, docks),
                    });
                  }}
                  className="w-full accent-emerald-900"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <label
                    htmlFor="bikes-slider"
                    className="font-medium text-zinc-700"
                  >
                    Dotación Inicial de Bicicletas
                  </label>
                  <span className="font-mono font-semibold text-zinc-900 tabular-nums">
                    {selectedStation.initialBikes} / {selectedStation.docks}
                  </span>
                </div>
                <input
                  id="bikes-slider"
                  type="range"
                  min={2}
                  max={selectedStation.docks}
                  step={1}
                  value={selectedStation.initialBikes}
                  onChange={(e) =>
                    onUpdateStation(selectedStation.id, {
                      initialBikes: Number(e.target.value),
                    })
                  }
                  className="w-full accent-emerald-900"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <label
                    htmlFor="eassist-slider"
                    className="font-medium text-zinc-700"
                  >
                    Proporción E-Assist (250 W)
                  </label>
                  <span className="font-mono font-semibold text-zinc-900 tabular-nums">
                    {selectedStation.eAssistRatio}% eléctrica
                  </span>
                </div>
                <input
                  id="eassist-slider"
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={selectedStation.eAssistRatio}
                  onChange={(e) =>
                    onUpdateStation(selectedStation.id, {
                      eAssistRatio: Number(e.target.value),
                    })
                  }
                  className="w-full accent-emerald-900"
                />
              </div>

              <label className="flex items-center justify-between rounded-lg border border-[#DDE2DC] bg-[#F7F8F6] px-3.5 py-2.5 cursor-pointer">
                <span className="flex items-center gap-2 text-xs font-medium text-zinc-800">
                  <Bus className="h-4 w-4 text-emerald-900" />
                  Articulación Transporte Público
                </span>
                <input
                  type="checkbox"
                  checked={selectedStation.transitHub}
                  onChange={(e) =>
                    onUpdateStation(selectedStation.id, {
                      transitHub: e.target.checked,
                    })
                  }
                  className="h-4 w-4 accent-emerald-900 rounded"
                />
              </label>
            </div>

            <div className="border-t border-[#DDE2DC] pt-4 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Criterio de Implantación Urbana
              </p>
              <p className="text-xs leading-relaxed text-zinc-600">
                {selectedStation.notes}
              </p>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};
