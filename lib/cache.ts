type CacheEntry = {
  value: unknown;
  freshUntil: number;
  staleUntil: number;
};

type GlobalWithReadCache = typeof globalThis & {
  __cdcReadCache?: Map<string, CacheEntry>;
  __cdcReadPending?: Map<string, Promise<unknown>>;
};

type CachedReadOptions = {
  /** Durée pendant laquelle la valeur est servie sans aucune requête. */
  freshSeconds: number;
  /** Durée pendant laquelle une valeur périmée reste servie pendant son rafraîchissement. */
  staleSeconds: number;
};

function cacheStore(): Map<string, CacheEntry> {
  const globalCache = globalThis as GlobalWithReadCache;
  globalCache.__cdcReadCache ??= new Map();
  return globalCache.__cdcReadCache;
}

function pendingLoads(): Map<string, Promise<unknown>> {
  const globalCache = globalThis as GlobalWithReadCache;
  globalCache.__cdcReadPending ??= new Map();
  return globalCache.__cdcReadPending;
}

/**
 * Lecture avec cache mémoire : la valeur connue est renvoyée tout de suite,
 * puis rafraîchie en arrière-plan une fois périmée.
 */
export async function cachedRead<T>(key: string, options: CachedReadOptions, load: () => Promise<T>): Promise<T> {
  const store = cacheStore();
  const pending = pendingLoads();
  const now = Date.now();
  const entry = store.get(key);

  if (entry && now < entry.freshUntil) return entry.value as T;

  const refresh = (): Promise<T> => {
    const inFlight = pending.get(key) as Promise<T> | undefined;
    if (inFlight) return inFlight;
    const promise = load()
      .then((value) => {
        const loadedAt = Date.now();
        store.set(key, {
          value,
          freshUntil: loadedAt + options.freshSeconds * 1000,
          staleUntil: loadedAt + options.staleSeconds * 1000,
        });
        return value;
      })
      .finally(() => {
        pending.delete(key);
      });
    pending.set(key, promise);
    return promise;
  };

  if (entry && now < entry.staleUntil) {
    void refresh().catch(() => undefined);
    return entry.value as T;
  }
  return refresh();
}

/** Supprime du cache toutes les entrées dont la clé commence par ce préfixe. */
export function invalidateCache(prefix: string): void {
  const store = cacheStore();
  for (const key of Array.from(store.keys())) {
    if (key.startsWith(prefix)) store.delete(key);
  }
}
