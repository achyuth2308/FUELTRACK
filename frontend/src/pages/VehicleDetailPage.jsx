import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { vehicleApi } from '../api/vehicleApi';
import { telemetryApi } from '../api/telemetryApi';
import { fuelApi } from '../api/fuelApi';
import { commandApi } from '../api/commandApi';
import LiveMap from '../components/LiveMap';
import VehicleStatePanel from '../components/VehicleStatePanel';
import FuelChart from '../components/FuelChart';
import AlertTable from '../components/AlertTable';
import TelemetryHistoryTable from '../components/TelemetryHistoryTable';
import CommandCenter from '../components/CommandCenter';
import { useSocket } from '../hooks/useSocket';

export default function VehicleDetailPage() {
    const { id } = useParams();
    const [vehicle, setVehicle] = useState(null);
    const [latestState, setLatestState] = useState(null);
    const [latestTelemetry, setLatestTelemetry] = useState(null);
    const [history, setHistory] = useState([]);
    const [fuelEvents, setFuelEvents] = useState([]);
    const [alerts, setAlerts] = useState([]);
    const [commandPresets, setCommandPresets] = useState([]);
    const [commands, setCommands] = useState([]);
    const [loading, setLoading] = useState(true);

    const socketPoint = useSocket(id);

    const loadVehicleDetail = useCallback(async () => {
        setLoading(true);
        try {
            const [
                vehicleRes,
                stateRes,
                latestRes,
                historyRes,
                fuelRes,
                alertsRes,
                presetsRes,
                commandsRes
            ] = await Promise.all([
                vehicleApi.getById(id),
                telemetryApi.state(id),
                telemetryApi.latest(id),
                telemetryApi.history(id),
                fuelApi.byVehicle(id),
                telemetryApi.alerts(id),
                commandApi.presets(),
                commandApi.listByVehicle(id)
            ]);

            setVehicle(vehicleRes.data.data);
            setLatestState(stateRes.data.data);
            setLatestTelemetry(latestRes.data.data);
            setHistory(historyRes.data.data || []);
            setFuelEvents(fuelRes.data.data || []);
            setAlerts(alertsRes.data.data || []);
            setCommandPresets(presetsRes.data.data || []);
            setCommands(commandsRes.data.data || []);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        loadVehicleDetail();
    }, [loadVehicleDetail]);

    async function handleQueueCommand(payload) {
        const response = await commandApi.queue(id, payload);
        setCommands((current) => [response.data.data, ...current]);
        return response.data.data;
    }

    const mergedState = useMemo(() => {
        const stateMetadata = latestState?.metadata || {};
        const latestTelemetryMetadata = latestTelemetry?.metadata || {};
        const socketMetadata = socketPoint?.metadata || {};

        return {
            ...(latestState || {}),
            latitude: socketPoint?.latitude ?? latestState?.latitude ?? latestTelemetry?.latitude,
            longitude: socketPoint?.longitude ?? latestState?.longitude ?? latestTelemetry?.longitude,
            speed: socketPoint?.speed ?? latestState?.speed ?? latestTelemetry?.speed ?? 0,
            heading: socketPoint?.heading ?? latestState?.heading ?? latestTelemetry?.heading ?? 0,
            fuel_level: latestState?.fuel_level ?? latestTelemetryMetadata.fuelLevel ?? fuelEvents[0]?.fuel_level ?? null,
            ignition: latestState?.ignition ?? latestTelemetryMetadata.ignition ?? null,
            satellites: latestState?.satellites ?? latestTelemetryMetadata.satellites ?? null,
            gsm_signal: latestState?.gsm_signal ?? latestTelemetryMetadata.gsmSignal ?? null,
            main_power_voltage: latestState?.main_power_voltage ?? latestTelemetryMetadata.mainPowerVoltage ?? null,
            last_packet_recorded_at:
                socketPoint?.recorded_at ||
                socketPoint?.recordedAt ||
                latestState?.last_packet_recorded_at ||
                latestTelemetry?.recorded_at ||
                latestTelemetry?.recordedAt,
            last_seen_at: socketPoint ? new Date().toISOString() : latestState?.last_seen_at,
            metadata: {
                ...stateMetadata,
                ...latestTelemetryMetadata,
                ...socketMetadata
            }
        };
    }, [latestState, latestTelemetry, socketPoint, fuelEvents]);

    return (
        <div className="stack">
            <div className="card detail-hero">
                <div>
                    <Link to="/vehicles" className="back-link">← Back to vehicles</Link>
                    <h2 className="page-title">{vehicle?.name || 'Vehicle Detail'}</h2>
                    <p className="helper-text">
                        {vehicle?.registration_number || 'Loading registration'} • {vehicle?.device_imei || 'Loading IMEI'}
                    </p>
                </div>
                <button className="secondary-btn" onClick={loadVehicleDetail} disabled={loading}>
                    {loading ? 'Refreshing...' : 'Refresh Vehicle'}
                </button>
            </div>

            <div className="dashboard-live-grid">
                <LiveMap point={mergedState} vehicleName={vehicle?.name} />
                <VehicleStatePanel vehicle={vehicle} state={mergedState} alertCount={alerts.length} />
            </div>

            <CommandCenter
                presets={commandPresets}
                commands={commands}
                vehicleName={vehicle?.name}
                onQueueCommand={handleQueueCommand}
            />

            <div className="grid two-col">
                <TelemetryHistoryTable points={history.slice(0, 20)} />
                <FuelChart events={fuelEvents.slice(0, 12)} />
            </div>

            <AlertTable alerts={alerts} />
        </div>
    );
}