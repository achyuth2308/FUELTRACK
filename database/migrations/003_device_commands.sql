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