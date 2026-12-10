import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Forecast } from '../src/forecast.ts';
import { SleighDispatcher, MAX_LOAD_KG, MIN_REINDEER } from '../src/sleighDispatcher.ts';
import type { DepartureBoard } from '../src/departureBoard.ts';
import type { FlightControl } from '../src/flightControl.ts';
import type { WeatherStation } from '../src/weatherStation.ts';

describe('Sleigh dispatcher', () => {
  const weather = { forecastFor: vi.fn<WeatherStation['forecastFor']>() };
  const control = { clear: vi.fn<FlightControl['clear']>() };
  const board = { announce: vi.fn<DepartureBoard['announce']>() };
  const dispatcher = new SleighDispatcher(weather, control, board);

  beforeEach(() => {
    vi.resetAllMocks();
    weather.forecastFor.mockReturnValue(Forecast.clear());
    control.clear.mockReturnValue(true);
  });

  it('dispatches a ready sleigh and announces it', () => {
    const sleigh = { callSign: 'RUDOLPH-1', loadKg: 300, reindeer: 9, route: 'NORTH_ATLANTIC' } as const;

    expect(dispatcher.dispatch(sleigh)).toBe(true);

    expect(weather.forecastFor).toHaveBeenCalled();
    expect(control.clear).toHaveBeenCalled();
    expect(board.announce).toHaveBeenCalled();
  });

	it('do not announce nor dispatch when control is not cleared', () => {
		control.clear.mockReturnValue(false);
    const sleigh = { callSign: 'RUDOLPH-1', loadKg: 300, reindeer: 9, route: 'NORTH_ATLANTIC' } as const;

    expect(dispatcher.dispatch(sleigh)).toBe(false);

    expect(weather.forecastFor).toHaveBeenCalled();
    expect(control.clear).toHaveBeenCalled();
    expect(board.announce).not.toHaveBeenCalled();
  });

	it('dispatches a max load sleigh', () => {
		const sleigh = { callSign: 'RUDOLPH-1', loadKg: MAX_LOAD_KG, reindeer: 9, route: 'NORTH_ATLANTIC' } as const;

		expect(dispatcher.dispatch(sleigh)).toBe(true);
	});

  it('grounds an overloaded sleigh', () => {
    const sleigh = { callSign: 'DASHER-2', loadKg: 5_000, reindeer: 9, route: 'NORTH_ATLANTIC' } as const;

    expect(dispatcher.dispatch(sleigh)).toBe(false);

    expect(board.announce).not.toHaveBeenCalled();
  });

  it('grounds a sleigh in a storm', () => {
    weather.forecastFor.mockReturnValue(Forecast.storm());
    const sleigh = { callSign: 'COMET-3', loadKg: 300, reindeer: 9, route: 'ARCTIC_CIRCLE' } as const;

    expect(dispatcher.dispatch(sleigh)).toBe(false);

    expect(board.announce).not.toHaveBeenCalled();
  });

  it('flies through fog', () => {
    weather.forecastFor.mockReturnValue(Forecast.fog());
    const sleigh = { callSign: 'VIXEN-4', loadKg: 300, reindeer: MIN_REINDEER + 1, route: 'SOUTH_PACIFIC' } as const;

    expect(dispatcher.dispatch(sleigh)).toBe(true);

    expect(board.announce).toHaveBeenCalled();
  });

  it('do not fly through fog with minimal number of reindeer', () => {
    weather.forecastFor.mockReturnValue(Forecast.fog());
    const sleigh = { callSign: 'VIXEN-4', loadKg: 300, reindeer: MIN_REINDEER, route: 'SOUTH_PACIFIC' } as const;

    expect(dispatcher.dispatch(sleigh)).toBe(false);
  });

  it('do not fly with less than the minimal number of reindeer', () => {
    const sleigh = { callSign: 'VIXEN-4', loadKg: 300, reindeer: MIN_REINDEER - 1, route: 'SOUTH_PACIFIC' } as const;

    expect(dispatcher.dispatch(sleigh)).toBe(false);
  });

  it('grounds a sleigh short of reindeer', () => {
    const sleigh = { callSign: 'CUPID-5', loadKg: 300, reindeer: 3, route: 'NORTH_ATLANTIC' } as const;

    expect(dispatcher.dispatch(sleigh)).toBe(false);

    expect(board.announce).not.toHaveBeenCalled();
  });
});
