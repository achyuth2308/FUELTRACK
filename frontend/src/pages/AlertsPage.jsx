import { useEffect, useState } from 'react';
import { telemetryApi } from '../api/telemetryApi';
import AlertTable from '../components/AlertTable';

export default function AlertsPage() {
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    telemetryApi.alerts()
      .then((response) => setAlerts(response.data.data))
      .catch(console.error);
  }, []);

  return <AlertTable alerts={alerts} />;
}
