/** Einfacher localStorage-Ersatz für Tests; `broken` simuliert gesperrten Speicher (privates Fenster, Quota). */
export function installStorage({ broken = false }: { broken?: boolean } = {}): void {
  const data = new Map<string, string>();
  const fail = () => {
    throw new Error("SecurityError: storage disabled");
  };
  (globalThis as { localStorage?: unknown }).localStorage = broken
    ? { getItem: fail, setItem: fail, removeItem: fail, clear: fail }
    : {
        getItem: (k: string) => (data.has(k) ? data.get(k)! : null),
        setItem: (k: string, v: string) => void data.set(k, String(v)),
        removeItem: (k: string) => void data.delete(k),
        clear: () => data.clear(),
      };
}
