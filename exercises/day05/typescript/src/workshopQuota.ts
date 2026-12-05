import type { Adjustment } from "./adjustment";

export function workshopsUnderQuota(adjustments: Adjustment[]): string[] {
  const under = underQuota(adjustments);

  return sortAlphabetically(under);
}

function underQuota(adjustments: Adjustment[]): string[] {

	const under: string[] = [];
  for (const a of uniqueWorkshops(adjustments)) {
		if (a.units < 50) {
		 	under.push(a.workshop);
		}
	}
	return under;
}

function uniqueWorkshops(adjustments: Adjustment[]) :Adjustment[] {
	return adjustments.reduce((acc, current) => {
		const exist = acc.find(a => a.workshop === current.workshop);

		if (exist){
			exist.units += current.units;
			return acc;
		}

		acc.push(current);
		return acc;
	}, []);
}

function sortAlphabetically(array: string[]): string[] {
	return array.sort();
}
