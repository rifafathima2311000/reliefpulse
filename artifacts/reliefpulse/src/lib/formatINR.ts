export function formatINR(amount: number): string {
  if (amount >= 10_00_00_000) {
    return `₹${(amount / 10_00_00_000).toFixed(2)} Cr`;
  }
  if (amount >= 1_00_000) {
    return `₹${(amount / 1_00_000).toFixed(2)} L`;
  }
  const s = Math.floor(amount).toString();
  if (s.length <= 3) return `₹${s}`;
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3);
  const restFormatted = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `₹${restFormatted},${last3}`;
}

export function formatINRFull(amount: number): string {
  const s = Math.floor(amount).toString();
  if (s.length <= 3) return `₹${s}`;
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3);
  const restFormatted = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `₹${restFormatted},${last3}`;
}
