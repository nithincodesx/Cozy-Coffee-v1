export function formatDistance(kilometers: number) {
  if (kilometers < 1) {
    return `${Math.round(kilometers * 1000)} m`;
  }

  return `${kilometers.toFixed(1)} km`;
}
