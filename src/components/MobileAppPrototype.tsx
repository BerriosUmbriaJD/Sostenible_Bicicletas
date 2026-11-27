import React, { useEffect, useState } from 'react';
import {
  QrCode,
  Lock,
  Unlock,
  Navigation,
  BatteryCharging,
  Shield,
  CheckCircle2,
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

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-10 space-y-8">
      {/* Header */}
      <div className="border-b border-[#DDE2DC] pb-6">
        <p className="text-xs uppercase tracking-widest text-zinc-500">
          Ingeniería en Computación · Interfaz de Usuario e IoT
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-zinc-900">
          Prototipo Funcional de Aplicación Móvil y Arquitectura Software
        </h1>
        <p className="mt-1 text-sm text-zinc-600 max-w-2xl">
          Pruebe el flujo completo de usuario en la aplicación móvil propuesta:
          consulta de disponibilidad, desbloqueo mediante QR de anclaje
          electromagnético, telemetría en ruta y retorno en estación destino.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Interactive Smartphone Simulator (5 cols) */}
        <div className="lg:col-span-5 flex justify-center">
          <div className="w-full max-w-[360px] rounded-[2.25rem] border-[6px] border-zinc-900 bg-white shadow-sm overflow-hidden">
            {/* Phone Status Strip */}
            <div className="bg-emerald-950 px-5 pt-4 pb-5 text-white">
              <div className="flex items-center justify-between text-[11px] font-mono text-emerald-200/80 mb-2">
                <span>LA PUERTA SOSTENIBLE</span>
                <span>{origin?.elevationM ?? 1755} m s.n.m.</span>
              </div>
              <p className="font-display text-lg font-semibold">
                Movilidad Activa Trujillo
              </p>
              <p className="text-xs text-emerald-100/80 mt-0.5">
                Pase Diario / Tarifa Integrada Transporte Público
              </p>
            </div>

            <div className="p-5 space-y-4">
              {rideStatus === 'idle' && (
                <>
                  {/* Station Origin & Dest Selectors */}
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
                              {s.code} · {s.name} ({s.docks - s.initialBikes} libres)
                            </option>
                          ))}
                      </select>
                    </div>
                  </div>

                  {/* Bike Type Switch */}
                  <div>
                    <p className="text-[11px] font-medium text-zinc-500 mb-1.5">
                      Unidad Recomendada según Relieve
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        ['7 Velocidades', 'E-Assist 250W'] as const
                      ).map((type) => (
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
                      ))}
                    </div>
                  </div>

                  {/* Route Summary Box */}
                  <div className="rounded-lg border border-[#DDE2DC] bg-[#F7F8F6] p-3.5 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Distancia estimada</span>
                      <span className="font-mono font-semibold text-zinc-900 tabular-nums">
                        {estimatedDistanceKm} km
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Desnivel topográfico</span>
                      <span className="font-mono font-semibold text-zinc-900 tabular-nums">
                        {elevationDelta >= 0 ? `+${elevationDelta}` : elevationDelta} m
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
                        {bikeType === 'E-Assist 250W' ? 'Activa 84%' : 'Mecánica 7V'}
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
                      Unidad asegurada en {dest?.name}. Los contadores de red se han
                      actualizado automáticamente.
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

              {/* Recent Trip History inside Phone */}
              <div className="border-t border-[#DDE2DC] pt-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-2">
                  Historial Reciente en Cuenta
                </p>
                <div className="space-y-2">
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
        </div>

        {/* Right: Computer Engineering Architecture Spec (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-xl border border-[#DDE2DC] bg-white p-6 space-y-5">
            <h2 className="font-display text-2xl font-semibold text-zinc-900">
              Especificación Técnica de Software e IoT
            </h2>
            <p className="text-sm leading-relaxed text-zinc-600">
              El módulo desarrollado por Ingeniería en Computación integra la aplicación
              móvil ciudadana con los tótems solares y los anclajes electromagnéticos de
              cada estación mediante mensajería ligera de baja latencia.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-lg border border-[#DDE2DC] bg-[#F7F8F6] p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-zinc-900">
                  <Navigation className="h-4 w-4 text-emerald-900" />
                  <span>Geolocalización y Rutas &lt; 5 km</span>
                </div>
                <p className="text-xs text-zinc-600 leading-relaxed">
                  Cálculo en tiempo real de desnivel entre estaciones y sugerencia
                  automática de bicicleta E-Assist cuando el gradiente supera 4,5%.
                </p>
              </div>

              <div className="rounded-lg border border-[#DDE2DC] bg-[#F7F8F6] p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-zinc-900">
                  <Shield className="h-4 w-4 text-emerald-900" />
                  <span>Seguridad Criptográfica QR / BLE</span>
                </div>
                <p className="text-xs text-zinc-600 leading-relaxed">
                  Token efímero firmado (JWT + HMAC) validado por el microcontrolador
                  del anclaje electromagnético con respaldo Bluetooth Low Energy.
                </p>
              </div>

              <div className="rounded-lg border border-[#DDE2DC] bg-[#F7F8F6] p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-zinc-900">
                  <BatteryCharging className="h-4 w-4 text-emerald-900" />
                  <span>Telemetría Solar y Estado de Flota</span>
                </div>
                <p className="text-xs text-zinc-600 leading-relaxed">
                  Reporte cada 60 s del nivel de batería del tótem fotovoltaico, estado
                  de solenoide de cada puerto y alerta preventiva de mantenimiento.
                </p>
              </div>

              <div className="rounded-lg border border-[#DDE2DC] bg-[#F7F8F6] p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-zinc-900">
                  <QrCode className="h-4 w-4 text-emerald-900" />
                  <span>Integración con Transporte Público</span>
                </div>
                <p className="text-xs text-zinc-600 leading-relaxed">
                  Validación de transbordo desde líneas suburbanas hacia Valera en las
                  estaciones EST-05 y EST-08 con descuento tarifario automático.
                </p>
              </div>
            </div>

            {/* Clean JSON Telemetry Example */}
            <div className="space-y-2 pt-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Trama de Telemetría Estación → Servidor (MQTT-TLS)
              </p>
              <pre className="rounded-lg border border-[#DDE2DC] bg-zinc-900 p-4 text-xs font-mono text-zinc-100 overflow-x-auto">
{`{
  "station_id": "${origin?.code ?? 'EST-01'}",
  "elevation_m": ${origin?.elevationM ?? 1755},
  "solar_battery_pct": 94,
  "docks_total": ${origin?.docks ?? 14},
  "bikes_available": ${origin?.initialBikes ?? 10},
  "e_assist_ready": ${Math.round(((origin?.initialBikes ?? 10) * (origin?.eAssistRatio ?? 50)) / 100)},
  "electromagnetic_lock_status": "${rideStatus === 'active' ? 'UNLOCKED_TRIP' : 'LOCKED_NOMINAL'}"
}`}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
