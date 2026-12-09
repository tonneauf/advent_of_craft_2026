import { DeliveryLedger } from "./deliveryLedger.ts";
import { DeliveryManagerHelper } from "./deliveryManagerHelper.ts";
import { Destination } from "./destination.ts";
import { Gift } from "./gift.ts";

export class DeliveryPlanner {
  private ledger: DeliveryLedger;
  verbose = false;

  constructor(ledger: DeliveryLedger) {
    this.ledger = ledger;
  }

  chooseDeliveryMethod(gift: Gift | null, destination: Destination | null): void {
    if (gift != null) {
      if (gift.isDigital()) {
        const code = DeliveryManagerHelper.codeFor(DeliveryManagerHelper.EMAIL);
        if (code != null) {
          this.ledger.record(gift, code);
        }
      }
      if (destination != null) {
        if (destination.getDistanceKm() <= DeliveryManagerHelper.NEAR_LIMIT_KM) {
          if (DeliveryManagerHelper.canDroneCarry(gift)) {
            this.ledger.record(gift, DeliveryManagerHelper.codeFor(DeliveryManagerHelper.DRONE));
          } else if (DeliveryManagerHelper.isHeavy(gift)) {
            this.ledger.record(gift, DeliveryManagerHelper.codeFor(DeliveryManagerHelper.MAGIC_SLEIGH));
          } else {
            this.ledger.record(gift, DeliveryManagerHelper.codeFor(DeliveryManagerHelper.CLASSIC_SLEIGH));
          }
        }
        if (DeliveryManagerHelper.isWater(destination)) {
          this.ledger.record(gift, DeliveryManagerHelper.codeFor(DeliveryManagerHelper.MAGIC_SLEIGH));
        }
      } else {
        if (!gift.isDigital()) {
          if (this.verbose) {
            console.log("No destination for " + gift.getId() + ", skipped");
          }
          return;
        }
      }
      this.ledger.record(gift, DeliveryManagerHelper.codeFor(DeliveryManagerHelper.MAGIC_TRUCK));
    }
  }
}
