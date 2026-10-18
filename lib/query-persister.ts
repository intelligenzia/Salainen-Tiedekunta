/**
 * React Query offline persistence configuration
 * Web uses localStorage, native uses in-memory caching only
 */

import { Platform } from 'react-native';

/**
 * Storage abstraction for web localStorage
 */
const webStorage = {
  getItem: (key: string) => localStorage.getItem(key),
  setItem: (key: string, value: string) => localStorage.setItem(key, value),
  removeItem: (key: string) => localStorage.removeItem(key),
};

/**
 * Create a simple persister for web only
 * React Query's built-in caching handles native well enough
 */
export const queryPersister = Platform.OS === 'web'
  ? {
      persistClient: (client: unknown) => {
        try {
          webStorage.setItem('@react_query_cache', JSON.stringify(client));
        } catch {
          // Ignore storage errors
        }
      },
      restoreClient: () => {
        try {
          const data = webStorage.getItem('@react_query_cache');
          return data ? JSON.parse(data) : undefined;
        } catch {
          return undefined;
        }
      },
      removeClient: () => {
        try {
          webStorage.removeItem('@react_query_cache');
        } catch {
          // Ignore storage errors
        }
      },
    }
  : undefined;

/**
 * Configuration for query persistence
 */
export const persistOptions = {
  maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
  buster: '',
  dehydrateOptions: {
    shouldDehydrateQuery: (query: { state: { status: string } }) => {
      return query.state.status === 'success';
    },
  },
};
