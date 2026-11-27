import React, { useEffect, useState } from 'react';
import { Play, Pause, SkipForward, RotateCcw, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { SimulationParams, Station } from '../types/proposal';
import { runHourlySimulation } from '../utils/engineeringEngine';

interface SystemSimulatorViewProps {
  stations: Station[];
  includeMediumTerm: boolean;
  params: SimulationParams;
  onUpdateParams: (patch: Partial<SimulationParams>) => void;
  onResetParams: () => void;
}

export const SystemSimulatorView: React.FC<SystemSimulatorViewProps> = ({
  stations,
  includeMediumTerm,
  params,
  onUpdateParams,
  onResetParams,
}) => {
  const { timeline, summary } = runHourlySimulation(
    stations,
    params,
    includeMediumTerm
  );

  const [hourIndex, setHourIndex] = useState<number>(timeline.length - 1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const activeStations = includeMediumTerm
    ? stations
    : stations.filter((s) => s.phase === 'corto');

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setHourIndex((prev) => {
        if (prev >= timeline.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 650);
    return () => window.clearInterval(timer);
  }, [isPlaying, timeline.length]);

  const currentFrame = timeline[Math.min(hourIndex, timeline.length - 1)];

  const handlePlayPause = () => {
    if (!isPlaying && hourIndex >= timeline.length - 1) {
      setHourIndex(0);
    }
    setIsPlaying((prev) => !prev);
  };

  const handleStep = () => {
    setIsPlaying(false);
    setHourIndex((prev) => (prev + 1) % timeline.length);
  };

  const handleResetTime = () => {
    setIsPlaying(false);
    setHourIndex(0);
  };

  const maxTripsInHour = Math.max(1, ...timeline.map((t) => t.activeTrips));

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-10 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#DDE2DC] pb-6">
        <div>
          <p className="text-xs uppercase tracking-widest text-zinc-500">
            Ingeniería Industrial · Modelado y Análisis de Datos
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-zinc-900">
            Simulación Dinámica y Evaluación de Impacto
          </h1>
          <p className="mt-1 text-sm text-zinc-600 max-w-2xl">
            Modele el flujo horario (06:00–21:00) entre estaciones, evalúe políticas de
            rebalanceo ante el relieve de La Puerta y cuantifique la reducción de
            congestión y emisiones de CO<sub>2</sub>.
          </p>
        </div>

        {/* Scenario Segmented Switch */}
        <div className="inline-flex items-center rounded-lg border border-[#DDE2DC] bg-white p-1 shrink-0">
          {(
            [
              { id: 'laboral', label: 'Día Laboral' },
              { id: 'turistico', label: 'Fin de Semana' },
              { id: 'lluvia', label: 'Lluvia Andina' },
            ] as const
          ).map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => onUpdateParams({ scenario: sc.id })}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                params.scenario === sc.id
                  ? 'bg-emerald-900 text-white'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              {sc.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Quantitative KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-[#DDE2DC] bg-white p-5">
          <p className="text-xs text-zinc-500">Viajes Completados (Día)</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-zinc-900 tabular-nums">
            {summary.completedTrips} viajes
          </p>
          <p className="mt-1 text-xs text-zinc-500 tabular-nums">
            Demanda insatisfecha: {summary.unmetDemand} req.
          </p>
        </div>

        <div className="rounded-xl border border-[#DDE2DC] bg-white p-5">
          <p className="text-xs text-zinc-500">Emisiones CO₂ Evitadas</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-emerald-900 tabular-nums">
            {summary.co2AvoidedKg} kg/día
          </p>
          <p className="mt-1 text-xs text-zinc-500 tabular-nums">
            Proyección mensual: {(summary.co2AvoidedKg * 30).toFixed(0)} kg CO₂
          </p>
        </div>

        <div className="rounded-xl border border-[#DDE2DC] bg-white p-5">
          <p className="text-xs text-zinc-500">Descongestión Casco Central</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-zinc-900 tabular-nums">
            -{summary.congestionReliefPct}% autos
          </p>
          <p className="mt-1 text-xs text-zinc-500 tabular-nums">
            Gasto calórico: {summary.caloriesBurnedTotal.toLocaleString('es-VE')} kcal
          </p>
        </div>

        <div className="rounded-xl border border-[#DDE2DC] bg-white p-5">
          <p className="text-xs text-zinc-500">Índice de Satisfacción Proyectado</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-zinc-900 tabular-nums">
            {summary.avgSatisfactionPct}%
          </p>
          <p className="mt-1 text-xs text-zinc-500 tabular-nums">
            Pico simultáneo: {summary.peakActiveBikes} bicis activas
          </p>
        </div>
      </div>

      {/* Two-Zone Sandbox Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left/Main Interactive Stage (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Playback Bar + Live Station Dock Occupancy */}
          <div className="rounded-xl border border-[#DDE2DC] bg-white p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DDE2DC] pb-4">
              <div>
                <p className="text-xs font-mono text-emerald-900">
                  INSTANTE DE SIMULACIÓN · {currentFrame?.label}
                </p>
                <h2 className="text-lg font-semibold text-zinc-900">
                  Ocupación de Anclajes por Estación
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePlayPause}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 whitespace-nowrap"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5" /> Pausar
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" /> Iniciar Simulación
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleStep}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#DDE2DC] bg-[#F7F8F6] px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-[#EFF2EE]"
                >
                  <SkipForward className="h-3.5 w-3.5" /> +1h
                </button>
                <button
                  type="button"
                  onClick={handleResetTime}
                  aria-label="Reiniciar reloj de simulación"
                  className="inline-flex items-center justify-center rounded-lg border border-[#DDE2DC] bg-[#F7F8F6] p-2 text-zinc-700 hover:bg-[#EFF2EE]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Scrubber */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-zinc-500 font-mono tabular-nums">
                <span>06:00</span>
                <span>
                  Viajes esta hora: {currentFrame?.activeTrips ?? 0} · Acumulado:{' '}
                  {currentFrame?.cumulativeTrips ?? 0}
                </span>
                <span>21:00</span>
              </div>
              <input
                type="range"
                min={0}
                max={timeline.length - 1}
                value={hourIndex}
                onChange={(e) => {
                  setIsPlaying(false);
                  setHourIndex(Number(e.target.value));
                }}
                aria-label="Línea de tiempo horaria"
                className="w-full accent-emerald-900"
              />
            </div>

            {/* Station Occupancy Bars */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {activeStations.map((st) => {
                const bikes = currentFrame?.stationOccupancy[st.id] ?? st.initialBikes;
                const pct = Math.round((bikes / st.docks) * 100);
                const isLow = bikes <= 2;
                const isFull = bikes >= st.docks - 1;

                let stateLabel = 'Nominal';
                let barColor = 'bg-emerald-800';
                let textTone = 'text-emerald-900';

                if (isLow) {
                  stateLabel = 'Escasez';
                  barColor = 'bg-red-600';
                  textTone = 'text-red-700';
                } else if (isFull) {
                  stateLabel = 'Saturada';
                  barColor = 'bg-amber-600';
                  textTone = 'text-amber-800';
                }

                return (
                  <div
                    key={st.id}
                    className="rounded-lg border border-[#DDE2DC] bg-[#F7F8F6] p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-zinc-900 truncate">
                        {st.code} · {st.name}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-mono font-medium shrink-0 ${textTone}`}
                      >
                        {isLow || isFull ? (
                          <AlertTriangle className="h-3 w-3" />
                        ) : (
                          <CheckCircle2 className="h-3 w-3" />
                        )}
                        {stateLabel}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-zinc-200 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${barColor}`}
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono text-zinc-500 tabular-nums">
                      <span>{bikes} bicis disponibles</span>
                      <span>
                        {st.docks - bikes} anclajes libres ({st.docks} tot.)
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Hourly Flow & Unmet Demand Chart */}
          <div className="rounded-xl border border-[#DDE2DC] bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h2 className="text-sm font-semibold text-zinc-900">
                Curva Horaria de Viajes Atendidos vs. Bloqueos de Demanda
              </h2>
              <div className="flex items-center gap-4 text-xs text-zinc-500">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 bg-emerald-900 inline-block rounded-xs" />
                  Viajes atendidos
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 bg-amber-600 inline-block rounded-xs" />
                  Demanda insatisfecha
                </span>
              </div>
            </div>

            <svg
              viewBox="0 0 800 180"
              className="w-full h-auto block"
              role="img"
              aria-label="Gráfico de barras horario de viajes atendidos y demanda insatisfecha"
            >
              <line
                x1="35"
                y1="145"
                x2="780"
                y2="145"
                stroke="#DDE2DC"
                strokeWidth="1"
              />
              {timeline.map((pt, i) => {
                const barW = 24;
                const x = 48 + i * 46;
                const hTrips = Math.max(
                  4,
                  (pt.activeTrips / maxTripsInHour) * 115
                );
                const hUnmet = Math.min(
                  115,
                  (pt.unmetDemand / maxTripsInHour) * 115
                );
                const isCurrent = i === hourIndex;

                return (
                  <g
                    key={pt.hour}
                    onClick={() => {
                      setIsPlaying(false);
                      setHourIndex(i);
                    }}
                    className="cursor-pointer"
                  >
                    <rect
                      x={x}
                      y={145 - hTrips}
                      width={barW}
                      height={hTrips}
                      rx={3}
                      fill={isCurrent ? '#14532D' : '#3F624D'}
                      opacity={isCurrent ? 1 : 0.72}
                    />
                    {hUnmet > 0 && (
                      <rect
                        x={x + barW + 2}
                        y={145 - hUnmet}
                        width={6}
                        height={hUnmet}
                        rx={2}
                        fill="#D97706"
                      />
                    )}
                    <text
                      x={x + barW / 2}
                      y={162}
                      textAnchor="middle"
                      className={`text-[10px] font-mono ${
                        isCurrent
                          ? 'fill-emerald-900 font-semibold'
                          : 'fill-zinc-500'
                      }`}
                    >
                      {String(pt.hour).padStart(2, '0')}h
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Right Column: Engineering Control Deck (4 cols) */}
        <aside className="lg:col-span-4 rounded-xl border border-[#DDE2DC] bg-white p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-[#DDE2DC] pb-4">
            <div>
              <p className="text-xs font-mono text-emerald-900">
                PARÁMETROS DE MODELO
              </p>
              <h2 className="text-lg font-semibold text-zinc-900">
                Variables de Simulación
              </h2>
            </div>
            <button
              type="button"
              onClick={onResetParams}
              className="text-xs font-medium text-zinc-500 hover:text-zinc-900 underline"
            >
              Restablecer
            </button>
          </div>

          <div className="space-y-5">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label htmlFor="sim-fleet" className="font-medium text-zinc-700">
                  Tamaño de Flota Activa
                </label>
                <span className="font-mono font-semibold text-zinc-900 tabular-nums">
                  {params.fleetSize} bicis
                </span>
              </div>
              <input
                id="sim-fleet"
                type="range"
                min={32}
                max={120}
                step={4}
                value={params.fleetSize}
                onChange={(e) =>
                  onUpdateParams({ fleetSize: Number(e.target.value) })
                }
                className="w-full accent-emerald-900"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label
                  htmlFor="sim-eassist"
                  className="font-medium text-zinc-700"
                >
                  Flota con Asistencia Eléctrica
                </label>
                <span className="font-mono font-semibold text-zinc-900 tabular-nums">
                  {params.eAssistFleetPct}% E-Assist
                </span>
              </div>
              <input
                id="sim-eassist"
                type="range"
                min={0}
                max={100}
                step={5}
                value={params.eAssistFleetPct}
                onChange={(e) =>
                  onUpdateParams({ eAssistFleetPct: Number(e.target.value) })
                }
                className="w-full accent-emerald-900"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label
                  htmlFor="sim-rebalance"
                  className="font-medium text-zinc-700"
                >
                  Frecuencia de Rebalanceo Logístico
                </label>
                <span className="font-mono font-semibold text-zinc-900 tabular-nums">
                  Cada {params.rebalanceIntervalHours} h
                </span>
              </div>
              <input
                id="sim-rebalance"
                type="range"
                min={2}
                max={8}
                step={1}
                value={params.rebalanceIntervalHours}
                onChange={(e) =>
                  onUpdateParams({
                    rebalanceIntervalHours: Number(e.target.value),
                  })
                }
                className="w-full accent-emerald-900"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label htmlFor="sim-slope" className="font-medium text-zinc-700">
                  Factor de Fricción por Pendiente
                </label>
                <span className="font-mono font-semibold text-zinc-900 tabular-nums">
                  {params.slopePenaltyFactor.toFixed(2)}×
                </span>
              </div>
              <input
                id="sim-slope"
                type="range"
                min={1.0}
                max={1.8}
                step={0.05}
                value={params.slopePenaltyFactor}
                onChange={(e) =>
                  onUpdateParams({
                    slopePenaltyFactor: Number(e.target.value),
                  })
                }
                className="w-full accent-emerald-900"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label
                  htmlFor="sim-transit"
                  className="font-medium text-zinc-700"
                >
                  Bono Integración Transporte Público
                </label>
                <span className="font-mono font-semibold text-zinc-900 tabular-nums">
                  +{params.transitIntegrationBonusPct}% demanda
                </span>
              </div>
              <input
                id="sim-transit"
                type="range"
                min={0}
                max={40}
                step={2}
                value={params.transitIntegrationBonusPct}
                onChange={(e) =>
                  onUpdateParams({
                    transitIntegrationBonusPct: Number(e.target.value),
                  })
                }
                className="w-full accent-emerald-900"
              />
            </div>
          </div>

          {/* Survey & Analytics Box */}
          <div className="border-t border-[#DDE2DC] pt-5 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Análisis de Encuesta y Evaluación (Fase 4)
            </p>
            <dl className="space-y-2 text-xs">
              <div className="flex justify-between">
                <dt className="text-zinc-600">Nivel de servicio (sin bloqueo)</dt>
                <dd className="font-mono font-semibold text-zinc-900 tabular-nums">
                  {Math.round(
                    (summary.completedTrips /
                      Math.max(1, summary.completedTrips + summary.unmetDemand)) *
                      100
                  )}
                  %
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-600">Rotación media por bicicleta</dt>
                <dd className="font-mono font-semibold text-zinc-900 tabular-nums">
                  {(summary.completedTrips / Math.max(1, params.fleetSize)).toFixed(
                    1
                  )}{' '}
                  viajes/día
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-600">Trayectos cortos cubiertos</dt>
                <dd className="font-mono font-semibold text-zinc-900 tabular-nums">
                  2,8 km prom. (&lt; 5 km)
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
};
