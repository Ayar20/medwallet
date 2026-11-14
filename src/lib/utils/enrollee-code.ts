/**
 * Generates an enrollee code following format e.g. "DWSA-884-921"
 */
export function generateEnrolleeCode(): string {
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const prefix = Array.from({ length: 4 }, () => letters[Math.floor(Math.random() * letters.length)]).join("");
  const n1 = Math.floor(100 + Math.random() * 900);
  const n2 = Math.floor(100 + Math.random() * 900);
  return `${prefix}-${n1}-${n2}`;
}
