import { formatDateTime } from '../utils/dateUtils';

export default function TelemetryHistoryTable({ points = [] }) {
    return (
        <div className="card">
            <div className="card-row">
                <h3>Recent Telemetry</h3>
                <span className="helper-text">Latest GPS packets</span>
            </div>
            <div className="table-wrapper">
                <table>
                    <thead>
                        <tr>
                            <th>Time</th>
                            <th>Latitude</th>
                            <th>Longitude</th>
                            <th>Speed</th>
                            <th>Heading</th>
                        </tr>
                    </thead>
                    <tbody>
                        {points.length ? points.map((point) => (
                            <tr key={point.id}>
                                <td>{formatDateTime(point.recorded_at)}</td>
                                <td>{point.latitude}</td>
                                <td>{point.longitude}</td>
                                <td>{point.speed}</td>
                                <td>{point.heading}</td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan="5">No telemetry history available.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}