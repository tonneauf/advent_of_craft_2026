import type { AllocationProposal } from "./allocationProposal.js";
import { needOf, type Consumer } from "./consumer.js";
import { NightResult } from "./nightResult.js";
import { PRIORITIES } from "./priority.js";

const NEED_ORDER = ["ESSENTIAL", "DISCRETIONARY"] as const;

export function distribute(reservoirLitres: number, proposals: readonly AllocationProposal[]): NightResult {
  const deliveries = new Map<Consumer, number>();
  let remaining = reservoirLitres;

  const orderedTiers = NEED_ORDER.flatMap((need) =>
    PRIORITIES.map((priority) =>
      proposals.filter(
        (proposal) => needOf(proposal.consumer) === need && proposal.priority === priority,
      ),
    ),
  );

  for (const tier of orderedTiers) {
    const demand = tier.reduce((sum, proposal) => sum + proposal.requestedLitres, 0);
    const available = Math.min(remaining, demand);
    let requested = 0;
    let delivered = 0;

    // Cumulative shares distribute the available litres without rounding errors.
    for (const proposal of tier) {
      requested += proposal.requestedLitres;
      const nextDelivered = demand === 0 ? 0 : Math.floor((available * requested) / demand);
      deliveries.set(proposal.consumer, nextDelivered - delivered);
      delivered = nextDelivered;
    }

    remaining -= available;
  }

  return new NightResult(deliveries, remaining);
}
