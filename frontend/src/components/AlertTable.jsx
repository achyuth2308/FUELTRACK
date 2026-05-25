import { formatDateTime } from '../utils/dateUtils';

export default function AlertTable({ alerts = [] }) {
  return (
    <div className="card">
      <h3>Recent alerts</h3>
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Vehicle ID</th>
              <th>Type</th>
              <th>Severity</th>
              <th>Message</th>
              <th>Time</th>
            </tr>
          </thead>
          <tbody>
            {alerts.length ? alerts.map((alert) => (
              <tr key={alert.id}>
                <td>{alert.vehicle_id}</td>
                <td>{alert.alert_type}</td>
                <td><span className={`badge ${alert.severity}`}>{alert.severity}</span></td>
                <td>{alert.message}</td>
                <td>{formatDateTime(alert.recorded_at)}</td>
              </tr>
            )) : (
              <tr>
                <td colSpan="5">No alerts found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
