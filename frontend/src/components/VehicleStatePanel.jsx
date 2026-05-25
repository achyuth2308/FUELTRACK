import { formatDateTime } from '../utils/dateUtils';

function getOnlineStatus(lastSeenAt) {
    if (!lastSeenAt) {
        return { label: 'Offline', className: 'offline' };
    }

    const ageMs = Date.now() - new Date(lastSeenAt).getTime();
    const ageMinutes = ageMs / 60000;

    if (ageMinutes <= 2) {
        return { label: 'Online', className: 'online' };
    }

    if (ageMinutes <= 10) {
        return { label: 'Idle', className: 'idle' };
    }

    return { label: 'Offline', className: 'offline' };
}

function valueOrDash(value, suffix = '') {
    if (value === undefined || value === null || value === '') {
        return '—';
    }

    if (typeof value === 'number') {
        return `${value}${suffix}`;
    }

    return `${value}${suffix}`;
}

export default function VehicleStatePanel({ vehicle, state, alertCount = 0 }) {
    const metadata = state?.metadata || {};
    const onlineStatus = getOnlineStatus(state?.last_seen_at || state?.lastSeenAt);

    const cards = [
        {
            label: 'Ignition',
            value: state?.ignition === true ? 'ON' : state?.ignition === false ? 'OFF' : '—',
            helper: 'Digital input 1'
        },
        {
            label: 'Fuel Level',
            value: valueOrDash(state?.fuel_level ?? metadata.fuelLevel, ' L'),
            helper: 'Latest fuel state'
        },
        {
            label: 'Speed',
            value: valueOrDash(state?.speed, ' km/h'),
            helper: 'Current speed'
        },
        {
            label: 'Satellites',
            value: valueOrDash(state?.satellites ?? metadata.satellites),
            helper: 'GPS lock quality'
        },
        {
            label: 'GSM Signal',
            value: valueOrDash(state?.gsm_signal ?? metadata.gsmSignal),
            helper: 'Network strength'
        },
        {
            label: 'Main Power',
            value: valueOrDash(state?.main_power_voltage ?? metadata.mainPowerVoltage, ' V'),
            helper: 'Vehicle power voltage'
        },
        {
            label: 'Packet Mode',
            value: valueOrDash(state?.live_history_status ?? metadata.liveHistoryStatus),
            helper: 'L = live, H = history'
        },
        {
            label: 'Last Alert',
            value: valueOrDash(state?.last_alert_type ?? metadata.alertType),
            helper: `${alertCount} alert(s) loaded`
        }
    ];

    return (
        <div className="card stack">
            <div className="card-row">
                <div>
                    <h3>{vehicle?.name || 'Vehicle state'}</h3>
                    <p className="helper-text">{vehicle?.registration_number || 'Select a vehicle to monitor live telemetry'}</p>
                </div>
                <span className={`badge ${onlineStatus.className}`}>{onlineStatus.label}</span>
            </div>

            <div className="state-summary">
                <div>
                    <span className="state-summary-label">Last Seen</span>
                    <strong>{formatDateTime(state?.last_seen_at || state?.lastSeenAt)}</strong>
                </div>
                <div>
                    <span className="state-summary-label">Packet Time</span>
                    <strong>{formatDateTime(state?.last_packet_recorded_at || state?.recorded_at || state?.recordedAt)}</strong>
                </div>
                <div>
                    <span className="state-summary-label">Packet Type</span>
                    <strong>{state?.last_packet_type || state?.packetType || 'GPS'}</strong>
                </div>
                <div>
                    <span className="state-summary-label">IMEI</span>
                    <strong>{vehicle?.device_imei || state?.device_imei || '—'}</strong>
                </div>
            </div>

            <div className="state-grid">
                {cards.map((card) => (
                    <div key={card.label} className="state-tile">
                        <span className="state-label">{card.label}</span>
                        <strong className="state-value">{card.value}</strong>
                        <small className="state-sub">{card.helper}</small>
                    </div>
                ))}
            </div>
        </div>
    );
}