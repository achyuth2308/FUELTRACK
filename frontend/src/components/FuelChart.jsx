import { calculateAverageFuel } from '../utils/fuelUtils';
import { formatDateTime } from '../utils/dateUtils';

export default function FuelChart({ events = [] }) {
  const maxValue = Math.max(...events.map((item) => Number(item.fuel_level || 0)), 100);
  const average = calculateAverageFuel(events);

  return (
    <div className="card">
      <div className="card-row">
        <h3>Fuel readings</h3>
        <span>Avg: {average} L</span>
      </div>
      <div className="fuel-bars">
        {events.slice(0, 10).reverse().map((event) => {
          const value = Number(event.fuel_level || 0);
          const height = Math.max(10, Math.round((value / maxValue) * 140));
          return (
            <div key={event.id} className="bar-wrapper">
              <div className="bar" style={{ height: `${height}px` }} title={`${value} L`} />
              <span className="bar-label">{value}</span>
              <small>{formatDateTime(event.recorded_at)}</small>
            </div>
          );
        })}
      </div>
    </div>
  );
}
