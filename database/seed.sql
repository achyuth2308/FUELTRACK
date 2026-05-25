INSERT INTO users (name, email, password_hash)
VALUES ('FuelTracks Admin', 'admin@fueltracks.local', 'plain:password123')
ON CONFLICT (email) DO NOTHING;

INSERT INTO vehicles (registration_number, device_imei, name, status)
VALUES ('KA01AB1234', '123456789012345', 'Fuel Test Vehicle', 'active')
ON CONFLICT (device_imei) DO NOTHING;

INSERT INTO vehicles (registration_number, device_imei, name, status)
VALUES ('TS01BST001', '867322035109198', 'BST Test Vehicle', 'active')
ON CONFLICT (device_imei) DO NOTHING;

INSERT INTO gps_points (vehicle_id, latitude, longitude, speed, heading, recorded_at, metadata)
SELECT id, 12.9716000, 77.5946000, 38, 180, NOW(), '{}'::jsonb
FROM vehicles
WHERE device_imei = '123456789012345'
LIMIT 1;

INSERT INTO fuel_events (vehicle_id, fuel_level, delta_litres, event_type, recorded_at, metadata)
SELECT id, 72.5, -1.2, 'reading', NOW(), '{}'::jsonb
FROM vehicles
WHERE device_imei = '123456789012345'
LIMIT 1;

INSERT INTO alerts (vehicle_id, alert_type, message, severity, recorded_at, metadata)
SELECT id, 'LOW_FUEL', 'Fuel level crossed low threshold', 'high', NOW(), '{}'::jsonb
FROM vehicles
WHERE device_imei = '123456789012345'
LIMIT 1;