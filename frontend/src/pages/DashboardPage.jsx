import { useEffect, useMemo, useState } from 'react';
import { vehicleApi } from '../api/vehicleApi';
import { telemetryApi } from '../api/telemetryApi';
import LiveMap from '../components/LiveMap';
import AlertTable from '../components/AlertTable';
import VehicleStatePanel from '../components/VehicleStatePanel';
import { useSocket } from '../hooks/useSocket';

export default function DashboardPage() {
  const [vehicles, setVehicles] = useState([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [latestState, setLatestState] = useState(null);
  const [latestTelemetry, setLatestTelemetry] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    async function loadVehicles() {
      setLoading(true);
      try {
        const vehiclesRes = await vehicleApi.list();
        const list = vehiclesRes.data.data;
        setVehicles(list);
        if (list.length && !selectedVehicleId) {
          setSelectedVehicleId(String(list[0].id));
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }

    loadVehicles();
  }, []);

  async function loadVehicleData(vehicleId) {
    if (!vehicleId) return;

    setRefreshing(true);
    try {
      const [stateRes, telemetryRes, alertsRes] = await Promise.all([
        telemetryApi.state(vehicleId),
        telemetryApi.latest(vehicleId),
        telemetryApi.alerts(vehicleId)
      ]);

      setLatestState(stateRes.data.data);
      setLatestTelemetry(telemetryRes.data.data);
      setAlerts(alertsRes.data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setRefreshing(false);
    }
  }

  useEffect(() => {
    if (selectedVehicleId) {
      loadVehicleData(selectedVehicleId);
    }
  }, [selectedVehicleId]);

  const liveSocketPoint = useSocket(selectedVehicleId);

  const selectedVehicle = useMemo(
    () => vehicles.find((vehicle) => String(vehicle.id) === String(selectedVehicleId)) || null,
    [vehicles, selectedVehicleId]
  );

  const mergedState = useMemo(() => {
    const stateMetadata = latestState?.metadata || {};
    const latestTelemetryMetadata = latestTelemetry?.metadata || {};
    const liveMetadata = liveSocketPoint?.metadata || {};

    return {
      ...(latestState || {}),
      latitude: liveSocketPoint?.latitude ?? latestState?.latitude ?? latestTelemetry?.latitude,
      longitude: liveSocketPoint?.longitude ?? latestState?.longitude ?? latestTelemetry?.longitude,
      speed: liveSocketPoint?.speed ?? latestState?.speed ?? latestTelemetry?.speed ?? 0,
      heading: liveSocketPoint?.heading ?? latestState?.heading ?? latestTelemetry?.heading ?? 0,
      fuel_level: latestState?.fuel_level ?? latestTelemetryMetadata.fuelLevel ?? null,
      ignition: latestState?.ignition ?? latestTelemetryMetadata.ignition ?? null,
      satellites: latestState?.satellites ?? latestTelemetryMetadata.satellites ?? null,
      gsm_signal: latestState?.gsm_signal ?? latestTelemetryMetadata.gsmSignal ?? null,
      main_power_voltage: latestState?.main_power_voltage ?? latestTelemetryMetadata.mainPowerVoltage ?? null,
      main_battery_status: latestState?.main_battery_status ?? latestTelemetryMetadata.mainBatteryStatus ?? null,
      engine_status: latestState?.engine_status ?? latestTelemetryMetadata.engineStatus ?? null,
      live_history_status: latestState?.live_history_status ?? latestTelemetryMetadata.liveHistoryStatus ?? null,
      last_packet_recorded_at:
        liveSocketPoint?.recorded_at ||
        liveSocketPoint?.recordedAt ||
        latestState?.last_packet_recorded_at ||
        latestTelemetry?.recorded_at ||
        latestTelemetry?.recordedAt,
      last_seen_at: liveSocketPoint ? new Date().toISOString() : latestState?.last_seen_at,
      last_packet_type: liveSocketPoint ? 'GPS' : latestState?.last_packet_type,
      metadata: {
        ...stateMetadata,
        ...latestTelemetryMetadata,
        ...liveMetadata
      }
    };
  }, [latestState, latestTelemetry, liveSocketPoint]);

  const onlineLabel = (() => {
    if (!mergedState?.last_seen_at) return 'Offline';
    const ageMs = Date.now() - new Date(mergedState.last_seen_at).getTime();
    return ageMs <= 120000 ? 'Online' : ageMs <= 600000 ? 'Idle' : 'Offline';
  })();

  return (
    <div className="stack">
      <div className="card dashboard-toolbar">
        <div>
          <h2 className="page-title">Live Fleet Command Center</h2>
          <p className="helper-text">Monitor one selected vehicle with live map, packet state, and alerts.</p>
        </div>

        <div className="dashboard-toolbar-actions">
          <select
            className="vehicle-selector"
            value={selectedVehicleId}
            onChange={(event) => setSelectedVehicleId(event.target.value)}
            disabled={!vehicles.length}
          >
            {vehicles.map((vehicle) => (
              <option key={vehicle.id} value={vehicle.id}>
                {vehicle.name} • {vehicle.registration_number}
              </option>
            ))}
          </select>
          <button className="secondary-btn" onClick={() => loadVehicleData(selectedVehicleId)} disabled={!selectedVehicleId || refreshing}>
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>

      <div className="metrics-grid">
        <div className="metric-card">
          <span>Total Vehicles</span>
          <strong>{vehicles.length}</strong>
        </div>
        <div className="metric-card">
          <span>Selected Vehicle</span>
          <strong>{selectedVehicle?.registration_number || '—'}</strong>
        </div>
        <div className="metric-card">
          <span>Connection State</span>
          <strong>{loading ? 'Loading' : onlineLabel}</strong>
        </div>
      </div>

      <div className="dashboard-live-grid">
        <LiveMap point={mergedState} vehicleName={selectedVehicle?.name} />
        <VehicleStatePanel vehicle={selectedVehicle} state={mergedState} alertCount={alerts.length} />
      </div>

      <AlertTable alerts={alerts} />
    </div>
  );
}