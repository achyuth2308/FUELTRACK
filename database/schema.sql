CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(180) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS vehicles (
  id SERIAL PRIMARY KEY,
  registration_number VARCHAR(50) UNIQUE NOT NULL,
  device_imei VARCHAR(30) UNIQUE NOT NULL,
  name VARCHAR(120) NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS gps_points (
  id BIGSERIAL PRIMARY KEY,
  vehicle_id INTEGER NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  latitude NUMERIC(10, 7) NOT NULL,
  longitude NUMERIC(10, 7) NOT NULL,
  speed NUMERIC(10, 2) NOT NULL DEFAULT 0,
  heading NUMERIC(10, 2) NOT NULL DEFAULT 0,
  recorded_at TIMESTAMP NOT NULL DEFAULT NOW(),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_gps_vehicle_recorded_at ON gps_points(vehicle_id, recorded_at DESC);

CREATE TABLE IF NOT EXISTS fuel_events (
  id BIGSERIAL PRIMARY KEY,
  vehicle_id INTEGER NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  fuel_level NUMERIC(10, 2) NOT NULL,
  delta_litres NUMERIC(10, 2) NOT NULL DEFAULT 0,
  event_type VARCHAR(50) NOT NULL DEFAULT 'reading',
  recorded_at TIMESTAMP NOT NULL DEFAULT NOW(),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_fuel_vehicle_recorded_at ON fuel_events(vehicle_id, recorded_at DESC);

CREATE TABLE IF NOT EXISTS alerts (
  id BIGSERIAL PRIMARY KEY,
  vehicle_id INTEGER NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  alert_type VARCHAR(80) NOT NULL,
  message TEXT NOT NULL,
  severity VARCHAR(20) NOT NULL DEFAULT 'medium',
  recorded_at TIMESTAMP NOT NULL DEFAULT NOW(),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_alerts_vehicle_recorded_at ON alerts(vehicle_id, recorded_at DESC);

CREATE TABLE IF NOT EXISTS raw_packets (
  id BIGSERIAL PRIMARY KEY,
  vehicle_id INTEGER REFERENCES vehicles(id) ON DELETE SET NULL,
  device_imei VARCHAR(30) NOT NULL,
  packet_type VARCHAR(50) NOT NULL,
  protocol_header VARCHAR(10),
  packet_hash VARCHAR(64) NOT NULL UNIQUE,
  raw_payload TEXT,
  parsed_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  processing_status VARCHAR(30) NOT NULL DEFAULT 'received',
  error_message TEXT,
  duplicate_count INTEGER NOT NULL DEFAULT 0,
  recorded_at TIMESTAMP,
  received_at TIMESTAMP NOT NULL DEFAULT NOW(),
  last_duplicate_at TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_raw_packets_device_recorded_at ON raw_packets(device_imei, recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_raw_packets_received_at ON raw_packets(received_at DESC);

CREATE TABLE IF NOT EXISTS vehicle_latest_state (
  vehicle_id INTEGER PRIMARY KEY REFERENCES vehicles(id) ON DELETE CASCADE,
  device_imei VARCHAR(30) NOT NULL,
  last_seen_at TIMESTAMP NOT NULL DEFAULT NOW(),
  last_packet_recorded_at TIMESTAMP,
  last_packet_type VARCHAR(50),
  latitude NUMERIC(10, 7),
  longitude NUMERIC(10, 7),
  speed NUMERIC(10, 2),
  heading NUMERIC(10, 2),
  fuel_level NUMERIC(10, 2),
  ignition BOOLEAN,
  satellites INTEGER,
  gsm_signal INTEGER,
  main_power_voltage NUMERIC(10, 2),
  main_battery_status INTEGER,
  engine_status INTEGER,
  live_history_status VARCHAR(5),
  last_alert_type VARCHAR(80),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);


CREATE TABLE IF NOT EXISTS device_commands (
  id BIGSERIAL PRIMARY KEY,
  vehicle_id INTEGER NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  device_imei VARCHAR(30) NOT NULL,
  command_type VARCHAR(60) NOT NULL,
  command_text TEXT,
  command_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  status VARCHAR(30) NOT NULL DEFAULT 'queued',
  requested_by INTEGER,
  requested_at TIMESTAMP NOT NULL DEFAULT NOW(),
  sent_at TIMESTAMP,
  acknowledged_at TIMESTAMP,
  response_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  error_message TEXT
);

CREATE INDEX IF NOT EXISTS idx_device_commands_vehicle_requested_at ON device_commands(vehicle_id, requested_at DESC);
CREATE INDEX IF NOT EXISTS idx_device_commands_status_requested_at ON device_commands(status, requested_at DESC);