export const WHEEL_THRESHOLD = 20000;
export const WHEEL_PRIZES = [
  { id: "hotel", label: "Hôtel et restaurant", weight: 1 },
  { id: "surprise", label: "Surprise à choisir ensemble", weight: 2 },
  { id: "calin", label: "Moment de détente", weight: 5 },
  { id: "bisou", label: "Pause à deux", weight: 7 },
  { id: "bouffe3", label: "Restaurant en équipe", weight: 12 },
  { id: "moto", label: "Balade à moto", weight: 15 },
  { id: "cafe", label: "Un café", weight: 15 },
  { id: "uno", label: "Une partie de Uno", weight: 15 },
  { id: "paye", label: "Prime à valider", weight: 20 },
] as const;
export const TOTAL_WEIGHT = WHEEL_PRIZES.reduce((sum, p) => sum + p.weight, 0);
export function selectPrize(ticket: number) {
  if (!Number.isInteger(ticket) || ticket < 0 || ticket >= TOTAL_WEIGHT) throw new RangeError("Invalid ticket");
  let end = 0;
  for (const prize of WHEEL_PRIZES) { end += prize.weight; if (ticket < end) return prize; }
  throw new Error("Invalid wheel configuration");
}
export function wheelSeason(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit" }).formatToParts(date);
  return `${parts.find(p => p.type === "year")!.value}-${parts.find(p => p.type === "month")!.value}`;
}
export function prizeRotation(id: string) {
  let start = 0;
  for (const p of WHEEL_PRIZES) {
    if (p.id === id) return (360 - (start + p.weight / 2) / TOTAL_WEIGHT * 360) % 360;
    start += p.weight;
  }
  throw new Error("Unknown prize");
}
