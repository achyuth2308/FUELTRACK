import { useEffect, useState } from 'react';
import { vehicleApi } from '../api/vehicleApi';
import VehicleCard from '../components/VehicleCard';

export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState([]);
  const [form, setForm] = useState({ registrationNumber: '', deviceImei: '', name: '' });

  async function loadVehicles() {
    const response = await vehicleApi.list();
    setVehicles(response.data.data);
  }

  useEffect(() => {
    loadVehicles().catch(console.error);
  }, []);

  async function handleCreate(event) {
    event.preventDefault();
    await vehicleApi.create(form);
    setForm({ registrationNumber: '', deviceImei: '', name: '' });
    await loadVehicles();
  }

  return (
    <div className="stack">
      <form className="card form-grid" onSubmit={handleCreate}>
        <h3>Add vehicle</h3>
        <input placeholder="Registration number" value={form.registrationNumber} onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })} required />
        <input placeholder="Device IMEI" value={form.deviceImei} onChange={(e) => setForm({ ...form, deviceImei: e.target.value })} required />
        <input placeholder="Vehicle name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <button className="primary-btn">Create Vehicle</button>
      </form>
      <div className="grid three-col">
        {vehicles.map((vehicle) => <VehicleCard key={vehicle.id} vehicle={vehicle} />)}
      </div>
    </div>
  );
}
