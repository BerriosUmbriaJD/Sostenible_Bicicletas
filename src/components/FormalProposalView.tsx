import React from 'react';
import { Download, Printer } from 'lucide-react';
import {
  FinancingMix,
  ProposalMetadata,
  SimulationMetrics,
  SimulationParams,
  Station,
} from '../types/proposal';
import {
  ENGINEERING_ACTIVITIES,
  PROJECT_PHASES,
} from '../data/proposalData';
import { computeBudgetBreakdown } from '../utils/engineeringEngine';

interface FormalProposalViewProps {
  metadata: ProposalMetadata;
  onUpdateMetadata: (patch: Partial<ProposalMetadata>) => void;
  stations: Station[];
  includeMediumTerm: boolean;
  simParams: SimulationParams;
  simSummary: SimulationMetrics;
  financing: FinancingMix;
  onUpdateFinancing: (patch: Partial<FinancingMix>) => void;
}

export const FormalProposalView: React.FC<FormalProposalViewProps> = ({
  metadata,
  onUpdateMetadata,
  stations,
  includeMediumTerm,
  simParams,
  simSummary,
  financing,
  onUpdateFinancing,
}) => {
  const activeStations = includeMediumTerm
    ? stations
    : stations.filter((s) => s.phase === 'corto');

  const budget = computeBudgetBreakdown(
    stations,
    simParams,
    includeMediumTerm,
    financing
  );

  const mixTotal =
    financing.governmentalPct +
    financing.privateSponsorsPct +
    financing.ngoCrowdfundingPct +
    financing.onBikeAdvertisingPct;

  const handleDownloadMarkdown = () => {
    const stationRows = activeStations
      .map(
        (s) =>
          `| ${s.code} | ${s.name} | ${s.sector} | ${s.elevationM} m | ${s.slopePercent}% | ${s.docks} | ${s.eAssistRatio}% | ${s.transitHub ? 'Sí' : 'No'} |`
      )
      .join('\n');

    const md = `# ${metadata.projectName}

**${metadata.version}**  
**Institución:** ${metadata.institution}  
**Facultad:** ${metadata.faculty}  
**Autores:** ${metadata.authors}  
**Tutor / Cátedra:** ${metadata.advisor}  
**Ubicación:** ${metadata.city}  
**Fecha:** ${metadata.submissionDate}

---

## 1. Justificación
Valera y el poblado de La Puerta, Estado Trujillo, enfrentan desafíos crecientes de congestión vehicular, emisiones contaminantes y escasez de opciones de transporte sostenible:
- **Reducir la congestión:** Alternativa eficiente para desplazamientos cortos (< 5 km).
- **Mejorar la calidad del aire:** Disminución directa estimada de **${simSummary.co2AvoidedKg} kg de CO₂ diarios** (${(simSummary.co2AvoidedKg * 30).toFixed(0)} kg/mes).
- **Promover la salud:** Fomento de la actividad física diaria (${simSummary.caloriesBurnedTotal} kcal acumuladas/día proyectadas).
- **Urbanismo Humano:** Creación de un entorno amigable para peatones en el casco central.

## 2. Objetivos
- **Corto plazo:** Instalar al menos ${activeStations.filter((s) => s.phase === 'corto').length} estaciones de bicicletas compartidas en puntos estratégicos del centro histórico de La Puerta.
- **Mediano plazo:** Ampliar el sistema hacia sectores periféricos (Mendoza Fría y acceso a Valera) y articularlo con el transporte público existente.
- **Largo plazo:** Fomentar una cultura permanente de movilidad sostenible entre los habitantes del poblado de La Puerta, Estado Trujillo.

## 3. Red de Estaciones y Especificación Topográfica
Debido al relieve entre Valera y La Puerta (cotas entre ${Math.min(...activeStations.map((s) => s.elevationM))} y ${Math.max(...activeStations.map((s) => s.elevationM))} m s.n.m.), la flota contempla **${budget.fleetCount} unidades** (${budget.mechanicalCount} mecánicas de 7 velocidades y ${budget.eAssistCount} unidades con asistencia eléctrica de 250 W).

| Código | Estación | Sector | Altitud | Pendiente | Anclajes | % E-Assist | Transbordo Bus |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: |
${stationRows}

## 4. Fases del Proyecto
${PROJECT_PHASES.map(
  (p) => `### ${p.code}: ${p.title} (${p.timeframe})
${p.summary}
${p.tasks.map((t) => `- ${t}`).join('\n')}`
).join('\n\n')}

## 5. Actividades de Estudiantes de Ingeniería
${ENGINEERING_ACTIVITIES.map(
  (a) => `- **${a.discipline} — ${a.title}:** ${a.objective} (${a.methodology})`
).join('\n')}

## 6. Simulación, Recursos y Financiamiento Mixto
- **Viajes diarios proyectados:** ${simSummary.completedTrips} viajes/día
- **Satisfacción estimada:** ${simSummary.avgSatisfactionPct}%
- **Inversión inicial total (CAPEX):** $${budget.totalCapex.toLocaleString('en-US')} USD
- **Operación y mantenimiento anual (OPEX):** $${budget.annualOpex.toLocaleString('en-US')} USD/año

### Estructura de Financiamiento (${mixTotal}% asignado)
- Gubernamental (${financing.governmentalPct}%): $${budget.fundingAmounts.governmental.toLocaleString('en-US')} USD
- Empresa Privada (${financing.privateSponsorsPct}%): $${budget.fundingAmounts.privateSponsors.toLocaleString('en-US')} USD
- ONG y Crowdfunding (${financing.ngoCrowdfundingPct}%): $${budget.fundingAmounts.ngoCrowdfunding.toLocaleString('en-US')} USD
- Espacios Publicitarios en Unidades (${financing.onBikeAdvertisingPct}%): $${budget.fundingAmounts.onBikeAdvertising.toLocaleString('en-US')} USD

## 7. Consideraciones Estratégicas y Adicionales
- **Seguridad:** Bicicletas robustas, anclajes electromagnéticos, iluminación LED y señalización vial en el casco central.
- **Mantenimiento:** Plan preventivo y correctivo semanal operado por personal técnico capacitado y estudiantes.
- **Integración Multimodal:** Articulación directa con paradas de transporte público hacia Valera.
`;

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Propuesta_Tecnica_La_Puerta_Sostenible.md';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-10 space-y-8">
      {/* Action Header (hidden in print) */}
      <div className="no-print flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#DDE2DC] pb-6">
        <div>
          <p className="text-xs uppercase tracking-widest text-zinc-500">
            Documento Entregable · Ingeniería Aplicada
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-zinc-900">
            Propuesta Técnica Formal
          </h1>
          <p className="mt-1 text-sm text-zinc-600 max-w-2xl">
            Personalice los datos institucionales del equipo y el esquema de
            financiamiento mixto. Todos los datos de estaciones, topografía y
            simulación se sincronizan automáticamente.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleDownloadMarkdown}
            className="inline-flex items-center gap-2 rounded-lg border border-[#DDE2DC] bg-white px-4 py-2.5 text-xs font-semibold text-zinc-800 hover:bg-[#EFF2EE] whitespace-nowrap"
          >
            <Download className="h-4 w-4" />
            Descargar Markdown (.md)
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 whitespace-nowrap"
          >
            <Printer className="h-4 w-4" />
            Imprimir / Guardar PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Sidebar Editor (hidden in print) */}
        <aside className="no-print lg:col-span-4 space-y-6">
          {/* Metadata Editor */}
          <div className="rounded-xl border border-[#DDE2DC] bg-white p-6 space-y-4">
            <h2 className="text-sm font-semibold text-zinc-900 border-b border-[#DDE2DC] pb-3">
              Identificación del Equipo de Trabajo
            </h2>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-zinc-600 mb-1">
                  Institución / Universidad
                </label>
                <input
                  type="text"
                  value={metadata.institution}
                  onChange={(e) =>
                    onUpdateMetadata({ institution: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#DDE2DC] bg-[#F7F8F6] px-3 py-2 text-zinc-900 focus:border-emerald-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-medium text-zinc-600 mb-1">
                  Facultad / Escuelas
                </label>
                <input
                  type="text"
                  value={metadata.faculty}
                  onChange={(e) => onUpdateMetadata({ faculty: e.target.value })}
                  className="w-full rounded-lg border border-[#DDE2DC] bg-[#F7F8F6] px-3 py-2 text-zinc-900 focus:border-emerald-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-medium text-zinc-600 mb-1">
                  Estudiantes / Autores
                </label>
                <textarea
                  rows={2}
                  value={metadata.authors}
                  onChange={(e) => onUpdateMetadata({ authors: e.target.value })}
                  className="w-full rounded-lg border border-[#DDE2DC] bg-[#F7F8F6] px-3 py-2 text-zinc-900 focus:border-emerald-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-medium text-zinc-600 mb-1">
                  Tutor / Cátedra
                </label>
                <input
                  type="text"
                  value={metadata.advisor}
                  onChange={(e) => onUpdateMetadata({ advisor: e.target.value })}
                  className="w-full rounded-lg border border-[#DDE2DC] bg-[#F7F8F6] px-3 py-2 text-zinc-900 focus:border-emerald-900 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-zinc-600 mb-1">
                    Fecha
                  </label>
                  <input
                    type="text"
                    value={metadata.submissionDate}
                    onChange={(e) =>
                      onUpdateMetadata({ submissionDate: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#DDE2DC] bg-[#F7F8F6] px-3 py-2 text-zinc-900 focus:border-emerald-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-medium text-zinc-600 mb-1">
                    Ámbito
                  </label>
                  <input
                    type="text"
                    value={metadata.city}
                    onChange={(e) => onUpdateMetadata({ city: e.target.value })}
                    className="w-full rounded-lg border border-[#DDE2DC] bg-[#F7F8F6] px-3 py-2 text-zinc-900 focus:border-emerald-900 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Financing Mix Sliders */}
          <div className="rounded-xl border border-[#DDE2DC] bg-white p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#DDE2DC] pb-3">
              <h2 className="text-sm font-semibold text-zinc-900">
                Modelo de Financiamiento Mixto
              </h2>
              <span
                className={`text-xs font-mono font-semibold tabular-nums ${
                  mixTotal === 100 ? 'text-emerald-900' : 'text-amber-700'
                }`}
              >
                Total: {mixTotal}%
              </span>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-zinc-700">Instituciones Gubernamentales</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {financing.governmentalPct}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={80}
                  step={5}
                  value={financing.governmentalPct}
                  onChange={(e) =>
                    onUpdateFinancing({ governmentalPct: Number(e.target.value) })
                  }
                  className="w-full accent-emerald-900"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-zinc-700">Empresa Privada (Patrocinio)</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {financing.privateSponsorsPct}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={70}
                  step={5}
                  value={financing.privateSponsorsPct}
                  onChange={(e) =>
                    onUpdateFinancing({
                      privateSponsorsPct: Number(e.target.value),
                    })
                  }
                  className="w-full accent-emerald-900"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-zinc-700">ONG y Crowdfunding</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {financing.ngoCrowdfundingPct}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={50}
                  step={5}
                  value={financing.ngoCrowdfundingPct}
                  onChange={(e) =>
                    onUpdateFinancing({
                      ngoCrowdfundingPct: Number(e.target.value),
                    })
                  }
                  className="w-full accent-emerald-900"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-zinc-700">Publicidad en Unidades</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {financing.onBikeAdvertisingPct}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={50}
                  step={5}
                  value={financing.onBikeAdvertisingPct}
                  onChange={(e) =>
                    onUpdateFinancing({
                      onBikeAdvertisingPct: Number(e.target.value),
                    })
                  }
                  className="w-full accent-emerald-900"
                />
              </div>
            </div>
          </div>
        </aside>

        {/* Right: Formal Technical Proposal Sheet (8 cols) */}
        <article className="print-container lg:col-span-8 rounded-xl border border-[#DDE2DC] bg-white p-8 sm:p-12 space-y-10">
          {/* Formal Cover Block */}
          <header className="border-b-2 border-zinc-900 pb-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono uppercase tracking-widest text-zinc-500">
              <span>{metadata.institution}</span>
              <span>{metadata.submissionDate}</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-zinc-900 leading-tight">
              {metadata.projectName}
            </h2>
            <p className="text-sm font-medium text-emerald-900">
              {metadata.version} · {metadata.city}
            </p>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 text-xs border-t border-[#DDE2DC]">
              <div>
                <dt className="text-zinc-500">Facultad / Escuelas</dt>
                <dd className="font-medium text-zinc-900 mt-0.5">
                  {metadata.faculty}
                </dd>
              </div>
              <div>
                <dt className="text-zinc-500">Tutor / Cátedra</dt>
                <dd className="font-medium text-zinc-900 mt-0.5">
                  {metadata.advisor}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-zinc-500">Equipo Responsable</dt>
                <dd className="font-medium text-zinc-900 mt-0.5">
                  {metadata.authors}
                </dd>
              </div>
            </dl>
          </header>

          {/* Section 1 */}
          <section className="space-y-3 print-break-inside-avoid">
            <h3 className="font-display text-xl font-semibold text-zinc-900">
              1. Justificación y Diagnóstico Territorial
            </h3>
            <p className="text-sm leading-relaxed text-zinc-700">
              Valera y el poblado de La Puerta, Estado Trujillo, presentan crecientes
              desafíos de congestión en sus ejes centrales, emisiones vehiculares y
              limitada oferta de transporte limpio. La implementación de un sistema de
              bicicletas compartidas atiende de manera directa desplazamientos menores a
              5 km mediante cuatro impactos verificables: reducción de congestión vial,
              abatimiento directo de {simSummary.co2AvoidedKg} kg de CO₂ diarios,
              promoción de la salud pública ({simSummary.caloriesBurnedTotal.toLocaleString('es-VE')} kcal/día)
              y recuperación del casco central bajo criterios de urbanismo humano.
            </p>
          </section>

          {/* Section 2 */}
          <section className="space-y-3 print-break-inside-avoid">
            <h3 className="font-display text-xl font-semibold text-zinc-900">
              2. Objetivos del Sistema
            </h3>
            <ul className="space-y-2 text-sm text-zinc-700">
              <li>
                <strong>Corto plazo:</strong> Instalar al menos{' '}
                {activeStations.filter((s) => s.phase === 'corto').length} estaciones
                estratégicas con anclajes electromagnéticos en el centro histórico de La
                Puerta.
              </li>
              <li>
                <strong>Mediano plazo:</strong> Ampliar la cobertura hacia Mendoza Fría
                y el acceso a Valera, articulando tarifas y horarios con el transporte
                público existente.
              </li>
              <li>
                <strong>Largo plazo:</strong> Consolidar una cultura permanente de
                movilidad sostenible entre los habitantes y visitantes de La Puerta,
                Estado Trujillo.
              </li>
            </ul>
          </section>

          {/* Section 3: Synchronized Station Table */}
          <section className="space-y-3 print-break-inside-avoid">
            <h3 className="font-display text-xl font-semibold text-zinc-900">
              3. Red de Estaciones y Adaptación Topográfica
            </h3>
            <p className="text-sm text-zinc-700 leading-relaxed">
              La flota total configurada asciende a{' '}
              <span className="font-mono font-semibold">{budget.fleetCount}</span>{' '}
              bicicletas ({budget.mechanicalCount} de 7 velocidades y{' '}
              {budget.eAssistCount} con asistencia eléctrica de 250 W) distribuidas en{' '}
              {budget.stationCount} estaciones ({budget.totalDocks} anclajes totales).
            </p>

            <div className="overflow-x-auto border border-[#DDE2DC] rounded-lg">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F7F8F6] border-b border-[#DDE2DC] text-zinc-600">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Código</th>
                    <th className="py-2.5 px-3 font-semibold">Estación</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Cota</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Pend.</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Anclajes</th>
                    <th className="py-2.5 px-3 font-semibold text-right">E-Assist</th>
                    <th className="py-2.5 px-3 font-semibold text-center">Bus</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DDE2DC]">
                  {activeStations.map((st) => (
                    <tr key={st.id} className="text-zinc-800">
                      <td className="py-2 px-3 font-mono font-semibold text-emerald-900">
                        {st.code}
                      </td>
                      <td className="py-2 px-3">{st.name}</td>
                      <td className="py-2 px-3 font-mono text-right tabular-nums">
                        {st.elevationM} m
                      </td>
                      <td className="py-2 px-3 font-mono text-right tabular-nums">
                        {st.slopePercent.toFixed(1)}%
                      </td>
                      <td className="py-2 px-3 font-mono text-right tabular-nums">
                        {st.docks}
                      </td>
                      <td className="py-2 px-3 font-mono text-right tabular-nums">
                        {st.eAssistRatio}%
                      </td>
                      <td className="py-2 px-3 text-center">
                        {st.transitHub ? 'Sí' : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 4: Phases & Engineering Roles */}
          <section className="space-y-3 print-break-inside-avoid">
            <h3 className="font-display text-xl font-semibold text-zinc-900">
              4. Fases de Ejecución y Actividades de Ingeniería
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {PROJECT_PHASES.map((phase) => (
                <div
                  key={phase.id}
                  className="rounded-lg border border-[#DDE2DC] p-4 space-y-1.5"
                >
                  <div className="flex justify-between text-xs font-mono text-emerald-900">
                    <span>{phase.code}</span>
                    <span>{phase.timeframe}</span>
                  </div>
                  <p className="text-sm font-semibold text-zinc-900">
                    {phase.title}
                  </p>
                  <p className="text-xs text-zinc-600 leading-relaxed">
                    {phase.summary}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Section 5: Financial & Resource Matrix */}
          <section className="space-y-4 print-break-inside-avoid">
            <h3 className="font-display text-xl font-semibold text-zinc-900">
              5. Recursos Necesarios, Presupuesto y Sostenibilidad
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="rounded-lg border border-[#DDE2DC] p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-3">
                  Desglose de Inversión Inicial (CAPEX)
                </p>
                <dl className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <dt className="text-zinc-600">
                      Flota ({budget.mechanicalCount} mec. + {budget.eAssistCount}{' '}
                      E-Assist)
                    </dt>
                    <dd className="font-mono font-medium tabular-nums">
                      ${budget.fleetCost.toLocaleString('es-VE')}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-zinc-600">
                      {budget.totalDocks} anclajes electromagnéticos
                    </dt>
                    <dd className="font-mono font-medium tabular-nums">
                      ${budget.docksCost.toLocaleString('es-VE')}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-zinc-600">
                      {budget.stationCount} tótems solares y obra civil liviana
                    </dt>
                    <dd className="font-mono font-medium tabular-nums">
                      ${(budget.totemsCost + budget.civilCost).toLocaleString('es-VE')}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-zinc-600">
                      Plataforma móvil, IoT y herramental
                    </dt>
                    <dd className="font-mono font-medium tabular-nums">
                      ${budget.softwareCost.toLocaleString('es-VE')}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-[#DDE2DC] pt-2 font-semibold text-zinc-900">
                    <dt>Total Inversión Inicial (CAPEX)</dt>
                    <dd className="font-mono tabular-nums">
                      ${budget.totalCapex.toLocaleString('es-VE')} USD
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-lg border border-[#DDE2DC] p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-3">
                  Esquema de Financiamiento Mixto
                </p>
                <dl className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <dt className="text-zinc-600">
                      Gubernamental ({financing.governmentalPct}%)
                    </dt>
                    <dd className="font-mono font-medium tabular-nums">
                      ${budget.fundingAmounts.governmental.toLocaleString('es-VE')}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-zinc-600">
                      Empresa Privada ({financing.privateSponsorsPct}%)
                    </dt>
                    <dd className="font-mono font-medium tabular-nums">
                      ${budget.fundingAmounts.privateSponsors.toLocaleString('es-VE')}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-zinc-600">
                      ONG y Crowdfunding ({financing.ngoCrowdfundingPct}%)
                    </dt>
                    <dd className="font-mono font-medium tabular-nums">
                      ${budget.fundingAmounts.ngoCrowdfunding.toLocaleString('es-VE')}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-zinc-600">
                      Publicidad en Unidades ({financing.onBikeAdvertisingPct}%)
                    </dt>
                    <dd className="font-mono font-medium tabular-nums">
                      ${budget.fundingAmounts.onBikeAdvertising.toLocaleString('es-VE')}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-[#DDE2DC] pt-2 font-semibold text-emerald-900">
                    <dt>OPEX Anual (Mantenimiento)</dt>
                    <dd className="font-mono tabular-nums">
                      ${budget.annualOpex.toLocaleString('es-VE')} USD/año
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </section>

          {/* Section 6: Strategic Considerations */}
          <section className="space-y-2 border-t border-[#DDE2DC] pt-6 text-xs leading-relaxed text-zinc-600 print-break-inside-avoid">
            <h3 className="font-display text-lg font-semibold text-zinc-900">
              6. Consideraciones Estratégicas de Operación
            </h3>
            <p>
              <strong>Seguridad y Control:</strong> Estaciones con anclajes
              electromagnéticos de retención verificada, iluminación LED autónoma y
              campañas permanentes de educación vial para conductores y ciclistas.
            </p>
            <p>
              <strong>Mantenimiento y Mano de Obra:</strong> Plan preventivo semanal
              y correctivo inmediato ejecutado por técnicos locales capacitados junto a
              pasantes de Ingeniería Industrial e Ingeniería en Computación.
            </p>
            <p>
              <strong>Sostenibilidad Financiera y Articulación Modal:</strong> La
              combinación de financiamiento mixto, espacios publicitarios integrados en
              el cuadro de las bicicletas y transbordo directo con las rutas de
              transporte público garantiza la continuidad operativa del sistema en el
              Estado Trujillo.
            </p>
          </section>
        </article>
      </div>
    </div>
  );
};
