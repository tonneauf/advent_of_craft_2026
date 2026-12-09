import { Destination } from "./destination.ts";
import { Gift } from "./gift.ts";

export class DeliveryManagerHelper {
  static readonly EMAIL = "EMAIL";
  static readonly CLASSIC_SLEIGH = "CLASSIC_SLEIGH";
  static readonly MAGIC_SLEIGH = "MAGIC_SLEIGH";
  static readonly MAGIC_TRUCK = "MAGIC_TRUCK";
  static readonly DRONE = "DRONE";

  static readonly NEAR_LIMIT_KM = 500;
  static readonly MAX_CLASSIC_SLEIGH_WEIGHT = 30000;
  static readonly MAX_DRONE_WEIGHT_GRAMS = 1000;

  // Converts a delivery mode into its short code
  static codeFor(mode: string | null): string | null {
    if (mode == null) {
      return null;
    }
    switch (mode) {
      case DeliveryManagerHelper.EMAIL:
        return "EML";
      case DeliveryManagerHelper.CLASSIC_SLEIGH:
        return "SLG";
      case DeliveryManagerHelper.MAGIC_SLEIGH:
        return "SLG_MAGIC";
      case DeliveryManagerHelper.MAGIC_TRUCK:
        return "TRK_MAGIC";
      case DeliveryManagerHelper.DRONE:
        return "DRN";
      default:
        return null;
    }
  }

  static isHeavy(gift: Gift): boolean {
    return gift.getWeightInGrams() > DeliveryManagerHelper.MAX_CLASSIC_SLEIGH_WEIGHT;
  }

  static canDroneCarry(gift: Gift): boolean {
    return gift.getWeightInGrams() < DeliveryManagerHelper.MAX_DRONE_WEIGHT_GRAMS;
  }

  static isWater(destination: Destination): boolean {
    return destination.isCrossesSea() || destination.isCrossesOcean();
  }
}
