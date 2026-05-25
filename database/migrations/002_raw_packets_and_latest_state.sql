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