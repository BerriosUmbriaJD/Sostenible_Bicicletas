import { useState } from 'react';
import {
  DEFAULT_FINANCING,
  DEFAULT_METADATA,
  DEFAULT_SIMULATION_PARAMS,
  INITIAL_STATIONS,
} from './data/proposalData';
import {
  AppView,
  FinancingMix,
  ProposalMetadata,
  SimulationParams,
  Station,
} from './types/proposal';
import {
  computeBudgetBreakdown,
  runHourlySimulation,
} from './utils/engineeringEngine';
import { TopBar } from './components/TopBar';
import { OverviewSection } from './components/OverviewSection';
import { NetworkTopographyView } from './components/NetworkTopographyView';
import { SystemSimulatorView } from './components/SystemSimulatorView';
import { MobileAppPrototype } from './components/MobileAppPrototype';
import { FormalProposalView } from './components/FormalProposalView';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('overview');
  const [stations, setStations] = useState<Station[]>(INITIAL_STATIONS);
  const [includeMediumTerm, setIncludeMediumTerm] = useState<boolean>(false);
  const [simParams, setSimParams] = useState<SimulationParams>(
    DEFAULT_SIMULATION_PARAMS
  );
  const [metadata, setMetadata] = useState<ProposalMetadata>({
    ...DEFAULT_METADATA,
    authors: 'Jesus Berrios',
  });
  const [financing, setFinancing] = useState<FinancingMix>(DEFAULT_FINANCING);

  const { summary: simSummary } = runHourlySimulation(
    stations,
    simParams,
    includeMediumTerm
  );

  const budget = computeBudgetBreakdown(
    stations,
    simParams,
    includeMediumTerm,
    financing
  );

  const handleUpdateStation = (id: string, patch: Partial<Station>) => {
    setStations((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...patch } : s))
    );
  };

  const handleAddStation = (station: Station) => {
    setStations((prev) => [...prev, station]);
  };

  const handleResetStations = () => {
    setStations(INITIAL_STATIONS);
  };

  const handleRecordAppTrip = (originId: string, destId: string) => {
    setStations((prev) =>
      prev.map((s) => {
        if (s.id === originId && s.initialBikes > 0) {
          return { ...s, initialBikes: s.initialBikes - 1 };
        }
        if (s.id === destId && s.initialBikes < s.docks) {
          return { ...s, initialBikes: s.initialBikes + 1 };
        }
        return s;
      })
    );
  };

  const handleExportProposal = () => {
    setActiveView('proposal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8F6] text-zinc-900">
      <TopBar
        activeView={activeView}
        onSelectView={setActiveView}
        onExportProposal={handleExportProposal}
      />

      <main className="flex-1">
        {activeView === 'overview' && (
          <OverviewSection
            stations={stations}
            totalCapex={budget.totalCapex}
            dailyTripsEstimate={simSummary.completedTrips}
            co2AvoidedDailyKg={simSummary.co2AvoidedKg}
            onNavigate={setActiveView}
          />
        )}

        {activeView === 'network' && (
          <NetworkTopographyView
            stations={stations}
            includeMediumTerm={includeMediumTerm}
            onToggleMediumTerm={setIncludeMediumTerm}
            onUpdateStation={handleUpdateStation}
            onAddStation={handleAddStation}
            onResetStations={handleResetStations}
          />
        )}

        {activeView === 'simulator' && (
          <SystemSimulatorView
            stations={stations}
            includeMediumTerm={includeMediumTerm}
            params={simParams}
            onUpdateParams={(patch) =>
              setSimParams((prev) => ({ ...prev, ...patch }))
            }
            onResetParams={() => setSimParams(DEFAULT_SIMULATION_PARAMS)}
          />
        )}

        {activeView === 'mobile' && (
          <MobileAppPrototype
            stations={stations}
            onRecordAppTrip={handleRecordAppTrip}
          />
        )}

        {activeView === 'proposal' && (
          <FormalProposalView
            metadata={metadata}
            onUpdateMetadata={(patch) =>
              setMetadata((prev) => ({ ...prev, ...patch }))
            }
            stations={stations}
            includeMediumTerm={includeMediumTerm}
            simParams={simParams}
            simSummary={simSummary}
            financing={financing}
            onUpdateFinancing={(patch) =>
              setFinancing((prev) => ({ ...prev, ...patch }))
            }
          />
        )}
      </main>

      <footer className="no-print border-t border-[#DDE2DC] bg-white py-6 mt-12">
        <div className="mx-auto max-w-[1280px] px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <span>
            La Puerta Sostenible · Propuesta Técnica de Movilidad Activa (Estado
            Trujillo) · Elaborado por {metadata.authors}
          </span>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => {
                setActiveView('network');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-zinc-900"
            >
              Red y Relieve
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveView('simulator');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-zinc-900"
            >
              Simulador
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveView('proposal');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-zinc-900"
            >
              Documento Formal
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
