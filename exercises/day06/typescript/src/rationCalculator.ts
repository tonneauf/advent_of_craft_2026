import type { Elf, Workshop } from "./roster.js";

const LITRES_PER_SHIFT = 3.0;
const THRESHOLD_RATIO = 0.3

export function dailyRationLitres(elf: Elf, workshop: Workshop, stockLitres: number): number {
	const thresholdLitres = workshop.capacityLitres * THRESHOLD_RATIO;

	if (workshop.capacityLitres * THRESHOLD_RATIO > stockLitres) {
		return LITRES_PER_SHIFT * (stockLitres / thresholdLitres);
	}

  return LITRES_PER_SHIFT;
}
