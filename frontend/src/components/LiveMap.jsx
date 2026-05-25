import { useEffect, useMemo, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { formatDateTime } from '../utils/dateUtils';

const DEFAULT_CENTER = [20.5937, 78.9629];

function hasCoordinates(point) {
  return Number.isFinite(Number(point?.latitude)) && Number.isFinite(Number(point?.longitude));
}

export default function LiveMap({ point, vehicleName = 'Tracked vehicle' }) {
  const mapElementRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);
  const circleRef = useRef(null);

  const coordinates = useMemo(() => {
    if (hasCoordinates(point)) {
      return [Number(point.latitude), Number(point.longitude)];
    }
    return DEFAULT_CENTER;
  }, [point]);

  useEffect(() => {
    if (!mapElementRef.current || mapInstanceRef.current) {
      return undefined;
    }

    const map = L.map(mapElementRef.current, {
      zoomControl: true,
      attributionControl: true
    }).setView(coordinates, hasCoordinates(point) ? 14 : 5);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    const marker = L.marker(coordinates, {
      icon: L.divIcon({
        className: 'live-marker-wrapper',
        html: '<span class="live-marker-dot"></span>',
        iconSize: [22, 22],
        iconAnchor: [11, 11]
      })
    }).addTo(map);

    const circle = L.circle(coordinates, {
      radius: 120,
      color: '#38bdf8',
      weight: 1,
      fillColor: '#38bdf8',
      fillOpacity: 0.15
    }).addTo(map);

    mapInstanceRef.current = map;
    markerRef.current = marker;
    circleRef.current = circle;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markerRef.current = null;
      circleRef.current = null;
    };
  }, [coordinates, point]);

  useEffect(() => {
    if (!mapInstanceRef.current || !markerRef.current || !circleRef.current) {
      return;
    }

    markerRef.current.setLatLng(coordinates);
    circleRef.current.setLatLng(coordinates);
    circleRef.current.setRadius(hasCoordinates(point) ? 120 : 0);

    const popupLines = [
      `<strong>${vehicleName}</strong>`,
      `Lat: ${hasCoordinates(point) ? Number(point.latitude).toFixed(6) : '—'}`,
      `Lng: ${hasCoordinates(point) ? Number(point.longitude).toFixed(6) : '—'}`,
      `Updated: ${formatDateTime(point?.last_packet_recorded_at || point?.recorded_at || point?.recordedAt)}`
    ];

    markerRef.current.bindPopup(popupLines.join('<br/>'));

    if (hasCoordinates(point)) {
      mapInstanceRef.current.setView(coordinates, Math.max(mapInstanceRef.current.getZoom(), 14), {
        animate: true
      });
    }
  }, [coordinates, point, vehicleName]);

  return (
    <div className="card stack">
      <div className="card-row">
        <div>
          <h3>Live Location</h3>
          <p className="helper-text">OpenStreetMap view for realtime tracking</p>
        </div>
        <span className={`badge ${hasCoordinates(point) ? 'live' : 'idle'}`}>
          {hasCoordinates(point) ? 'GPS Locked' : 'Waiting for GPS'}
        </span>
      </div>

      <div className="live-map-shell">
        <div ref={mapElementRef} className="leaflet-map" />
        {!hasCoordinates(point) ? (
          <div className="map-placeholder">
            Waiting for location coordinates from the device.
          </div>
        ) : null}
      </div>

      <div className="map-meta-grid">
        <div>
          <span className="state-summary-label">Latitude</span>
          <strong>{hasCoordinates(point) ? Number(point.latitude).toFixed(6) : '—'}</strong>
        </div>
        <div>
          <span className="state-summary-label">Longitude</span>
          <strong>{hasCoordinates(point) ? Number(point.longitude).toFixed(6) : '—'}</strong>
        </div>
        <div>
          <span className="state-summary-label">Speed</span>
          <strong>{point?.speed ?? 0} km/h</strong>
        </div>
        <div>
          <span className="state-summary-label">Updated</span>
          <strong>{formatDateTime(point?.last_packet_recorded_at || point?.recorded_at || point?.recordedAt)}</strong>
        </div>
      </div>
    </div>
  );
}