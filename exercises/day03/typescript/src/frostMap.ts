/**
 * The frost map the Frost Golem reads every night, to know where the Great Frost needs refreezing.
 *
 * The survey comes in one row per string: 'X' is a crack, '.' is solid frost. On the map, a crack stays an 'X'
 * and every block of solid frost shows how many of its eight neighbours are cracked. Rows are separated by '\n'.
 */
export function render(frost: readonly string[]): string {
  let map = '';
  for (let y = 0; y < frost.length; y++) {
    map += processRow(frost, y);
    if (y < frost.length - 1) {
      map += '\n';
    }
  }
  return map;
}

function processRow(frost: readonly string[], y: number): string {
	let row = '';
	for (let x = 0; x < frost[y].length; x++) {
		row += processCase(frost, x, y);
	}
	return row;
}

function processCase(frost: readonly string[], x: number, y: number): string {
	if (frost[y][x] === 'X') {
		return 'X';
	}

	return '' + countCracks(frost, x, y);
}

function countCracks(frost: readonly string[], x: number, y: number): number {
	let cracks = 0;
	for (let dy = -1; dy <= 1; dy++) {
		for (let dx = -1; dx <= 1; dx++) {
			cracks += countCase(frost, x, y, dx, dy);
		}
	}
	return cracks;
}

function countCase(frost: readonly string[], x: number, y: number, dx: number, dy: number): number {
	const ny = y + dy;
	const nx = x + dx;
	if ((dy !== 0 || dx !== 0) && (ny >= 0 && ny < frost.length && nx >= 0 && nx < frost[ny].length && frost[ny][nx] === 'X')) {
		return 1;
	}

	return 0;
}
