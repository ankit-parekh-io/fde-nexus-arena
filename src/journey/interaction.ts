// Pure input guards shared by the UI and regression tests.
export function isActiveAnswer(shown: number, finished: boolean, index: number, option: number, optionCount: number): boolean {
  return !finished && index === shown - 1 && Number.isInteger(option) && option >= 0 && option < optionCount;
}

export function keyboardAnswerIndex(key: string, optionCount: number): number | null {
  if (!/^[1-9]$/.test(key)) return null;
  const index = Number(key) - 1;
  return index < optionCount ? index : null;
}
