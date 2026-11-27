import React, { useState } from 'react';
import {
  ArrowRight,
  Compass,
  Cpu,
  BarChart3,
  Layers,
  ShieldCheck,
  Wrench,
  Bus,
} from 'lucide-react';
import {
  BIKE_IMAGE_PATH,
  ENGINEERING_ACTIVITIES,
  HERO_IMAGE_PATH,
  PROJECT_PHASES,
  STATION_IMAGE_PATH,
} from '../data/proposalData';
import { AppView, Station } from '../types/proposal';

interface OverviewSectionProps {
  stations: Station[];
  totalCapex: number;
  dailyTripsEstimate: number;
  co2AvoidedDailyKg: number;
  onNavigate: (view: AppView) => void;
}

export const OverviewSection: React.FC<OverviewSectionProps> = ({
  stations,
  totalCapex,
  dailyTripsEstimate,
  co2AvoidedDailyKg,
  onNavigate,
}) => {
  const [selectedPhaseId, setSelectedPhaseId] = useState<number>(1);
  const [heroImgError, setHeroImgError] = useState(false);
  const [stationImgError, setStationImgError] = useState(false);
  const [bikeImgError, setBikeImgError] = useState(false);

  const shortTermStations = stations.filter((s) => s.phase === 'corto');
  const totalDocks = shortTermStations.reduce((sum, s) => sum + s.docks, 0);
  const activePhase =
    PROJECT_PHASES.find((p) => p.id === selectedPhaseId) ?? PROJECT_PHASES[0];

  return (
    <div className="space-y-16 pb-20">
      {/* 1. Institutional Hero Split */}
      <section className="border-b border-[#DDE2DC] bg-white">
        <div className="mx-auto max-w-[1280px] px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <p className="text-xs font-medium uppercase tracking-widest text-emerald-900">
                  Propuesta Técnica Formal · La Puerta, Estado Trujillo · Autor: Jesus Berrios
                </p>
                <h1
                  className="font-display text-4xl lg:text-5xl font-semibold tracking-tight text-zinc-900 leading-[1.12]"
                  style={{ textWrap: 'balance' }}
                >
                  Sistema de Bicicletas Compartidas La Puerta Sostenible
                </h1>
                <p className="text-base leading-relaxed text-zinc-600 max-w-xl">
                  Proyecto de ingeniería aplicada orientado a descongestionar el casco
                  histórico, reducir emisiones de CO<sub>2</sub> en trayectos cortos
                  menores a 5 km y articular una red de movilidad humana adaptada al
                  relieve andino trujillano.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('network')}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-900 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
                >
                  Explorar Red y Topografía
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('proposal')}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#DDE2DC] bg-[#F7F8F6] px-5 py-3 text-sm font-medium text-zinc-800 transition-colors hover:bg-[#EFF2EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-900 whitespace-nowrap shrink-0"
                >
                  Redactar Documento Formal
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col">
              <div className="relative flex-1 overflow-hidden rounded-xl border border-[#DDE2DC] bg-[#EFF2EE] min-h-[260px]">
                {!heroImgError ? (
                  <img
                    src={HERO_IMAGE_PATH}
                    alt="Estación de bicicletas compartidas integrada en la plaza empedrada de La Puerta, Estado Trujillo"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full min-h-[280px] flex-col items-center justify-center p-8 text-center text-zinc-500">
                    <Compass className="h-10 w-10 mb-3 text-emerald-900" />
                    <p className="text-sm font-medium text-zinc-800">
                      Estación Piloto Plaza Bolívar — La Puerta (1.755 m s.n.m.)
                    </p>
                  </div>
                )}
              </div>
              <p className="mt-2.5 text-xs italic text-zinc-500 font-serif">
                Fig. 1 — Visualización de implantación urbana en el casco histórico de
                La Puerta con integración patrimonial y vistas hacia la cordillera andina.
              </p>
            </div>
          </div>

          {/* 4-Column Full-Width KPI Strip below Hero Split */}
          <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-6 border-t border-[#DDE2DC] pt-8">
            <div>
              <p className="text-xs uppercase tracking-wider text-zinc-500">
                Red Inicial (Corto Plazo)
              </p>
              <p className="mt-1 font-mono text-2xl font-semibold text-zinc-900 tabular-nums">
                {shortTermStations.length} estaciones · {totalDocks} anclajes
              </p>
            </div>
            <div className="lg:border-l lg:border-[#DDE2DC] lg:pl-6">
              <p className="text-xs uppercase tracking-wider text-zinc-500">
                Desplazamiento Objetivo
              </p>
              <p className="mt-1 font-mono text-2xl font-semibold text-zinc-900 tabular-nums">
                &lt; 5,0 km por viaje
              </p>
            </div>
            <div className="lg:border-l lg:border-[#DDE2DC] lg:pl-6">
              <p className="text-xs uppercase tracking-wider text-zinc-500">
                Demanda y Abatimiento Diario
              </p>
              <p className="mt-1 font-mono text-2xl font-semibold text-zinc-900 tabular-nums">
                {dailyTripsEstimate} viajes · {co2AvoidedDailyKg} kg CO₂
              </p>
            </div>
            <div className="lg:border-l lg:border-[#DDE2DC] lg:pl-6">
              <p className="text-xs uppercase tracking-wider text-zinc-500">
                Inversión Estimada (CAPEX)
              </p>
              <p className="mt-1 font-mono text-2xl font-semibold text-zinc-900 tabular-nums">
                ${totalCapex.toLocaleString('es-VE')} USD
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Justificación y Objetivos */}
      <section className="mx-auto max-w-[1280px] px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Justificación (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="border-b border-[#DDE2DC] pb-4">
              <p className="text-xs uppercase tracking-widest text-zinc-500">
                01. Fundamento Técnico y Territorial
              </p>
              <h2 className="mt-1 font-display text-3xl font-semibold text-zinc-900">
                Justificación del Sistema en Valera y La Puerta
              </h2>
            </div>

            <p className="text-base leading-relaxed text-zinc-700">
              Al igual que múltiples ciudades latinoamericanas de topografía compleja, el
              eje Valera–La Puerta enfrenta saturación vehicular en sus vías centrales,
              emisiones crecientes de gases de efecto invernadero y escasez de
              alternativas de movilidad activa. La implantación de bicicletas compartidas
              responde a cuatro pilares cuantificables:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
              <div className="rounded-xl border border-[#DDE2DC] bg-white p-6">
                <p className="text-xs font-mono uppercase tracking-wider text-emerald-900">
                  Pilar 01 · Flujo Urbano
                </p>
                <h3 className="mt-1.5 text-lg font-semibold text-zinc-900">
                  Reducción de Congestión
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                  Alternativa de alta eficiencia puerta a puerta para trayectos menores
                  a 5 km en el casco central, reduciendo la ocupación de calzada por
                  vehículos particulares.
                </p>
              </div>

              <div className="rounded-xl border border-[#DDE2DC] bg-white p-6">
                <p className="text-xs font-mono uppercase tracking-wider text-emerald-900">
                  Pilar 02 · Atmósfera
                </p>
                <h3 className="mt-1.5 text-lg font-semibold text-zinc-900">
                  Calidad del Aire (CO₂)
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                  Sustitución directa de viajes en automóvil y motocicleta, evitando en
                  promedio 0,192 kg de CO₂ por kilómetro recorrido en pendiente urbana.
                </p>
              </div>

              <div className="rounded-xl border border-[#DDE2DC] bg-white p-6">
                <p className="text-xs font-mono uppercase tracking-wider text-emerald-900">
                  Pilar 03 · Salud Pública
                </p>
                <h3 className="mt-1.5 text-lg font-semibold text-zinc-900">
                  Actividad Física Diaria
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                  Integra ejercicio cardiovascular moderado en los desplazamientos
                  cotidianos laborales, académicos y turísticos de residentes y visitantes.
                </p>
              </div>

              <div className="rounded-xl border border-[#DDE2DC] bg-white p-6">
                <p className="text-xs font-mono uppercase tracking-wider text-emerald-900">
                  Pilar 04 · Escala Humana
                </p>
                <h3 className="mt-1.5 text-lg font-semibold text-zinc-900">
                  Urbanismo Humano
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                  Recupera el espacio público del centro histórico para el peatón,
                  disminuye el ruido ambiental y dinamiza el comercio de proximidad.
                </p>
              </div>
            </div>
          </div>

          {/* Objetivos Escalonados (5 cols) */}
          <div className="lg:col-span-5 rounded-xl border border-[#DDE2DC] bg-white p-7 flex flex-col justify-between space-y-6">
            <div>
              <p className="text-xs uppercase tracking-widest text-zinc-500">
                02. Horizonte Estratégico
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-zinc-900">
                Objetivos del Proyecto
              </h2>

              <div className="mt-6 divide-y divide-[#DDE2DC]">
                <div className="pb-5">
                  <div className="flex items-center justify-between text-xs font-mono text-emerald-900">
                    <span>CORTO PLAZO</span>
                    <span>Meses 1–6</span>
                  </div>
                  <h3 className="mt-1 text-base font-semibold text-zinc-900">
                    8 Estaciones en el Centro Histórico
                  </h3>
                  <p className="mt-1 text-sm text-zinc-600 leading-relaxed">
                    Instalar y operar al menos 8 estaciones estratégicas con anclajes
                    electromagnéticos en puntos de alta afluencia de La Puerta.
                  </p>
                </div>

                <div className="py-5">
                  <div className="flex items-center justify-between text-xs font-mono text-emerald-900">
                    <span>MEDIANO PLAZO</span>
                    <span>Meses 7–18</span>
                  </div>
                  <h3 className="mt-1 text-base font-semibold text-zinc-900">
                    Expansión e Integración Multimodal
                  </h3>
                  <p className="mt-1 text-sm text-zinc-600 leading-relaxed">
                    Ampliar la red hacia sectores periféricos (Mendoza Fría y acceso a
                    Valera) articulando tarifas y horarios con el transporte público.
                  </p>
                </div>

                <div className="pt-5">
                  <div className="flex items-center justify-between text-xs font-mono text-emerald-900">
                    <span>LARGO PLAZO</span>
                    <span>Año 2 en adelante</span>
                  </div>
                  <h3 className="mt-1 text-base font-semibold text-zinc-900">
                    Cultura de Movilidad Sostenible
                  </h3>
                  <p className="mt-1 text-sm text-zinc-600 leading-relaxed">
                    Consolidar el hábito del transporte activo y no motorizado entre los
                    habitantes de La Puerta, Estado Trujillo.
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('simulator')}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-900/20 bg-[#EFF2EE] px-4 py-2.5 text-sm font-semibold text-emerald-900 hover:bg-emerald-900 hover:text-white transition-colors"
            >
              Validar Objetivos en Simulador
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 3. Fases del Proyecto (Interactive Phase Explorer) */}
      <section className="mx-auto max-w-[1280px] px-6">
        <div className="border-b border-[#DDE2DC] pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-zinc-500">
              03. Cronograma de Implantación
            </p>
            <h2 className="mt-1 font-display text-3xl font-semibold text-zinc-900">
              Fases de Ejecución del Proyecto
            </h2>
          </div>
          <p className="text-xs font-mono text-zinc-500 tabular-nums">
            Horizonte piloto total: 32 semanas
          </p>
        </div>

        {/* Phase Segmented Selector */}
        <div
          role="tablist"
          aria-label="Fases del proyecto"
          className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3"
        >
          {PROJECT_PHASES.map((phase) => {
            const isSelected = phase.id === selectedPhaseId;
            return (
              <button
                key={phase.id}
                role="tab"
                aria-selected={isSelected}
                type="button"
                onClick={() => setSelectedPhaseId(phase.id)}
                className={`text-left rounded-xl border p-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-900 ${
                  isSelected
                    ? 'border-emerald-900 bg-emerald-900 text-white'
                    : 'border-[#DDE2DC] bg-white text-zinc-900 hover:bg-[#EFF2EE]'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-mono opacity-80">
                  <span>{phase.code}</span>
                  <span>{phase.durationWeeks} sem</span>
                </div>
                <p className="mt-1.5 text-sm font-semibold leading-snug">
                  {phase.title}
                </p>
              </button>
            );
          })}
        </div>

        {/* Active Phase Detail Sheet */}
        <div className="mt-4 rounded-xl border border-[#DDE2DC] bg-white p-7 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-zinc-500">
              <span className="font-semibold text-emerald-900">
                {activePhase.code}
              </span>
              <span aria-hidden="true">·</span>
              <span>{activePhase.timeframe}</span>
              <span aria-hidden="true">·</span>
              <span>Responsable: {activePhase.disciplineLead}</span>
            </div>
            <h3 className="font-display text-2xl font-semibold text-zinc-900">
              {activePhase.title}
            </h3>
            <p className="text-sm leading-relaxed text-zinc-600">
              {activePhase.summary}
            </p>

            <div className="pt-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-3">
                Actividades Técnicas Clave
              </p>
              <ul className="space-y-2.5">
                {activePhase.tasks.map((task, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-sm text-zinc-700"
                  >
                    <span className="font-mono text-xs font-semibold text-emerald-900 mt-0.5 tabular-nums">
                      0{idx + 1}.
                    </span>
                    <span>{task}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-lg border border-[#DDE2DC] bg-[#F7F8F6] p-6 flex flex-col justify-between space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Entregables Verificables
              </p>
              <ul className="mt-4 space-y-3">
                {activePhase.deliverables.map((deliv, i) => (
                  <li
                    key={i}
                    className="border-b border-[#DDE2DC] pb-3 last:border-none last:pb-0 text-sm text-zinc-800 font-medium"
                  >
                    {deliv}
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-2 border-t border-[#DDE2DC] flex items-center justify-between text-xs text-zinc-500">
              <span>Control de calidad de ingeniería</span>
              <span className="font-mono text-zinc-900 font-medium">
                Hito {activePhase.id}/4
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Ingeniería de Estación, Flota y Consideraciones Estratégicas */}
      <section className="mx-auto max-w-[1280px] px-6">
        <div className="border-b border-[#DDE2DC] pb-4">
          <p className="text-xs uppercase tracking-widest text-zinc-500">
            04. Especificaciones de Hardware y Topografía
          </p>
          <h2 className="mt-1 font-display text-3xl font-semibold text-zinc-900">
            Diseño de Estaciones y Adaptación al Relieve de Valera
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Station Card */}
          <div className="rounded-xl border border-[#DDE2DC] bg-white overflow-hidden flex flex-col">
            <div className="aspect-[4/3] w-full bg-[#EFF2EE] border-b border-[#DDE2DC] overflow-hidden">
              {!stationImgError ? (
                <img
                  src={STATION_IMAGE_PATH}
                  alt="Diseño industrial isométrico de estación modular solar con anclajes electromagnéticos"
                  referrerPolicy="no-referrer"
                  onError={() => setStationImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center p-8 text-zinc-500">
                  <Layers className="h-8 w-8 mr-2 text-emerald-900" />
                  <span className="text-sm">Estación Modular Solar 10–16 Puertos</span>
                </div>
              )}
            </div>
            <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
              <div className="space-y-2">
                <p className="text-xs font-mono text-zinc-500">
                  ESTACIÓN MODULAR · ANCLAJE ELECTROMAGNÉTICO
                </p>
                <h3 className="text-xl font-semibold text-zinc-900">
                  Estación Solar Autónoma y Bolardos de Seguridad
                </h3>
                <p className="text-sm leading-relaxed text-zinc-600">
                  Diseñada por estudiantes de Ingeniería Industrial sin requerir
                  excavaciones profundas en el pavimento histórico. Incorpora techo
                  fotovoltaico con 72 h de respaldo, tótem informativo QR y anclajes
                  electromagnéticos antivandálicos.
                </p>
              </div>
              <dl className="grid grid-cols-2 gap-4 border-t border-[#DDE2DC] pt-4 text-xs">
                <div>
                  <dt className="text-zinc-500">Capacidad modular</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-zinc-900 tabular-nums">
                    10 a 16 anclajes
                  </dd>
                </div>
                <div>
                  <dt className="text-zinc-500">Alimentación eléctrica</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-zinc-900 tabular-nums">
                    Solar 360 Wp + 72 h
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Bike Card */}
          <div className="rounded-xl border border-[#DDE2DC] bg-white overflow-hidden flex flex-col">
            <div className="aspect-[4/3] w-full bg-[#EFF2EE] border-b border-[#DDE2DC] overflow-hidden">
              {!bikeImgError ? (
                <img
                  src={BIKE_IMAGE_PATH}
                  alt="Bicicleta urbana de 7 velocidades y asistencia eléctrica para topografía andina"
                  referrerPolicy="no-referrer"
                  onError={() => setBikeImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center p-8 text-zinc-500">
                  <Wrench className="h-8 w-8 mr-2 text-emerald-900" />
                  <span className="text-sm">Unidad Urbana 7 Vel. / E-Assist</span>
                </div>
              )}
            </div>
            <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
              <div className="space-y-2">
                <p className="text-xs font-mono text-zinc-500">
                  FLOTA MIXTA · TOPOGRAFÍA ANDINA (1.695 – 1.835 M)
                </p>
                <h3 className="text-xl font-semibold text-zinc-900">
                  Unidades de 7 Velocidades y Asistencia Eléctrica
                </h3>
                <p className="text-sm leading-relaxed text-zinc-600">
                  Dado el relieve pronunciado entre Valera y La Puerta, las unidades
                  combinan cuadro reforzado de aluminio, transmisión interna de 3 a 7
                  velocidades o motor eléctrico trasero de 250 W, frenos de disco y
                  espacio publicitario integrado para financiar operación.
                </p>
              </div>
              <dl className="grid grid-cols-2 gap-4 border-t border-[#DDE2DC] pt-4 text-xs">
                <div>
                  <dt className="text-zinc-500">Transmisión / Motor</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-zinc-900 tabular-nums">
                    7 Vel. / E-Assist 250 W
                  </dd>
                </div>
                <div>
                  <dt className="text-zinc-500">Sostenibilidad OPEX</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-zinc-900 tabular-nums">
                    Panel publicitario + Mixto
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        {/* Strategic Pillars Strip */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-xl border border-[#DDE2DC] bg-white p-6">
            <div className="flex items-center gap-2.5 text-emerald-900 font-semibold text-sm">
              <ShieldCheck className="h-4 w-4" />
              <span>Seguridad Vial y Ciudadana</span>
            </div>
            <p className="mt-2 text-sm text-zinc-600 leading-relaxed">
              Señalética ciclista en el casco central, luces LED permanentes alimentadas
              por dinamo, cascos opcionales en tótem y anclajes electromagnéticos con
              alarma GPS.
            </p>
          </div>
          <div className="rounded-xl border border-[#DDE2DC] bg-white p-6">
            <div className="flex items-center gap-2.5 text-emerald-900 font-semibold text-sm">
              <Wrench className="h-4 w-4" />
              <span>Mantenimiento Preventivo y Correctivo</span>
            </div>
            <p className="mt-2 text-sm text-zinc-600 leading-relaxed">
              Inspección semanal de frenos, presión de neumáticos antipinchazos y
              baterías E-Assist en taller central operado por técnicos locales y
              pasantes de ingeniería.
            </p>
          </div>
          <div className="rounded-xl border border-[#DDE2DC] bg-white p-6">
            <div className="flex items-center gap-2.5 text-emerald-900 font-semibold text-sm">
              <Bus className="h-4 w-4" />
              <span>Articulación con Transporte Público</span>
            </div>
            <p className="mt-2 text-sm text-zinc-600 leading-relaxed">
              Estaciones nodales ubicadas junto a las paradas hacia Valera (EST-05 y
              EST-08) permitiendo transbordo fluido de última milla con tarifa integrada.
            </p>
          </div>
        </div>
      </section>

      {/* 5. Actividades para Estudiantes de Ingeniería */}
      <section className="mx-auto max-w-[1280px] px-6">
        <div className="border-b border-[#DDE2DC] pb-4">
          <p className="text-xs uppercase tracking-widest text-zinc-500">
            05. Laboratorios de Ingeniería Aplicada
          </p>
          <h2 className="mt-1 font-display text-3xl font-semibold text-zinc-900">
            Actividades para Estudiantes de Ingeniería
          </h2>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {ENGINEERING_ACTIVITIES.map((act) => (
            <div
              key={act.id}
              className="rounded-xl border border-[#DDE2DC] bg-white p-6 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-2">
                <p className="text-xs font-mono uppercase tracking-wider text-emerald-900">
                  {act.discipline}
                </p>
                <h3 className="text-lg font-semibold text-zinc-900">
                  {act.title}
                </h3>
                <p className="text-sm text-zinc-600 leading-relaxed">
                  {act.objective}
                </p>
                <p className="text-xs text-zinc-500 pt-1">
                  <strong className="text-zinc-700">Metodología:</strong>{' '}
                  {act.methodology}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-[#DDE2DC] pt-4">
                <span className="text-xs text-zinc-500 truncate max-w-[65%]">
                  {act.tools}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate(act.targetView)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-900 hover:underline whitespace-nowrap shrink-0"
                >
                  {act.targetView === 'network' && (
                    <>
                      <Compass className="h-3.5 w-3.5" /> Abrir Diseñador
                    </>
                  )}
                  {act.targetView === 'mobile' && (
                    <>
                      <Cpu className="h-3.5 w-3.5" /> Probar App
                    </>
                  )}
                  {act.targetView === 'simulator' && (
                    <>
                      <BarChart3 className="h-3.5 w-3.5" /> Abrir Simulador
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
