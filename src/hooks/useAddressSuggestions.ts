import type {
  AddressSuggestionsType,
  ResolvedAddress,
} from '../features/common/types/geocoder';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  getAddressDetailsFromText,
  getAddressSuggestions,
} from '../utils/geocoder';
import { useDebouncedEffect } from '../utils/useDebouncedEffect';

interface UseAddressSuggestionsProps {
  /** Country code used to scope geocoder results. */
  country: string;
  /** Called with the resolved address parts after a suggestion is picked. */
  onAddressResolved: (address: ResolvedAddress) => void;
  /** Delay before a suggestion request is issued, in ms. */
  debounceDelay?: number;
}

interface UseAddressSuggestionsResult {
  /** Suggestions for the latest debounced input, to feed an autocomplete. */
  suggestions: AddressSuggestionsType[];
  /** Report the current input text; schedules a debounced suggestion fetch. */
  handleInputChange: (value: string) => void;
  /** Resolve a picked suggestion into address parts and clear the list. */
  selectSuggestion: (value: string) => Promise<void>;
  /** Drop the current suggestions and any pending search, e.g. when a form is reset. */
  clearSuggestions: () => void;
}

const DEFAULT_DEBOUNCE_DELAY = 700;

/**
 * Owns the geocoder wiring shared by every address autocomplete: a debounced suggestion fetch, a request-ID race guard so a slow response cannot overwrite a newer one, and resolving a picked suggestion into address parts.
 */
export const useAddressSuggestions = ({
  country,
  onAddressResolved,
  debounceDelay = DEFAULT_DEBOUNCE_DELAY,
}: UseAddressSuggestionsProps): UseAddressSuggestionsResult => {
  const [inputValue, setInputValue] = useState('');
  const [suggestions, setSuggestions] = useState<AddressSuggestionsType[]>([]);
  const latestRequestIdRef = useRef(0);

  const clearSuggestions = useCallback(() => {
    // Ignore any reply already on its way, so it cannot bring back an old list.
    latestRequestIdRef.current++;
    // Cancel a debounced search that has not started yet.
    setInputValue('');
    setSuggestions([]);
  }, []);

  const fetchSuggestions = useCallback(
    async (value: string) => {
      // Bump request ID to track the latest API call
      latestRequestIdRef.current++;
      const currentRequestId = latestRequestIdRef.current;
      // `getAddressSuggestions` logs and swallows its own failures, resolving to an empty list, so there is nothing here left to catch.
      const results = await getAddressSuggestions(value, country);
      // Only update if this is still the latest request
      if (currentRequestId === latestRequestIdRef.current) {
        setSuggestions(results);
      }
    },
    [country]
  );

  useDebouncedEffect(
    () => {
      const trimmedInput = inputValue.trim();

      // `handleInputChange` has already cleared the suggestions
      if (trimmedInput === '') return;

      // `getAddressSuggestions` skips the API call for inputs of 3 characters or fewer and resolves to an empty list.
      fetchSuggestions(trimmedInput);
    },
    debounceDelay,
    [inputValue, country]
  );

  useEffect(() => {
    // Ignore any reply already on its way: it is for the previous text or country.
    latestRequestIdRef.current++;
  }, [inputValue, country]);

  useEffect(() => {
    // The list is for the previous country.
    setSuggestions([]);
  }, [country]);

  const handleInputChange = useCallback(
    (value: string) => {
      if (value.trim() === '') {
        // Don't wait for the debounce, or a reply on its way would bring back an old list.
        clearSuggestions();
        return;
      }
      setInputValue(value);
    },
    [clearSuggestions]
  );

  const selectSuggestion = useCallback(
    async (value: string) => {
      clearSuggestions();
      // `getAddressDetailsFromText` logs and swallows its own failures, resolving to `null`, so there is nothing here left to catch.
      const details = await getAddressDetailsFromText(value);
      if (details) {
        onAddressResolved(details);
      }
    },
    [onAddressResolved, clearSuggestions]
  );

  return {
    suggestions,
    handleInputChange,
    selectSuggestion,
    clearSuggestions,
  };
};
