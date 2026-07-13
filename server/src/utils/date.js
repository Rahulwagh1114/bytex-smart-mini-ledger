export function monthRange(month) {
  const [year, monthNumber] = month.split("-").map(Number);
  const start = `${year}-${String(monthNumber).padStart(2, "0")}-01`;
  const next = new Date(Date.UTC(year, monthNumber, 1));
  const endExclusive = next.toISOString().slice(0, 10);
  return { start, endExclusive };
}

export function currentMonth() {
  return new Date().toISOString().slice(0, 7);
}
