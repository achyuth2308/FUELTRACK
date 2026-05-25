import { Link } from 'react-router-dom';

export default function VehicleCard({ vehicle }) {
  return (
    <div className="card vehicle-card">
      <div className="card-row">
        <h3>{vehicle.name}</h3>
        <span className={`badge ${vehicle.status}`}>{vehicle.status}</span>
      </div>
      <p><strong>Reg:</strong> {vehicle.registration_number}</p>
      <p><strong>IMEI:</strong> {vehicle.device_imei}</p>
      <div className="vehicle-card-actions">
        <Link className="secondary-btn card-link-btn" to={`/vehicles/${vehicle.id}`}>
          Open Detail
        </Link>
      </div>
    </div>
  );
}