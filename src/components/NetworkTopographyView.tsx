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
                  Corredor Geográfico La Puerta — Valera (Radio urbano &lt; 5 km)
                </span>
              </div>
              <div className="flex items-center gap-4 text-xs text-zinc-500">
                <span>● Corto Plazo</span>
                <span>◆ Nodo Transporte Público</span>
                {includeMediumTerm && <span>○ Mediano Plazo</span>}
              </div>
            </div>

            <div className="relative w-full overflow-hidden rounded-lg border border-[#DDE2DC] bg-[#F3F5F1]">
              <svg
                viewBox="0 0 920 520"
                className="w-full h-auto block select-none"
                role="img"
                aria-label="Mapa topográfico esquemático de las estaciones de bicicletas compartidas en La Puerta y Valera"
              >
                {/* Topographic Contour Lines */}
                <path
                  d="M -20 480 Q 240 390, 480 260 T 940 80"
                  fill="none"
                  stroke="#DCE2D9"
                  strokeWidth="1.5"
                  strokeDasharray="6 6"
                />
                <path
                  d="M -20 420 Q 220 330, 440 210 T 940 30"
                  fill="none"
                  stroke="#DCE2D9"
                  strokeWidth="1.5"
                />
                <path
                  d="M 40 530 Q 320 410, 560 280 T 950 150"
                  fill="none"
                  stroke="#DCE2D9"
                  strokeWidth="1.5"
                />

                {/* Primary Road Axis: Valera <-> Mendoza Fría <-> La Puerta <-> Mirador */}
                <path
                  d="M 45 495 L 165 380 L 245 325 L 365 265 L 470 235 L 575 185 L 685 140 L 780 95"
                  fill="none"
                  stroke="#C5CEC2"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M 45 495 L 165 380 L 245 325 L 365 265 L 470 235 L 575 185 L 685 140 L 780 95"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  strokeDasharray="8 6"
                />

                {/* Secondary Urban Loop: Mercado <-> Ambulatorio <-> Plaza <-> Paseo */}
                <path
                  d="M 365 265 L 410 145 L 575 185"
                  fill="none"
                  stroke="#94A396"
                  strokeWidth="3"
                  strokeDasharray="4 4"
                />

                {/* Geographic Labels */}
                <text
                  x="760"
                  y="45"
                  className="fill-zinc-500 text-[11px] font-mono"
                  textAnchor="end"
                >
                  CORDILLERA NORTE · 1.835 m
                </text>
                <text
                  x="30"
                  y="508"
                  className="fill-zinc-500 text-[11px] font-mono"
                >
                  CORREDOR HACIA VALERA
                </text>

                {/* Station Nodes */}
                {visibleStations.map((st) => {
                  const isSelected = selectedStation?.id === st.id;
                  const fillColor =
                    st.phase === 'mediano'
                      ? '#0284C7'
                      : isSelected
                      ? '#14532D'
                      : '#27272A';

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
                          r={22}
                          fill="#14532D"
                          opacity={0.14}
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
                        className={`text-[11px] font-mono font-semibold ${
                          isSelected ? 'fill-emerald-900' : 'fill-zinc-800'
                        }`}
                      >
                        {st.code}
                      </text>
                      <text
                        x={st.x}
                        y={st.y + 23}
                        textAnchor="middle"
                        className="text-[10px] fill-zinc-600 font-medium"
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
