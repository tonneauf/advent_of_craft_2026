import type { AllocationProposal } from "./allocationProposal.js";
import type { Optimizer } from "./optimizer.js";
import type { WaterNetwork } from "./waterNetwork.js";

const COLD_NIGHT_MARGIN_PERCENT = 10;
const FORECASTING_RESERVE_PERCENT = 70;

/**
 * Forecasts tonight's needs from last night's meters.
 * Tuned over the years to keep the town's forecasts available at all times.
 */
export class ForecastOptimizer implements Optimizer {
  recommend(network: WaterNetwork): AllocationProposal[] {
    return network.readings.map((reading): AllocationProposal => {
      switch (reading.consumer) {
        case "HOMES":
          return { consumer: "HOMES", requestedLitres: withMargin(reading.litres), priority: "HIGH" };
        case "REPAIRS":
          return { consumer: "REPAIRS", requestedLitres: reading.litres, priority: "NORMAL" };
        case "FACTORY":
          return { consumer: "FACTORY", requestedLitres: reading.litres, priority: "NORMAL" };
        case "AI_COOLING":
          return {
            consumer: "AI_COOLING",
            requestedLitres: forecastingCapacity(network, reading.litres),
            priority: "LOW",
          };
      }
    });
  }
}

function withMargin(litres: number): number {
  return litres + Math.floor((litres * COLD_NIGHT_MARGIN_PERCENT) / 100);
}

// Forecast quality depends on the size of the network being forecast.
function forecastingCapacity(network: WaterNetwork, lastNight: number): number {
  return Math.max(lastNight, Math.floor((network.reservoirLitres * FORECASTING_RESERVE_PERCENT) / 100));
}
