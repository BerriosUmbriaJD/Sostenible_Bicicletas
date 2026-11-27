import React, { useEffect, useState } from 'react';
import {
  QrCode,
  Lock,
  Unlock,
  CheckCircle2,
  Layers,
  GitBranch,
  Database,
  Cpu,
  MapPin,
  Wallet,
} from 'lucide-react';
import { Station } from '../types/proposal';

interface MobileAppPrototypeProps {
  stations: Station[];
  onRecordAppTrip: (originId: string, destId: string) => void;
}

interface TripLogEntry {
  id: string;
  originCode: string;
  destCode: string;
  distanceKm: number;
  co2Kg: number;
  bikeType: '7 Velocidades' | 'E-Assist 250W';
  durationSec: number;
}

type EngineeringTab = 'architecture' | 'userflow' | 'database' | 'iot';
type PhoneTab = 'ride' | 'stations' | 'wallet';

interface DbTableSpec {
  id: string;
  name: string;
  description: string;
  columns: { col: string; type: string; key?: 'PK' | 'FK'; note: string }[];
}

const DB_TABLES: DbTableSpec[] = [
  {
    id: 'usuarios',
    name: 'usuarios',
    description: 'Ciudadanos, estudiantes y turistas registrados en la plataforma.',
    columns: [
      { col: 'id_usuario', type: 'UUID', key: 'PK', note: 'Identificador único' },
      { col: 'cedula_rif', type: 'VARCHAR(20)', note: 'Documento de identidad verificado' },
      { col: 'nombre_completo', type: 'VARCHAR(120)', note: 'Nombre del usuario' },
      { col: 'tarjeta_transporte_id', type: 'VARCHAR(40)', note: 'Vínculo con transporte público' },
      { col: 'saldo_bs_usd', type: 'DECIMAL(10,2)', note: 'Saldo disponible para tarifas' },
    ],
  },
  {
    id: 'estaciones',
    name: 'estaciones',
    description: 'Nodos físicos con pérgola solar y coordenadas topográficas.',
    columns: [
      { col: 'id_estacion', type: 'VARCHAR(12)', key: 'PK', note: 'Código (EST-01..EST-10)' },
      { col: 'nombre', type: 'VARCHAR(100)', note: 'Ubicación urbana' },
      { col: 'altitud_msnm', type: 'INT', note: 'Cota topográfica (m s.n.m.)' },
      { col: 'pendiente_pct', type: 'DECIMAL(4,2)', note: 'Pendiente de acceso (%)' },
      { col: 'capacidad_anclajes', type: 'INT', note: 'Total de puertos físicos' },
      { col: 'nodo_bus_integrado', type: 'BOOLEAN', note: 'Articulación multimodal' },
    ],
  },
  {
    id: 'bicicletas',
    name: 'bicicletas',
    description: 'Unidades mecánicas (7 vel.) y con asistencia eléctrica (250 W).',
    columns: [
      { col: 'id_bicicleta', type: 'UUID', key: 'PK', note: 'Serial de cuadro y QR' },
      { col: 'tipo_asistencia', type: 'ENUM', note: 'MECANICA_7V | E_ASSIST_250W' },
      { col: 'bateria_pct', type: 'SMALLINT', note: 'Carga actual (E-Assist)' },
      { col: 'id_estacion_actual', type: 'VARCHAR(12)', key: 'FK', note: 'NULL si está en viaje' },
      { col: 'estado_mantenimiento', type: 'ENUM', note: 'OPERATIVA | REVISION | TALLER' },
    ],
  },
  {
    id: 'anclajes',
    name: 'anclajes',
    description: 'Puertos electromagnéticos individuales controlados por ESP32/BLE.',
    columns: [
      { col: 'id_anclaje', type: 'UUID', key: 'PK', note: 'Puerto físico en estación' },
      { col: 'id_estacion', type: 'VARCHAR(12)', key: 'FK', note: 'Estación a la que pertenece' },
      { col: 'id_bicicleta', type: 'UUID', key: 'FK', note: 'Unidad anclada actualmente' },
      { col: 'solenoide_bloqueado', type: 'BOOLEAN', note: 'Estado del seguro electromagnético' },
    ],
  },
  {
    id: 'viajes',
    name: 'viajes',
    description: 'Registro transaccional de cada desplazamiento (< 5 km).',
    columns: [
      { col: 'id_viaje', type: 'UUID', key: 'PK', note: 'Identificador de trayecto' },
      { col: 'id_usuario', type: 'UUID', key: 'FK', note: 'Ciclista responsable' },
      { col: 'id_bicicleta', type: 'UUID', key: 'FK', note: 'Unidad asignada' },
      { col: 'estacion_origen', type: 'VARCHAR(12)', key: 'FK', note: 'Nodo de desbloqueo QR' },
      { col: 'estacion_destino', type: 'VARCHAR(12)', key: 'FK', note: 'Nodo de retorno' },
      { col: 'distancia_km', type: 'DECIMAL(5,2)', note: 'Distancia recorrida' },
      { col: 'co2_evitado_kg', type: 'DECIMAL(5,2)', note: 'Cálculo ambiental del viaje' },
      { col: 'inicio_ts', type: 'TIMESTAMP', note: 'Hora de desbloqueo' },
      { col: 'fin_ts', type: 'TIMESTAMP', note: 'Hora de anclaje final' },
    ],
  },
  {
    id: 'telemetria_iot',
    name: 'telemetria_iot',
    description: 'Series temporales recibidas vía MQTT-TLS desde los tótems solares.',
    columns: [
      { col: 'id_evento', type: 'BIGSERIAL', key: 'PK', note: 'Secuencia de telemetría' },
      { col: 'id_estacion', type: 'VARCHAR(12)', key: 'FK', note: 'Estación emisora' },
      { col: 'voltaje_solar_v', type: 'DECIMAL(4,2)', note: 'Generación fotovoltaica' },
      { col: 'bateria_totem_pct', type: 'SMALLINT', note: 'Respaldo energético (%)' },
      { col: 'registrado_en', type: 'TIMESTAMP', note: 'Marca de tiempo UTC' },
    ],
  },
];

export const MobileAppPrototype: React.FC<MobileAppPrototypeProps> = ({
  stations,
  onRecordAppTrip,
}) => {
  const shortStations = stations.filter((s) => s.phase === 'corto');
  const [originId, setOriginId] = useState<string>(
    shortStations[0]?.id ?? 'est-01'
  );
  const [destId, setDestId] = useState<string>(
    shortStations[4]?.id ?? 'est-05'
  );
  const [bikeType, setBikeType] = useState<'7 Velocidades' | 'E-Assist 250W'>(
    'E-Assist 250W'
  );
  const [rideStatus, setRideStatus] = useState<'idle' | 'active' | 'completed'>(
    'idle'
  );
  const [phoneTab, setPhoneTab] = useState<PhoneTab>('ride');
  const [engTab, setEngTab] = useState<EngineeringTab>('architecture');
  const [selectedDbTable, setSelectedDbTable] = useState<string>('viajes');
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [recentTrips, setRecentTrips] = useState<TripLogEntry[]>([
    {
      id: 't-init',
      originCode: 'EST-05',
      destCode: 'EST-01',
      distanceKm: 2.4,
      co2Kg: 0.46,
      bikeType: 'E-Assist 250W',
      durationSec: 540,
    },
  ]);

  const origin =
    shortStations.find((s) => s.id === originId) ?? shortStations[0];
  const dest = shortStations.find((s) => s.id === destId) ?? shortStations[1];

  const elevationDelta = (dest?.elevationM ?? 0) - (origin?.elevationM ?? 0);
  const estimatedDistanceKm = Math.max(
    0.8,
    Math.min(
      4.6,
      Number(
        (
          Math.hypot(
            (dest?.x ?? 0) - (origin?.x ?? 0),
            (dest?.y ?? 0) - (origin?.y ?? 0)
          ) / 145
        ).toFixed(1)
      )
    )
  );

  useEffect(() => {
    if (rideStatus !== 'active') return;
    const interval = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [rideStatus]);

  const handleUnlock = () => {
    if (!origin || origin.initialBikes <= 0) return;
    setElapsedSec(0);
    setPhoneTab('ride');
    setRideStatus('active');
  };

  const handleDockReturn = () => {
    if (!origin || !dest) return;
    onRecordAppTrip(origin.id, dest.id);
    const co2Kg = Number((estimatedDistanceKm * 0.192).toFixed(2));
    setRecentTrips((prev) => [
      {
        id: `trip-${Date.now()}`,
        originCode: origin.code,
        destCode: dest.code,
        distanceKm: estimatedDistanceKm,
        co2Kg,
        bikeType,
        durationSec: Math.max(180, elapsedSec * 25),
      },
      ...prev.slice(0, 3),
    ]);
    setRideStatus('completed');
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const activeDbSpec =
    DB_TABLES.find((t) => t.id === selectedDbTable) ?? DB_TABLES[0];

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-10 space-y-8">
      {/* Header */}
      <div className="border-b border-[#DDE2DC] pb-6">
        <p className="text-xs uppercase tracking-widest text-zinc-500">
          Estudiantes de Ingeniería en Computación · Desarrollo de Software e IoT
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-zinc-900">
          Arquitectura, Mockup de App Móvil, Flujo de Usuario y Base de Datos
        </h1>
        <p className="mt-1 text-sm text-zinc-600 max-w-3xl">
          Entorno técnico completo de Ingeniería en Computación para el sistema{' '}
          <strong>La Puerta Sostenible</strong>: pruebe el mockup interactivo del
          teléfono y explore la arquitectura de software, el diagrama de flujo de
          usuario y el modelo entidad-relación de la base de datos.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Interactive Smartphone Mockup (4 cols) */}
        <div className="lg:col-span-4 flex flex-col items-center space-y-3">
          <div className="w-full max-w-[350px] rounded-[2.25rem] border-[6px] border-zinc-900 bg-white shadow-sm overflow-hidden">
            {/* Phone Status Strip */}
            <div className="bg-emerald-950 px-5 pt-4 pb-4 text-white">
              <div className="flex items-center justify-between text-[11px] font-mono text-emerald-200/80 mb-1.5">
                <span>LA PUERTA SOSTENIBLE</span>
                <span>{origin?.elevationM ?? 1755} m s.n.m.</span>
              </div>
              <p className="font-display text-lg font-semibold">
                App Ciudadana v1.0
              </p>
              <p className="text-xs text-emerald-100/80 mt-0.5">
                Red de Bicicletas · Estado Trujillo
              </p>
            </div>

            {/* Inner App Navigation Tabs */}
            <div className="grid grid-cols-3 border-b border-[#DDE2DC] bg-[#F7F8F6] text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setPhoneTab('ride')}
                className={`py-2.5 flex items-center justify-center gap-1 transition-colors ${
                  phoneTab === 'ride'
                    ? 'bg-white text-emerald-900 border-b-2 border-emerald-900'
                    : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                <QrCode className="h-3.5 w-3.5" /> Viajar
              </button>
              <button
                type="button"
                onClick={() => setPhoneTab('stations')}
                className={`py-2.5 flex items-center justify-center gap-1 transition-colors ${
                  phoneTab === 'stations'
                    ? 'bg-white text-emerald-900 border-b-2 border-emerald-900'
                    : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                <MapPin className="h-3.5 w-3.5" /> Estaciones
              </button>
              <button
                type="button"
                onClick={() => setPhoneTab('wallet')}
                className={`py-2.5 flex items-center justify-center gap-1 transition-colors ${
                  phoneTab === 'wallet'
                    ? 'bg-white text-emerald-900 border-b-2 border-emerald-900'
                    : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                <Wallet className="h-3.5 w-3.5" /> Pase Bus
              </button>
            </div>

            <div className="p-5 space-y-4">
              {phoneTab === 'stations' && (
                <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                    Disponibilidad en Tiempo Real
                  </p>
                  {shortStations.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        setOriginId(st.id);
                        setPhoneTab('ride');
                      }}
                      className="w-full text-left rounded-lg border border-[#DDE2DC] bg-[#F7F8F6] p-3 hover:border-emerald-900 transition-colors"
                    >
                      <div className="flex justify-between items-center text-xs font-semibold text-zinc-900">
                        <span>
                          {st.code} · {st.name}
                        </span>
                      </div>
                      <div className="mt-1 flex justify-between text-[11px] font-mono text-zinc-600 tabular-nums">
                        <span>{st.initialBikes} bicis</span>
                        <span>{st.docks - st.initialBikes} anclajes</span>
                        <span>{st.elevationM} m</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {phoneTab === 'wallet' && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-emerald-900/20 bg-emerald-900/5 p-4 space-y-2">
                    <p className="text-[11px] font-mono uppercase text-emerald-900 font-semibold">
                      TARJETA MULTIMODAL VALERA — LA PUERTA
                    </p>
                    <p className="font-mono text-2xl font-semibold text-zinc-900 tabular-nums">
                      $6,50 USD
                    </p>
                    <p className="text-xs text-zinc-600">
                      Descuento automático de 50% al realizar transbordo desde
                      transporte público en EST-05 y EST-08.
                    </p>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between border-b border-[#DDE2DC] pb-2">
                      <span className="text-zinc-600">Plan Activo</span>
                      <span className="font-medium text-zinc-900">
                        Estudiante / Residente
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-[#DDE2DC] pb-2">
                      <span className="text-zinc-600">Viajes gratuitos (&lt; 30 min)</span>
                      <span className="font-mono font-medium text-emerald-900">
                        Ilimitados
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {phoneTab === 'ride' && (
                <>
                  {rideStatus === 'idle' && (
                    <>
                      <div className="space-y-3">
                        <div>
                          <label className="block text-[11px] font-medium text-zinc-500 mb-1">
                            Estación de Origen (Desbloqueo)
                          </label>
                          <select
                            value={originId}
                            onChange={(e) => setOriginId(e.target.value)}
                            className="w-full rounded-lg border border-[#DDE2DC] bg-[#F7F8F6] px-3 py-2 text-xs font-medium text-zinc-900 focus:border-emerald-900 focus:outline-none"
                          >
                            {shortStations.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.code} · {s.name} ({s.initialBikes} bicis)
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-medium text-zinc-500 mb-1">
                            Estación de Destino (&lt; 5 km)
                          </label>
                          <select
                            value={destId}
                            onChange={(e) => setDestId(e.target.value)}
                            className="w-full rounded-lg border border-[#DDE2DC] bg-[#F7F8F6] px-3 py-2 text-xs font-medium text-zinc-900 focus:border-emerald-900 focus:outline-none"
                          >
                            {shortStations
                              .filter((s) => s.id !== originId)
                              .map((s) => (
                                <option key={s.id} value={s.id}>
                                  {s.code} · {s.name} ({s.docks - s.initialBikes}{' '}
                                  libres)
                                </option>
                              ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <p className="text-[11px] font-medium text-zinc-500 mb-1.5">
                          Unidad Recomendada según Relieve
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          {(['7 Velocidades', 'E-Assist 250W'] as const).map(
                            (type) => (
                              <button
                                key={type}
                                type="button"
                                onClick={() => setBikeType(type)}
                                className={`rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors ${
                                  bikeType === type
                                    ? 'border-emerald-900 bg-emerald-900 text-white'
                                    : 'border-[#DDE2DC] bg-[#F7F8F6] text-zinc-700'
                                }`}
                              >
                                {type}
                              </button>
                            )
                          )}
                        </div>
                      </div>

                      <div className="rounded-lg border border-[#DDE2DC] bg-[#F7F8F6] p-3.5 space-y-1.5 text-xs">
                        <div className="flex justify-between">
                          <span className="text-zinc-500">Distancia estimada</span>
                          <span className="font-mono font-semibold text-zinc-900 tabular-nums">
                            {estimatedDistanceKm} km
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-500">Desnivel topográfico</span>
                          <span className="font-mono font-semibold text-zinc-900 tabular-nums">
                            {elevationDelta >= 0
                              ? `+${elevationDelta}`
                              : elevationDelta}{' '}
                            m
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-500">CO₂ evitado vs. auto</span>
                          <span className="font-mono font-semibold text-emerald-900 tabular-nums">
                            {(estimatedDistanceKm * 0.192).toFixed(2)} kg
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={!origin || origin.initialBikes <= 0}
                        onClick={handleUnlock}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-900 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                      >
                        <QrCode className="h-4 w-4" />
                        Desbloquear Unidad (QR)
                      </button>
                    </>
                  )}

                  {rideStatus === 'active' && (
                    <div className="space-y-4">
                      <div className="rounded-xl border border-emerald-900/20 bg-emerald-900/5 p-4 text-center space-y-1">
                        <div className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-900 font-semibold">
                          <Unlock className="h-3.5 w-3.5" />
                          ANCLAJE LIBERADO · VIAJE EN CURSO
                        </div>
                        <p className="font-mono text-3xl font-semibold text-zinc-900 tabular-nums pt-1">
                          {formatTimer(elapsedSec)}
                        </p>
                        <p className="text-xs text-zinc-600">
                          {origin?.code} → {dest?.code} · {bikeType}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-center">
                        <div className="rounded-lg border border-[#DDE2DC] p-3">
                          <p className="text-[11px] text-zinc-500">Distancia</p>
                          <p className="font-mono text-sm font-semibold text-zinc-900 tabular-nums">
                            {Math.min(
                              estimatedDistanceKm,
                              Number((elapsedSec * 0.08).toFixed(2))
                            )}{' '}
                            km
                          </p>
                        </div>
                        <div className="rounded-lg border border-[#DDE2DC] p-3">
                          <p className="text-[11px] text-zinc-500">Asistencia</p>
                          <p className="font-mono text-sm font-semibold text-zinc-900 tabular-nums">
                            {bikeType === 'E-Assist 250W'
                              ? 'Activa 84%'
                              : 'Mecánica 7V'}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleDockReturn}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-900 px-4 py-3 text-sm font-semibold text-white hover:bg-zinc-800"
                      >
                        <Lock className="h-4 w-4" />
                        Anclar en {dest?.code} y Finalizar
                      </button>
                    </div>
                  )}

                  {rideStatus === 'completed' && (
                    <div className="space-y-4 text-center py-2">
                      <CheckCircle2 className="h-10 w-10 text-emerald-900 mx-auto" />
                      <div>
                        <h3 className="text-base font-semibold text-zinc-900">
                          Anclaje Electromagnético Confirmado
                        </h3>
                        <p className="text-xs text-zinc-600 mt-1">
                          Unidad asegurada en {dest?.name}. Contadores de red
                          actualizados.
                        </p>
                      </div>
                      <div className="rounded-lg border border-[#DDE2DC] bg-[#F7F8F6] p-3 text-xs font-mono text-zinc-700">
                        CO₂ evitado: {(estimatedDistanceKm * 0.192).toFixed(2)} kg · +
                        {Math.round(estimatedDistanceKm * 42)} kcal
                      </div>
                      <button
                        type="button"
                        onClick={() => setRideStatus('idle')}
                        className="w-full rounded-xl border border-[#DDE2DC] bg-white px-4 py-2.5 text-xs font-semibold text-zinc-900 hover:bg-[#F7F8F6]"
                      >
                        Planificar Nuevo Trayecto
                      </button>
                    </div>
                  )}
                </>
              )}

              {/* Recent Trip History inside Phone */}
              <div className="border-t border-[#DDE2DC] pt-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-2">
                  Historial Reciente en Cuenta
                </p>
                <div className="space-y-1.5">
                  {recentTrips.map((tr) => (
                    <div
                      key={tr.id}
                      className="flex items-center justify-between text-xs border-b border-[#DDE2DC] pb-1.5 last:border-none"
                    >
                      <span className="font-mono text-zinc-800">
                        {tr.originCode} → {tr.destCode}
                      </span>
                      <span className="font-mono text-zinc-500 tabular-nums">
                        {tr.distanceKm} km · {tr.co2Kg} kg CO₂
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <p className="text-xs text-zinc-500 font-serif italic text-center">
            Fig. 2 — Mockup interactivo de la aplicación móvil ciudadana.
          </p>
        </div>

        {/* Right: Computer Engineering Deliverables Panel (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Deliverable Selector Tabs */}
          <div
            role="tablist"
            aria-label="Artefactos de Ingeniería en Computación"
            className="grid grid-cols-2 sm:grid-cols-4 gap-2 rounded-xl border border-[#DDE2DC] bg-white p-1.5"
          >
            {(
              [
                {
                  id: 'architecture',
                  label: 'Arquitectura App',
                  Icon: Layers,
                },
                {
                  id: 'userflow',
                  label: 'Flujo de Usuario',
                  Icon: GitBranch,
                },
                {
                  id: 'database',
                  label: 'Base de Datos (ER)',
                  Icon: Database,
                },
                {
                  id: 'iot',
                  label: 'Telemetría IoT',
                  Icon: Cpu,
                },
              ] as const
            ).map(({ id, label, Icon }) => (
              <button
                key={id}
                role="tab"
                aria-selected={engTab === id}
                type="button"
                onClick={() => setEngTab(id)}
                className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  engTab === id
                    ? 'bg-emerald-900 text-white'
                    : 'text-zinc-600 hover:bg-[#EFF2EE] hover:text-zinc-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {/* 1. Arquitectura de la App Móvil */}
          {engTab === 'architecture' && (
            <div className="rounded-xl border border-[#DDE2DC] bg-white p-6 space-y-6">
              <div>
                <p className="text-xs font-mono text-emerald-900">
                  CAPA CLIENTE · API GATEWAY · MICROSERVICIOS · IOT ESTACIONES
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-zinc-900">
                  Arquitectura de la Aplicación Móvil y Plataforma Central
                </h2>
                <p className="mt-1 text-sm text-zinc-600">
                  Diseño desacoplado en 4 capas con autenticación JWT, balanceo en
                  tiempo real vía WebSockets y comunicación segura MQTT-TLS hacia los
                  tótems solares de La Puerta.
                </p>
              </div>

              <div className="rounded-lg border border-[#DDE2DC] bg-[#F7F8F6] p-4 overflow-x-auto">
                <svg
                  viewBox="0 0 760 360"
                  className="w-full h-auto min-w-[600px] block"
                  role="img"
                  aria-label="Diagrama de arquitectura de 4 capas de la aplicación móvil La Puerta Sostenible"
                >
                  {/* Layer 1: Mobile Client */}
                  <rect
                    x="20"
                    y="15"
                    width="720"
                    height="64"
                    rx="8"
                    fill="#FFFFFF"
                    stroke="#14532D"
                    strokeWidth="1.5"
                  />
                  <text
                    x="36"
                    y="38"
                    className="fill-emerald-900 text-[11px] font-mono font-semibold"
                  >
                    CAPA 1 · CLIENTE MÓVIL (React Native / PWA Offline-First)
                  </text>
                  <text
                    x="36"
                    y="58"
                    className="fill-zinc-600 text-[11px] font-sans"
                  >
                    Mapa Topográfico · Escáner QR / BLE · Calculadora Desnivel (&lt;5km) · Billetera Transporte Público
                  </text>

                  {/* Arrow 1 -> 2 */}
                  <line
                    x1="380"
                    y1="79"
                    x2="380"
                    y2="104"
                    stroke="#14532D"
                    strokeWidth="1.5"
                  />
                  <text
                    x="392"
                    y="95"
                    className="fill-zinc-500 text-[10px] font-mono"
                  >
                    HTTPS REST + WebSocket (WSS) + JWT
                  </text>

                  {/* Layer 2: API Gateway */}
                  <rect
                    x="20"
                    y="105"
                    width="720"
                    height="56"
                    rx="8"
                    fill="#EFF2EE"
                    stroke="#94A396"
                    strokeWidth="1.2"
                  />
                  <text
                    x="36"
                    y="128"
                    className="fill-zinc-900 text-[11px] font-mono font-semibold"
                  >
                    CAPA 2 · API GATEWAY Y SEGURIDAD
                  </text>
                  <text
                    x="36"
                    y="146"
                    className="fill-zinc-600 text-[11px] font-sans"
                  >
                    Autenticación OAuth2/JWT · Rate Limiting · Enrutamiento TLS · Token Efímero HMAC para Desbloqueo
                  </text>

                  {/* Arrow 2 -> 3 */}
                  <line
                    x1="210"
                    y1="161"
                    x2="210"
                    y2="188"
                    stroke="#52525B"
                    strokeWidth="1.5"
                  />
                  <line
                    x1="550"
                    y1="161"
                    x2="550"
                    y2="188"
                    stroke="#52525B"
                    strokeWidth="1.5"
                  />

                  {/* Layer 3: Microservices */}
                  <rect
                    x="20"
                    y="188"
                    width="348"
                    height="72"
                    rx="8"
                    fill="#FFFFFF"
                    stroke="#DDE2DC"
                    strokeWidth="1.5"
                  />
                  <text
                    x="36"
                    y="212"
                    className="fill-zinc-900 text-[11px] font-mono font-semibold"
                  >
                    SERVICIO DE VIAJES Y TARIFAS
                  </text>
                  <text
                    x="36"
                    y="232"
                    className="fill-zinc-600 text-[10px] font-sans"
                  >
                    Gestión de préstamos · Cálculo CO₂ y kcal
                  </text>
                  <text
                    x="36"
                    y="247"
                    className="fill-zinc-600 text-[10px] font-sans"
                  >
                    Integración tarifaria con líneas Valera
                  </text>

                  <rect
                    x="392"
                    y="188"
                    width="348"
                    height="72"
                    rx="8"
                    fill="#FFFFFF"
                    stroke="#DDE2DC"
                    strokeWidth="1.5"
                  />
                  <text
                    x="408"
                    y="212"
                    className="fill-zinc-900 text-[11px] font-mono font-semibold"
                  >
                    SERVICIO IOT Y ANALÍTICA DE DATOS
                  </text>
                  <text
                    x="408"
                    y="232"
                    className="fill-zinc-600 text-[10px] font-sans"
                  >
                    Broker MQTT-TLS · Alertas de rebalanceo
                  </text>
                  <text
                    x="408"
                    y="247"
                    className="fill-zinc-600 text-[10px] font-sans"
                  >
                    Persistencia PostgreSQL + TimescaleDB
                  </text>

                  {/* Arrow 3 -> 4 */}
                  <line
                    x1="380"
                    y1="260"
                    x2="380"
                    y2="288"
                    stroke="#14532D"
                    strokeWidth="1.5"
                  />
                  <text
                    x="392"
                    y="278"
                    className="fill-zinc-500 text-[10px] font-mono"
                  >
                    MQTT-TLS (4G/LoRaWAN) + BLE Local Fallback
                  </text>

                  {/* Layer 4: Edge Hardware */}
                  <rect
                    x="20"
                    y="288"
                    width="720"
                    height="58"
                    rx="8"
                    fill="#18181B"
                  />
                  <text
                    x="36"
                    y="312"
                    className="fill-emerald-300 text-[11px] font-mono font-semibold"
                  >
                    CAPA 4 · HARDWARE EN ESTACIÓN (Tótem Solar + ESP32 + Anclajes Electromagnéticos)
                  </text>
                  <text
                    x="36"
                    y="331"
                    className="fill-zinc-300 text-[11px] font-sans"
                  >
                    Control de solenoides · Lectura RFID/NFC de bicicletas · Sensores de batería solar 72 h
                  </text>
                </svg>
              </div>
            </div>
          )}

          {/* 2. Diagrama de Flujo de Usuario */}
          {engTab === 'userflow' && (
            <div className="rounded-xl border border-[#DDE2DC] bg-white p-6 space-y-5">
              <div>
                <p className="text-xs font-mono text-emerald-900">
                  EXPERIENCIA DE USUARIO (UX) · CASOS DE USO PRINCIPALES
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-zinc-900">
                  Diagrama de Flujo de Usuario (Ciclo Completo de Viaje)
                </h2>
                <p className="mt-1 text-sm text-zinc-600">
                  Secuencia operativa desde la apertura de la aplicación hasta el
                  anclaje seguro en destino, incluyendo decisión automática por
                  pendiente topográfica.
                </p>
              </div>

              <div className="rounded-lg border border-[#DDE2DC] bg-[#F7F8F6] p-4 overflow-x-auto">
                <svg
                  viewBox="0 0 760 400"
                  className="w-full h-auto min-w-[600px] block"
                  role="img"
                  aria-label="Diagrama de flujo de usuario del sistema La Puerta Sostenible"
                >
                  {/* Step 1 */}
                  <rect
                    x="25"
                    y="25"
                    width="160"
                    height="56"
                    rx="28"
                    fill="#14532D"
                  />
                  <text
                    x="105"
                    y="50"
                    textAnchor="middle"
                    className="fill-white text-[11px] font-semibold"
                  >
                    1. Inicio / Login
                  </text>
                  <text
                    x="105"
                    y="66"
                    textAnchor="middle"
                    className="fill-emerald-100 text-[10px] font-mono"
                  >
                    Cédula + Pase Bus
                  </text>

                  <line
                    x1="185"
                    y1="53"
                    x2="235"
                    y2="53"
                    stroke="#3F3F46"
                    strokeWidth="1.5"
                  />

                  {/* Step 2 */}
                  <rect
                    x="235"
                    y="25"
                    width="210"
                    height="56"
                    rx="8"
                    fill="#FFFFFF"
                    stroke="#14532D"
                    strokeWidth="1.5"
                  />
                  <text
                    x="340"
                    y="49"
                    textAnchor="middle"
                    className="fill-zinc-900 text-[11px] font-semibold"
                  >
                    2. Consultar Mapa y Relieve
                  </text>
                  <text
                    x="340"
                    y="65"
                    textAnchor="middle"
                    className="fill-zinc-500 text-[10px]"
                  >
                    Estación origen/destino (&lt; 5 km)
                  </text>

                  <line
                    x1="445"
                    y1="53"
                    x2="495"
                    y2="53"
                    stroke="#3F3F46"
                    strokeWidth="1.5"
                  />

                  {/* Decision 1: Slope */}
                  <polygon
                    points="610,15 725,53 610,91 495,53"
                    fill="#FEF3C7"
                    stroke="#D97706"
                    strokeWidth="1.5"
                  />
                  <text
                    x="610"
                    y="49"
                    textAnchor="middle"
                    className="fill-amber-950 text-[10px] font-semibold"
                  >
                    ¿Pendiente ruta
                  </text>
                  <text
                    x="610"
                    y="63"
                    textAnchor="middle"
                    className="fill-amber-950 text-[10px] font-semibold"
                  >
                    ≥ 4,5%?
                  </text>

                  {/* Yes Branch (E-Assist) */}
                  <line
                    x1="610"
                    y1="91"
                    x2="610"
                    y2="132"
                    stroke="#3F3F46"
                    strokeWidth="1.5"
                  />
                  <text
                    x="620"
                    y="115"
                    className="fill-emerald-900 text-[10px] font-mono font-semibold"
                  >
                    SÍ (Subida)
                  </text>
                  <rect
                    x="510"
                    y="132"
                    width="200"
                    height="52"
                    rx="8"
                    fill="#FFFFFF"
                    stroke="#DDE2DC"
                    strokeWidth="1.5"
                  />
                  <text
                    x="610"
                    y="155"
                    textAnchor="middle"
                    className="fill-zinc-900 text-[11px] font-semibold"
                  >
                    Sugerir E-Assist 250W
                  </text>
                  <text
                    x="610"
                    y="170"
                    textAnchor="middle"
                    className="fill-zinc-500 text-[10px]"
                  >
                    Verifica batería ≥ 35%
                  </text>

                  {/* No Branch (7 Speed) */}
                  <line
                    x1="495"
                    y1="53"
                    x2="495"
                    y2="158"
                    stroke="#3F3F46"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                  />
                  <rect
                    x="255"
                    y="132"
                    width="210"
                    height="52"
                    rx="8"
                    fill="#FFFFFF"
                    stroke="#DDE2DC"
                    strokeWidth="1.5"
                  />
                  <text
                    x="360"
                    y="155"
                    textAnchor="middle"
                    className="fill-zinc-900 text-[11px] font-semibold"
                  >
                    NO → Asignar 7 Velocidades
                  </text>
                  <text
                    x="360"
                    y="170"
                    textAnchor="middle"
                    className="fill-zinc-500 text-[10px]"
                  >
                    Trayecto plano o descenso
                  </text>

                  {/* Merge into Step 3: QR Scan */}
                  <line
                    x1="360"
                    y1="184"
                    x2="360"
                    y2="225"
                    stroke="#3F3F46"
                    strokeWidth="1.5"
                  />
                  <line
                    x1="610"
                    y1="184"
                    x2="610"
                    y2="225"
                    stroke="#3F3F46"
                    strokeWidth="1.5"
                  />
                  <line
                    x1="360"
                    y1="225"
                    x2="610"
                    y2="225"
                    stroke="#3F3F46"
                    strokeWidth="1.5"
                  />
                  <line
                    x1="485"
                    y1="225"
                    x2="485"
                    y2="250"
                    stroke="#3F3F46"
                    strokeWidth="1.5"
                  />

                  <rect
                    x="355"
                    y="250"
                    width="260"
                    height="54"
                    rx="8"
                    fill="#EFF2EE"
                    stroke="#14532D"
                    strokeWidth="1.5"
                  />
                  <text
                    x="485"
                    y="273"
                    textAnchor="middle"
                    className="fill-emerald-950 text-[11px] font-semibold"
                  >
                    3. Escaneo QR y Desbloqueo BLE/MQTT
                  </text>
                  <text
                    x="485"
                    y="289"
                    textAnchor="middle"
                    className="fill-zinc-600 text-[10px]"
                  >
                    Validación token JWT → Libera solenoide
                  </text>

                  {/* Step 4: Active Ride */}
                  <line
                    x1="355"
                    y1="277"
                    x2="260"
                    y2="277"
                    stroke="#3F3F46"
                    strokeWidth="1.5"
                  />
                  <rect
                    x="30"
                    y="250"
                    width="230"
                    height="54"
                    rx="8"
                    fill="#FFFFFF"
                    stroke="#DDE2DC"
                    strokeWidth="1.5"
                  />
                  <text
                    x="145"
                    y="273"
                    textAnchor="middle"
                    className="fill-zinc-900 text-[11px] font-semibold"
                  >
                    4. Viaje Activo y Telemetría
                  </text>
                  <text
                    x="145"
                    y="289"
                    textAnchor="middle"
                    className="fill-zinc-500 text-[10px]"
                  >
                    Cronómetro · km · CO₂ evitado
                  </text>

                  {/* Step 5: Dock & Close */}
                  <line
                    x1="145"
                    y1="304"
                    x2="145"
                    y2="345"
                    stroke="#3F3F46"
                    strokeWidth="1.5"
                  />
                  <line
                    x1="145"
                    y1="345"
                    x2="290"
                    y2="345"
                    stroke="#3F3F46"
                    strokeWidth="1.5"
                  />

                  <rect
                    x="290"
                    y="322"
                    width="420"
                    height="54"
                    rx="27"
                    fill="#18181B"
                  />
                  <text
                    x="500"
                    y="346"
                    textAnchor="middle"
                    className="fill-white text-[11px] font-semibold"
                  >
                    5. Anclaje en Estación Destino y Cierre Tarifario
                  </text>
                  <text
                    x="500"
                    y="362"
                    textAnchor="middle"
                    className="fill-emerald-300 text-[10px] font-mono"
                  >
                    Confirmación solenoide → Descuento Bus → Encuesta 1 clic
                  </text>
                </svg>
              </div>
            </div>
          )}

          {/* 3. Modelo de Base de Datos (ER + Diccionario) */}
          {engTab === 'database' && (
            <div className="rounded-xl border border-[#DDE2DC] bg-white p-6 space-y-5">
              <div>
                <p className="text-xs font-mono text-emerald-900">
                  MODELO ENTIDAD–RELACIÓN · POSTGRESQL + TIMESCALEDB
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-zinc-900">
                  Modelo de Base de Datos Relacional
                </h2>
                <p className="mt-1 text-sm text-zinc-600">
                  Haga clic en cualquier entidad del diagrama para inspeccionar sus
                  columnas, claves primarias/foráneas y tipos de datos SQL.
                </p>
              </div>

              {/* Interactive ER SVG */}
              <div className="rounded-lg border border-[#DDE2DC] bg-[#F7F8F6] p-4 overflow-x-auto">
                <svg
                  viewBox="0 0 760 270"
                  className="w-full h-auto min-w-[600px] block"
                  role="img"
                  aria-label="Diagrama Entidad Relación de la base de datos"
                >
                  {/* Relationship Lines */}
                  <line
                    x1="185"
                    y1="65"
                    x2="285"
                    y2="65"
                    stroke="#71717A"
                    strokeWidth="1.5"
                  />
                  <text
                    x="235"
                    y="57"
                    textAnchor="middle"
                    className="fill-zinc-600 text-[10px] font-mono"
                  >
                    1 : N
                  </text>

                  <line
                    x1="465"
                    y1="65"
                    x2="565"
                    y2="65"
                    stroke="#71717A"
                    strokeWidth="1.5"
                  />
                  <text
                    x="515"
                    y="57"
                    textAnchor="middle"
                    className="fill-zinc-600 text-[10px] font-mono"
                  >
                    N : 1
                  </text>

                  <line
                    x1="375"
                    y1="100"
                    x2="375"
                    y2="165"
                    stroke="#71717A"
                    strokeWidth="1.5"
                  />
                  <text
                    x="396"
                    y="138"
                    className="fill-zinc-600 text-[10px] font-mono"
                  >
                    N : 1
                  </text>

                  <line
                    x1="465"
                    y1="200"
                    x2="565"
                    y2="200"
                    stroke="#71717A"
                    strokeWidth="1.5"
                  />
                  <text
                    x="515"
                    y="192"
                    textAnchor="middle"
                    className="fill-zinc-600 text-[10px] font-mono"
                  >
                    1 : N
                  </text>

                  <line
                    x1="185"
                    y1="200"
                    x2="285"
                    y2="200"
                    stroke="#71717A"
                    strokeWidth="1.5"
                  />
                  <text
                    x="235"
                    y="192"
                    textAnchor="middle"
                    className="fill-zinc-600 text-[10px] font-mono"
                  >
                    1 : N
                  </text>

                  {/* Table Nodes */}
                  {[
                    { id: 'usuarios', x: 25, y: 30, title: 'usuarios', sub: 'PK id_usuario' },
                    { id: 'viajes', x: 285, y: 30, title: 'viajes', sub: 'PK id_viaje · FK usuario/bici' },
                    { id: 'bicicletas', x: 565, y: 30, title: 'bicicletas', sub: 'PK id_bicicleta · E-Assist' },
                    { id: 'anclajes', x: 25, y: 165, title: 'anclajes', sub: 'PK id_anclaje · Solenoide' },
                    { id: 'estaciones', x: 285, y: 165, title: 'estaciones', sub: 'PK id_estacion · Cota m' },
                    { id: 'telemetria_iot', x: 565, y: 165, title: 'telemetria_iot', sub: 'PK id_evento · MQTT-TLS' },
                  ].map((node) => {
                    const isActive = selectedDbTable === node.id;
                    return (
                      <g
                        key={node.id}
                        onClick={() => setSelectedDbTable(node.id)}
                        className="cursor-pointer"
                      >
                        <rect
                          x={node.x}
                          y={node.y}
                          width="170"
                          height="70"
                          rx="8"
                          fill={isActive ? '#14532D' : '#FFFFFF'}
                          stroke={isActive ? '#14532D' : '#CBD5E1'}
                          strokeWidth="1.5"
                        />
                        <text
                          x={node.x + 85}
                          y={node.y + 30}
                          textAnchor="middle"
                          className={`text-xs font-mono font-semibold ${
                            isActive ? 'fill-white' : 'fill-zinc-900'
                          }`}
                        >
                          {node.title}
                        </text>
                        <text
                          x={node.x + 85}
                          y={node.y + 49}
                          textAnchor="middle"
                          className={`text-[10px] font-mono ${
                            isActive ? 'fill-emerald-200' : 'fill-zinc-500'
                          }`}
                        >
                          {node.sub}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Selected Table Column Inspector */}
              <div className="border border-[#DDE2DC] rounded-lg overflow-hidden">
                <div className="bg-[#F7F8F6] px-4 py-3 border-b border-[#DDE2DC] flex items-center justify-between">
                  <div>
                    <span className="font-mono text-xs font-semibold text-emerald-900">
                      TABLA: {activeDbSpec.name}
                    </span>
                    <p className="text-xs text-zinc-600 mt-0.5">
                      {activeDbSpec.description}
                    </p>
                  </div>
                </div>
                <table className="w-full text-left text-xs">
                  <thead className="bg-white border-b border-[#DDE2DC] text-zinc-500">
                    <tr>
                      <th className="py-2 px-4 font-semibold">Columna</th>
                      <th className="py-2 px-4 font-semibold">Tipo SQL</th>
                      <th className="py-2 px-4 font-semibold">Clave</th>
                      <th className="py-2 px-4 font-semibold">Descripción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DDE2DC]">
                    {activeDbSpec.columns.map((c) => (
                      <tr key={c.col} className="text-zinc-800">
                        <td className="py-2 px-4 font-mono font-medium">
                          {c.col}
                        </td>
                        <td className="py-2 px-4 font-mono text-zinc-600">
                          {c.type}
                        </td>
                        <td className="py-2 px-4 font-mono font-semibold text-emerald-900">
                          {c.key ?? '—'}
                        </td>
                        <td className="py-2 px-4 text-zinc-600">{c.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 4. Telemetría IoT y Endpoints */}
          {engTab === 'iot' && (
            <div className="rounded-xl border border-[#DDE2DC] bg-white p-6 space-y-5">
              <div>
                <p className="text-xs font-mono text-emerald-900">
                  PROTOCOLO MQTT-TLS · API REST · TELEMETRÍA EN VIVO
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-zinc-900">
                  Integración Hardware–Software y Trama de Estación
                </h2>
                <p className="mt-1 text-sm text-zinc-600">
                  Paquete JSON emitido en tiempo real por el tótem solar de{' '}
                  <strong>{origin?.name}</strong>. Al operar el mockup de la
                  izquierda, la trama refleja el estado del anclaje.
                </p>
              </div>

              <pre className="rounded-lg border border-[#DDE2DC] bg-zinc-900 p-4 text-xs font-mono text-zinc-100 overflow-x-auto">
{`{
  "topic": "trujillo/lapuerta/estaciones/${origin?.code ?? 'EST-01'}/telemetria",
  "station_id": "${origin?.code ?? 'EST-01'}",
  "elevation_m": ${origin?.elevationM ?? 1755},
  "solar_battery_pct": 94,
  "docks_total": ${origin?.docks ?? 14},
  "bikes_available": ${origin?.initialBikes ?? 10},
  "e_assist_ready": ${Math.round(((origin?.initialBikes ?? 10) * (origin?.eAssistRatio ?? 50)) / 100)},
  "electromagnetic_lock_status": "${rideStatus === 'active' ? 'UNLOCKED_TRIP' : 'LOCKED_NOMINAL'}"
}`}
              </pre>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg border border-[#DDE2DC] bg-[#F7F8F6] p-3.5">
                  <p className="font-mono font-semibold text-emerald-900">
                    POST /api/v1/viajes/desbloquear
                  </p>
                  <p className="mt-1 text-zinc-600">
                    Valida saldo, firma token HMAC y envía pulso de liberación al
                    solenoide del anclaje seleccionado.
                  </p>
                </div>
                <div className="rounded-lg border border-[#DDE2DC] bg-[#F7F8F6] p-3.5">
                  <p className="font-mono font-semibold text-emerald-900">
                    POST /api/v1/viajes/cerrar
                  </p>
                  <p className="mt-1 text-zinc-600">
                    Confirma lectura RFID en puerto destino, calcula km, CO₂
                    evitado y aplica tarifa multimodal.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
