import type { DashboardNotifier } from "../../application/ports/dashboardNotifier";
import { ZonePriority, type WaterAllocation } from "../../domain/waterZone";
import type { Notification } from "../../dashboard/domain/notification";

export class ConsoleDashboardNotifier implements DashboardNotifier {
  constructor(private readonly output: (line: string) => void = console.log) {}

  notifyDashboard(allocations: readonly WaterAllocation[]): void {
    const notifications: Notification[] = allocations.map((allocation): Notification => ({
      zone: allocation.zoneName,
      litres: allocation.litres,
      priority: allocation.priority === ZonePriority.RepairWorkshop
        ? "RepairWorkshop"
        : "NonEssential",
    }));

    for (const notification of notifications) {
      this.output(
        `Tableau de bord : ${notification.zone}, ${notification.litres} L (${notification.priority})`,
      );
    }
  }
}
