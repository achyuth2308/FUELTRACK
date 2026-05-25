import { useEffect, useState } from 'react';
import { vehicleApi } from '../api/vehicleApi';
import { fuelApi } from '../api/fuelApi';
import FuelChart from '../components/FuelChart';

export default function FuelPage() {
  const [vehicles, setVehicles] = useState([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [events, setEvents] = useState([]);

  useEffect(() => {
    async function init() {
      const response = await vehicleApi.list();
      const list = response.data.data;
      setVehicles(list);
      if (list.length) {
        setSelectedVehicleId(String(list[0].id));
      }
    }
    init().catch(console.error);
  }, []);

  useEffect(() => {
    if (!selectedVehicleId) return;
    fuelApi.byVehicle(selectedVehicleId)
      .then((response) => setEvents(response.data.data))
      .catch(console.error);
  }, [selectedVehicleId]);

  return (
    <div className="stack">
      <div className="card card-row">
        <div>
          <h3>Fuel analytics</h3>
          <p>Inspect fuel level readings per vehicle.</p>
        </div>
        <select value={selectedVehicleId} onChange={(e) => setSelectedVehicleId(e.target.value)}>
          {vehicles.map((vehicle) => (
            <option key={vehicle.id} value={vehicle.id}>{vehicle.name}</option>
          ))}
        </select>
      </div>
      <FuelChart events={events} />
    </div>
  );
}
