import { Decimal } from "decimal.js";

export type AllocationResult = "approved" | "partial" | "rejected";

export interface CraftAllocationRequest {
    readonly elfName: string;
    readonly project: string;
    readonly requestedBudget: Decimal;
    readonly yearsOfService: number;
    readonly deliveredProjectsLastYear: number;
    readonly lateDeliveriesLastYear: number;
}

export interface AllocationDecision {
    readonly result: AllocationResult;
    readonly approvedBudget: Decimal;
}

const MAX_BUDGET_FOR_LOW_RISK = new Decimal(500);
const MAX_BUDGET_FOR_MEDIUM_RISK = new Decimal(200);
const MIN_DELIVERIES_FOR_GOOD_SCORE = 5;
const MAX_LATE_RATIO_FOR_GOOD_SCORE = 0.2;

const REJECTED_ANSWER = { result: "rejected", approvedBudget: new Decimal(0) }

export class CreditBureau {
    evaluate(request: CraftAllocationRequest): AllocationDecision {
				if (!this.isElfWithExperience(request)) {
					return REJECTED_ANSWER;
				}

				const lateRatio = request.lateDeliveriesLastYear / request.deliveredProjectsLastYear;
				const deliveryScore = request.deliveredProjectsLastYear >= MIN_DELIVERIES_FOR_GOOD_SCORE ? 1 : 0.5;
				const punctualityScore = lateRatio <= MAX_LATE_RATIO_FOR_GOOD_SCORE ? 1 : 0;
				const seniorityBonus = request.yearsOfService >= 10 ? 0.2 : 0;

				const performanceScore = (deliveryScore + punctualityScore) / 2 + seniorityBonus;

        let riskLevel: string;
        if (performanceScore >= 0.8 && request.requestedBudget.lte(MAX_BUDGET_FOR_LOW_RISK)) {
            riskLevel = "LOW";
        } else {
            if (performanceScore >= 0.5) {
                riskLevel = "MEDIUM";
            } else {
                riskLevel = "HIGH";
            }
        }

        switch (riskLevel) {
            case "LOW":
                return {
                    result: "approved",
                    approvedBudget: request.requestedBudget,
                };
            case "MEDIUM":
                if (request.requestedBudget.lte(MAX_BUDGET_FOR_MEDIUM_RISK)) {
                    return {
                        result: "approved",
                        approvedBudget: request.requestedBudget,
                    };
                }
                return {
                    result: "partial",
                    approvedBudget: MAX_BUDGET_FOR_MEDIUM_RISK,
                };
            default:
                return REJECTED_ANSWER;
        }
    }

		private isElfWithExperience(request: CraftAllocationRequest) {
			return request.deliveredProjectsLastYear !== 0 && request.yearsOfService >= 1;
		}
}
