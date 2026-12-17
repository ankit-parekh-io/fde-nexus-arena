import { describe, expect, it } from "vitest";
import { createPersistenceSession, type PersistenceSample } from "../src/journey/persistence.ts";

describe("persistence session", () => {
  function setup() {
    let stored = 1, denied = false, quota = false, recovered = false, time = 0;
    const notices: string[] = [], samples: PersistenceSample[] = [];
    let writes = 0;
    const session = createPersistenceSession(
      () => { if (denied) throw Error("denied"); return { value: stored, recovered }; },
      value => { writes++; if (quota) throw Error("quota"); stored = value; },
      () => 0, message => notices.push(message), sample => samples.push(sample), () => ++time
    );
    return { session, notices, samples, deny: () => { denied = true; }, quota: (value: boolean) => { quota = value; }, recover: () => { recovered = true; }, stored: () => stored, writes: () => writes };
  }
  it("reports full operation duration and preserves values", () => {
    const t = setup(); expect(t.session.load()).toBe(1); expect(t.session.save(2)).toBe(true);
    expect(t.stored()).toBe(2);
    expect(t.samples).toEqual([{ operation: "load", ok: true, ms: 1 }, { operation: "write", ok: true, ms: 1 }]);
  });
  it("does not overwrite an unreadable existing save", () => {
    const t = setup(); t.deny(); expect(t.session.load()).toBe(0);
    expect(t.session.save(3)).toBe(false); expect(t.writes()).toBe(0); expect(t.stored()).toBe(1);
    expect(t.notices.at(-1)).toContain("reload");
  });
  it("reports quota failure and retries on next change", () => {
    const t = setup(); t.session.load(); t.quota(true);
    expect(t.session.save(2)).toBe(false); expect(t.stored()).toBe(1); expect(t.notices.at(-1)).toContain("retry");
    t.quota(false); expect(t.session.save(3)).toBe(true); expect(t.stored()).toBe(3); expect(t.notices.at(-1)).toBe("");
  });
  it("reports successful corrupt backup recovery", () => {
    const t = setup(); t.recover(); t.session.load(); expect(t.notices.at(-1)).toContain("backed up");
  });
});
