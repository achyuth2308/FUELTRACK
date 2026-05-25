export function calculateAverageFuel(events = []) {
  if (!events.length) return 0;
  const total = events.reduce((sum, event) => sum + Number(event.fuel_level || event.fuelLevel || 0), 0);
  return Number((total / events.length).toFixed(2));
}
