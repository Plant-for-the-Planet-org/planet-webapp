import type { Tenant } from '@planet-sdk/common/build/types/tenant';

import getsessionId from './apiRequests/getSessionId';
import countriesData from '../utils/countryCurrency/countriesData.json';
import { useCurrencyStore } from '../stores/currencyStore';
import { getStoredCurrencyCode } from './countryCurrency/getStoredCurrencyCode';

export async function storeConfig(tenantConfig: Tenant) {
  const { resolveGeoCurrencyCode } = useCurrencyStore.getState();
  // On a first visit the project pages wait for this request, so cap the wait. Not `AbortSignal.timeout`: it needs Safari 16, and we support Safari 13.
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch(`${process.env.CONFIG_URL}`, {
      headers: {
        'tenant-key': `${tenantConfig?.id}`,
        'X-SESSION-ID': await getsessionId(),
      },
      signal: controller.signal,
    });
    const config = await res.json();
    localStorage.setItem('config', JSON.stringify(config));
    const countryCode = localStorage.getItem('countryCode');
    const found = countriesData.some(
      (arrayCountry) =>
        arrayCountry.countryCode?.toUpperCase() === config.country.toUpperCase()
    );
    if (!countryCode || !found) {
      if (found) {
        localStorage.setItem('countryCode', config.country);
      } else {
        localStorage.setItem('countryCode', 'DE');
      }
    }

    // Piggyback on this same fetch for the geo-detected currency rather than firing a second request.
    // Only used when nothing is stored yet; a stored or explicitly selected currency always takes precedence.
    if (!localStorage.getItem('currencyCode') && config.currency) {
      localStorage.setItem('currencyCode', config.currency);
    }
    // Read back from storage: the geo currency on a first visit, or the visitor's saved one. If this ever runs before `initializeCurrencyCode`, a returning visitor still gets their own currency, not the EUR placeholder. A retired geo code such as HRK is swapped and saved here.
    resolveGeoCurrencyCode(getStoredCurrencyCode());
  } catch (err) {
    console.log(`Something went wrong: ${err}`);
    // Any failure, including the session lookup before the fetch starts, must still unblock currency-dependent requests. A `.catch` on the fetch would miss that one.
    resolveGeoCurrencyCode(null);
  } finally {
    clearTimeout(timeoutId);
  }
}

export function getStoredConfig(key: string) {
  let storedConfig;
  if (typeof Storage !== 'undefined') {
    const jsonConfig = localStorage.getItem('config');
    if (jsonConfig) {
      storedConfig = JSON.parse(jsonConfig);
      if (storedConfig) {
        switch (key) {
          case 'clientIp':
            if (storedConfig.clientIp) {
              return storedConfig.clientIp;
            } else {
              return null;
            }
          case 'country':
            if (storedConfig.country) {
              return storedConfig.country;
            } else {
              return null;
            }
          case 'currency':
            if (storedConfig.currency) {
              return storedConfig.currency;
            } else {
              return null;
            }
          case 'loc':
            if (storedConfig.loc) {
              return storedConfig.loc;
            } else {
              return null;
            }
          default:
            return null;
        }
      }
    } else {
      return null;
    }
  }
  return null;
}
