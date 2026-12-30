// A heartbeat is sent every two minutes only while the page is visible and active.
// A long gap starts a new interval: it must never count time spent away.
export function creditedSeconds(previous: Date | null, now: Date): number {
  if (!previous) return 0;
  const seconds = Math.floor((now.getTime() - previous.getTime()) / 1000);
  return seconds > 0 && seconds <= 180 ? seconds : 0;
}
export function presenceAward(remainder: number, elapsed: number, multiplier: number) {
  const total = remainder + elapsed;
  return { xp: Math.floor(total / 600) * multiplier, remainder: total % 600 };
}
