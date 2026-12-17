// DOM-independent tab ordering; an unfocusable checkpoint can anchor the next tab.
export function nextModalTabIndex(count: number, current: number, reverse: boolean, preceding = 0): number | null {
  if (!Number.isInteger(count) || count < 1) return null;
  if (Number.isInteger(current) && current >= 0 && current < count) {
    return (current + (reverse ? -1 : 1) + count) % count;
  }
  const before = Number.isInteger(preceding) && preceding >= 0 && preceding <= count ? preceding : 0;
  return (before + (reverse ? -1 : 0) + count) % count;
}
