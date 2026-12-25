import type { AddressSuggestionsType } from '../features/common/types/geocoder';

import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getAddressSuggestions } from '../utils/geocoder';
import { useAddressSuggestions } from './useAddressSuggestions';

vi.mock('../utils/geocoder', () => ({
  getAddressSuggestions: vi.fn(),
  getAddressDetailsFromText: vi.fn(),
}));

const DELAY = 700;
const list = (text: string) => [{ text }] as AddressSuggestionsType[];

/** Replies to the geocoder requests, in order, for the test to send when it wants. */
let replies: ((suggestions: AddressSuggestionsType[]) => void)[];

const setup = () =>
  renderHook(
    ({ country }) =>
      useAddressSuggestions({ country, onAddressResolved: vi.fn() }),
    { initialProps: { country: 'DE' } }
  );

const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
const reply = (index: number, suggestions: AddressSuggestionsType[]) =>
  act(async () => replies[index](suggestions));

describe('useAddressSuggestions', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    replies = [];
    vi.mocked(getAddressSuggestions)
      .mockReset()
      .mockImplementation(
        () => new Promise((resolve) => void replies.push(resolve))
      );
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows the suggestions for the current input', async () => {
    const { result } = setup();
    act(() => result.current.handleInputChange('Hauptstr'));
    await wait(DELAY);
    await reply(0, list('Hauptstr. 1, Berlin'));

    expect(getAddressSuggestions).toHaveBeenCalledWith('Hauptstr', 'DE');
    expect(result.current.suggestions).toEqual(list('Hauptstr. 1, Berlin'));
  });

  it('ignores a reply that arrives after the input was deleted', async () => {
    const { result } = setup();
    act(() => result.current.handleInputChange('Hauptstr'));
    await wait(DELAY);
    act(() => result.current.handleInputChange(''));
    await wait(DELAY);
    await reply(0, list('Hauptstr. 1, Berlin'));

    expect(result.current.suggestions).toEqual([]);
  });

  it('clears the list, and ignores a pending reply, as soon as the input is deleted', async () => {
    const { result } = setup();
    act(() => result.current.handleInputChange('Hauptstr'));
    await wait(DELAY);
    await reply(0, list('Hauptstr. 1, Berlin'));
    act(() => result.current.handleInputChange('Hauptstra'));
    await wait(DELAY);

    act(() => result.current.handleInputChange(' '));
    expect(result.current.suggestions).toEqual([]);
    await reply(1, list('Hauptstrasse 2, Berlin'));
    expect(result.current.suggestions).toEqual([]);
  });

  it('ignores a reply for the previous text', async () => {
    const { result } = setup();
    act(() => result.current.handleInputChange('Hauptstr'));
    await wait(DELAY);
    act(() => result.current.handleInputChange('Bahnhofstr'));
    await reply(0, list('Hauptstr. 1, Berlin'));
    expect(result.current.suggestions).toEqual([]);

    await wait(DELAY);
    await reply(1, list('Bahnhofstr. 1, Berlin'));
    expect(result.current.suggestions).toEqual(list('Bahnhofstr. 1, Berlin'));
  });

  it('keeps a pending reply when the same text is reported again', async () => {
    const { result } = setup();
    act(() => result.current.handleInputChange('Hauptstr'));
    await wait(DELAY);
    act(() => result.current.handleInputChange('Hauptstr'));
    await reply(0, list('Hauptstr. 1, Berlin'));

    expect(result.current.suggestions).toEqual(list('Hauptstr. 1, Berlin'));
  });

  it('searches again when the country changes', async () => {
    const { result, rerender } = setup();
    act(() => result.current.handleInputChange('Hauptstr'));
    await wait(DELAY);
    await reply(0, list('Hauptstr. 1, Berlin'));

    rerender({ country: 'AT' });
    expect(result.current.suggestions).toEqual([]);

    await wait(DELAY);
    await reply(1, list('Hauptstr. 1, Wien'));
    expect(getAddressSuggestions).toHaveBeenLastCalledWith('Hauptstr', 'AT');
    expect(result.current.suggestions).toEqual(list('Hauptstr. 1, Wien'));
  });

  it('ignores a reply for the previous country', async () => {
    const { result, rerender } = setup();
    act(() => result.current.handleInputChange('Hauptstr'));
    await wait(DELAY);
    rerender({ country: 'AT' });
    await reply(0, list('Hauptstr. 1, Berlin'));

    expect(result.current.suggestions).toEqual([]);
  });

  it('does not search when the country changes and the input is empty', async () => {
    const { rerender } = setup();
    rerender({ country: 'AT' });
    await wait(DELAY);

    expect(getAddressSuggestions).not.toHaveBeenCalled();
  });
});
