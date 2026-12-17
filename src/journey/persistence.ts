export type PersistenceSample = { operation: "load" | "write"; ok: boolean; ms: number };

export function createPersistenceSession<T>(
  read: () => { value: T; recovered: boolean },
  write: (value: T) => void,
  fresh: () => T,
  notify: (message: string) => void,
  observe: (sample: PersistenceSample) => void,
  clock: () => number
) {
  let readFailed = false;
  function attempt<V>(operation: PersistenceSample["operation"], action: () => V): { ok: true; value: V } | { ok: false } {
    const started = clock();
    let value: V;
    try { value = action(); }
    catch {
      observe({ operation, ok: false, ms: clock() - started });
      return { ok: false };
    }
    observe({ operation, ok: true, ms: clock() - started });
    return { ok: true, value };
  }
  return {
    load() {
      const result = attempt("load", read);
      if (!result.ok) {
        readFailed = true;
        notify("Saved progress could not be read. Progress will not be saved this session. Restore browser storage and reload.");
        return fresh();
      }
      notify(result.value.recovered ? "An unreadable save was backed up. A new journey has started." : "");
      return result.value.value;
    },
    save(value: T) {
      if (readFailed) return false;
      const result = attempt("write", () => write(value));
      notify(result.ok ? "" : "Progress could not be saved. Keep this tab open; the next change will retry.");
      return result.ok;
    }
  };
}
