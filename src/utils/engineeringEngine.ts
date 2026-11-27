import {
  FinancingMix,
  SimulationMetrics,
  SimulationParams,
  Station,
} from '../types/proposal';
import { UNIT_COSTS_USD } from '../data/proposalData';

export interface HourlySimPoint {
  hour: number;
  label: string;
  activeTrips: number;
  cumulativeTrips: number;
  unmetDemand: number;
  co2AvoidedKg: number;
  stationOccupancy: Record<string, number>;
}

export function computeBudgetBreakdown(
  stations: Station[],
  params: SimulationParams,
  includeMediumTerm: boolean,
  financing: FinancingMix
) {
  const activeStations = includeMediumTerm
    ? stations
    : stations.filter((s) => s.phase === 'corto');

  const totalDocks = activeStations.reduce((acc, s) => acc + s.docks, 0);
  const fleetCount = params.fleetSize;
  const eAssistCount = Math.round((fleetCount * params.eAssistFleetPct) / 100);
  const mechanicalCount = Math.max(0, fleetCount - eAssistCount);

  const fleetCost =
    mechanicalCount * UNIT_COSTS_USD.mechanicalBike7Speed +
    eAssistCount * UNIT_COSTS_USD.eAssistBike;
  const docksCost = totalDocks * UNIT_COSTS_USD.electromagneticDock;
  const totemsCost =
    activeStations.length * UNIT_COSTS_USD.solarTotemPerStation;
  const civilCost =
    activeStations.length * UNIT_COSTS_USD.civilInstallPerStation;
  const softwareCost = UNIT_COSTS_USD.softwareAndIotSetup;

  const totalCapex =
    fleetCost + docksCost + totemsCost + civilCost + softwareCost;
  const annualOpex = fleetCount * UNIT_COSTS_USD.annualOpexPerBike;

  const mixSum =
    financing.governmentalPct +
    financing.privateSponsorsPct +
    financing.ngoCrowdfundingPct +
    financing.onBikeAdvertisingPct || 100;

  return {
    stationCount: activeStations.length,
    totalDocks,
    fleetCount,
    mechanicalCount,
    eAssistCount,
    fleetCost,
    docksCost,
    totemsCost,
    civilCost,
    softwareCost,
    totalCapex,
    annualOpex,
    fundingAmounts: {
      governmental: Math.round((totalCapex * financing.governmentalPct) / mixSum),
      privateSponsors: Math.round(
        (totalCapex * financing.privateSponsorsPct) / mixSum
      ),
      ngoCrowdfunding: Math.round(
        (totalCapex * financing.ngoCrowdfundingPct) / mixSum
      ),
      onBikeAdvertising: Math.round(
        (totalCapex * financing.onBikeAdvertisingPct) / mixSum
      ),
    },
  };
}

export function runHourlySimulation(
  stations: Station[],
  params: SimulationParams,
  includeMediumTerm: boolean
): {
  timeline: HourlySimPoint[];
  summary: SimulationMetrics;
} {
  const activeStations = includeMediumTerm
    ? stations
    : stations.filter((s) => s.phase === 'corto');

  const hours = Array.from({ length: 16 }, (_, idx) => idx + 6); // 06:00 to 21:00

  // Hourly demand multiplier curve by scenario
  const scenarioCurve: Record<SimulationParams['scenario'], number[]> = {
    laboral: [
      0.35, 0.85, 1.25, 0.95, 0.75, 0.85, 1.15, 0.9, 0.8, 0.95, 1.2, 1.3, 1.0,
      0.65, 0.45, 0.25,
    ],
    turistico: [
      0.2, 0.45, 0.85, 1.15, 1.35, 1.4, 1.25, 1.15, 1.2, 1.3, 1.15, 0.95, 0.7,
      0.5, 0.35, 0.2,
    ],
    lluvia: [
      0.15, 0.35, 0.5, 0.45, 0.35, 0.4, 0.45, 0.4, 0.35, 0.4, 0.5, 0.55, 0.4,
      0.25, 0.15, 0.1,
    ],
  };

  // Initialize station bikes scaled to total fleetSize
  const totalInitial =
    activeStations.reduce((sum, s) => sum + s.initialBikes, 0) || 1;
  const occupancy: Record<string, number> = {};
  activeStations.forEach((s) => {
    const scaled = Math.round((s.initialBikes / totalInitial) * params.fleetSize);
    occupancy[s.id] = Math.min(s.docks, Math.max(1, scaled));
  });

  let cumulativeTrips = 0;
  let totalUnmet = 0;
  let peakActiveBikes = 0;
  const timeline: HourlySimPoint[] = [];

  const eAssistBonus = 1 + (params.eAssistFleetPct / 100) * 0.28;
  const transitBonus = 1 + params.transitIntegrationBonusPct / 100;

  hours.forEach((hour, idx) => {
    const demandMultiplier = scenarioCurve[params.scenario][idx] ?? 0.5;
    let hourTrips = 0;
    let hourUnmet = 0;

    // Periodic rebalancing crew resets extreme imbalances
    if (
      params.rebalanceIntervalHours > 0 &&
      idx > 0 &&
      idx % params.rebalanceIntervalHours === 0
    ) {
      const totalCurrent = activeStations.reduce(
        (sum, s) => sum + occupancy[s.id],
        0
      );
      const avgTargetRatio =
        totalCurrent /
        Math.max(
          1,
          activeStations.reduce((sum, s) => sum + s.docks, 0)
        );
      activeStations.forEach((s) => {
        const target = Math.round(s.docks * avgTargetRatio);
        occupancy[s.id] = Math.round(occupancy[s.id] * 0.4 + target * 0.6);
      });
    }

    // Simulate origin -> destination flows
    activeStations.forEach((origin, oIdx) => {
      const slopeEase =
        origin.slopePercent > 4.5
          ? eAssistBonus / params.slopePenaltyFactor
          : 1.0;
      const transitBoost = origin.transitHub ? transitBonus : 1.0;

      const rawRequests = Math.max(
        1,
        Math.round(
          2.6 *
            origin.demandWeight *
            demandMultiplier *
            slopeEase *
            transitBoost
        )
      );

      const available = occupancy[origin.id];
      const served = Math.min(available, rawRequests);
      const blocked = Math.max(0, rawRequests - served);

      occupancy[origin.id] -= served;
      hourTrips += served;
      hourUnmet += blocked;

      // Distribute arrivals to downstream/adjacent stations
      for (let t = 0; t < served; t++) {
        const destIdx = (oIdx + 1 + ((t + idx) % Math.max(1, activeStations.length - 1))) % activeStations.length;
        const dest = activeStations[destIdx];
        if (occupancy[dest.id] < dest.docks) {
          occupancy[dest.id] += 1;
        } else {
          // Spillover to nearest station with free dock
          const fallback = activeStations.find((st) => occupancy[st.id] < st.docks);
          if (fallback) {
            occupancy[fallback.id] += 1;
          } else {
            occupancy[origin.id] = Math.min(origin.docks, occupancy[origin.id] + 1);
          }
        }
      }
    });

    cumulativeTrips += hourTrips;
    totalUnmet += hourUnmet;
    const activeNow = Math.min(params.fleetSize, Math.round(hourTrips * 0.55));
    if (activeNow > peakActiveBikes) {
      peakActiveBikes = activeNow;
    }

    // Avg short trip in La Puerta/Valera corridor = 2.8 km (< 5 km threshold)
    // Car CO2 emission factor ~0.192 kg CO2/km
    const co2AvoidedKg = Number((cumulativeTrips * 2.8 * 0.192).toFixed(1));

    timeline.push({
      hour,
      label: `${String(hour).padStart(2, '0')}:00`,
      activeTrips: hourTrips,
      cumulativeTrips,
      unmetDemand: hourUnmet,
      co2AvoidedKg,
      stationOccupancy: { ...occupancy },
    });
  });

  const last = timeline[timeline.length - 1];
  const serviceLevel =
    cumulativeTrips + totalUnmet > 0
      ? cumulativeTrips / (cumulativeTrips + totalUnmet)
      : 1;
  const avgSatisfactionPct = Math.min(
    97,
    Math.max(
      62,
      Math.round(
        serviceLevel * 82 + (params.eAssistFleetPct / 100) * 14
      )
    )
  );
  const caloriesBurnedTotal = Math.round(cumulativeTrips * 118); // ~118 kcal per 2.8 km hilly ride
  const congestionReliefPct = Math.min(
    28,
    Number(((cumulativeTrips / 320) * 12.5).toFixed(1))
  );

  return {
    timeline,
    summary: {
      completedTrips: last?.cumulativeTrips ?? 0,
      unmetDemand: totalUnmet,
      co2AvoidedKg: last?.co2AvoidedKg ?? 0,
      caloriesBurnedTotal,
      avgSatisfactionPct,
      congestionReliefPct,
      peakActiveBikes,
    },
  };
}
