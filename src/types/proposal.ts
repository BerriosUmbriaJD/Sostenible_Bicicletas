export type AppView =
  | 'overview'
  | 'network'
  | 'simulator'
  | 'mobile'
  | 'proposal';

export interface Station {
  id: string;
  code: string;
  name: string;
  sector: string;
  phase: 'corto' | 'mediano';
  elevationM: number;
  slopePercent: number;
  x: number; // SVG map coordinate 0-1000
  y: number; // SVG map coordinate 0-520
  docks: number;
  initialBikes: number;
  eAssistRatio: number; // 0 to 100
  transitHub: boolean;
  solarAutonomyHours: number;
  demandWeight: number;
  notes: string;
}

export interface ProjectPhase {
  id: number;
  code: string;
  title: string;
  durationWeeks: number;
  timeframe: string;
  summary: string;
  tasks: string[];
  deliverables: string[];
  disciplineLead: string;
}

export interface EngineeringActivity {
  id: string;
  discipline: string;
  title: string;
  objective: string;
  methodology: string;
  tools: string;
  targetView: AppView;
}

export interface ProposalMetadata {
  projectName: string;
  institution: string;
  faculty: string;
  authors: string;
  advisor: string;
  city: string;
  submissionDate: string;
  version: string;
}

export interface FinancingMix {
  governmentalPct: number;
  privateSponsorsPct: number;
  ngoCrowdfundingPct: number;
  onBikeAdvertisingPct: number;
}

export interface SimulationParams {
  fleetSize: number;
  eAssistFleetPct: number;
  rebalanceIntervalHours: number;
  slopePenaltyFactor: number;
  transitIntegrationBonusPct: number;
  scenario: 'laboral' | 'turistico' | 'lluvia';
}

export interface SimulationMetrics {
  completedTrips: number;
  unmetDemand: number;
  co2AvoidedKg: number;
  caloriesBurnedTotal: number;
  avgSatisfactionPct: number;
  congestionReliefPct: number;
  peakActiveBikes: number;
}
