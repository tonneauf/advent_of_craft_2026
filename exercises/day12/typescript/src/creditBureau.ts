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
    readonly explanation: string;
}

const MAX_BUDGET_FOR_LOW_RISK = new Decimal(500);
const MAX_BUDGET_FOR_MEDIUM_RISK = new Decimal(200);
const MIN_DELIVERIES_FOR_GOOD_SCORE = 5;
const MAX_LATE_RATIO_FOR_GOOD_SCORE = 0.2;

const TRIAL_PERIOD_MESSAGE = "You are currently in a trial period, and this status applies regardless of your past deliveries.";
const MEDIUM_RISK_MESSAGE = "Notice: you are classified as medium risk, and your cap is set to 200 in any case.";

export class CreditBureau {
    evaluate(request: CraftAllocationRequest): AllocationDecision {
				return this.decide(this.evaluateRisk(request), request);
    }

		private isElfWithExperience(request: CraftAllocationRequest) {
			return request.deliveredProjectsLastYear !== 0 && request.yearsOfService >= 1;
		}

		private evaluateRisk(request: CraftAllocationRequest) : string {
				if (!this.isElfWithExperience(request)) {
						return "HIGH";
				}

				const lateRatio = request.lateDeliveriesLastYear / request.deliveredProjectsLastYear;
				const deliveryScore = request.deliveredProjectsLastYear >= MIN_DELIVERIES_FOR_GOOD_SCORE ? 1 : 0.5;
				const punctualityScore = lateRatio <= MAX_LATE_RATIO_FOR_GOOD_SCORE ? 1 : 0;
				const seniorityBonus = request.yearsOfService >= 10 ? 0.2 : 0;

				const performanceScore = (deliveryScore + punctualityScore) / 2 + seniorityBonus;

				let riskLevel: string;
				if (performanceScore >= 0.8 && request.requestedBudget.lte(MAX_BUDGET_FOR_LOW_RISK)) {
						return "LOW";
				}

				if (performanceScore >= 0.5) {
						return "MEDIUM";
				}

				return "HIGH";
		}

		private decide(risk, request: CraftAllocationRequest): AllocationDecision {
				switch (risk) {
						case "LOW":
								return this.buildApprovedAnswer(request.requestedBudget);
						case "MEDIUM":
								if (request.requestedBudget.lte(MAX_BUDGET_FOR_MEDIUM_RISK)) {
										return this.buildApprovedAnswer(request.requestedBudget, MEDIUM_RISK_MESSAGE);
								}
								return this.buildPartialAnswer(MEDIUM_RISK_MESSAGE);
						default:
							if (request.yearsOfService < 1) {
								return this.buildRejectedAnswer(TRIAL_PERIOD_MESSAGE);
							}
							return this.buildRejectedAnswer();
				}
		}

		private buildRejectedAnswer(explanation: string = "") : AllocationDecision {
				return {
						result: "rejected",
						approvedBudget: new Decimal(0),
						explanation,
				}
		}

		private buildApprovedAnswer(requestedBudget: Decimal, explanation: string = "") : AllocationDecision {
				return {
						result: "approved",
						approvedBudget: requestedBudget,
						explanation
				};
		}

		private buildPartialAnswer(explanation: string = "") : AllocationDecision {
				return {
						result: "partial",
						approvedBudget: MAX_BUDGET_FOR_MEDIUM_RISK,
						explanation,
				};
		}
}
