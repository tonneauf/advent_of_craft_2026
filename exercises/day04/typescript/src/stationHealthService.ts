import type { StationHealth } from "./models.js";
import type { StationRepository } from "./stationRepository.js";

export class StationHealthService {
  constructor(private readonly repository: StationRepository) {}

  async getHealthReport(): Promise<StationHealth[]> {
    const stations = await this.repository.getAll();

		const latest = await this.repository.getLatestMeasurements(stations.map(s => s.id));
		const result: StationHealth[] = stations.map(station => {
      const measurement = latest.get(station.id);

      return {
        stationName: station.name,
        pressure: measurement?.pressure ?? 0,
        recordedAt: measurement?.recordedAt ?? null,
      };
    });

    return result;
  }
}
