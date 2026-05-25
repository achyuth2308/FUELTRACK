function mergeDefinedMetadata(existingMetadata = {}, source = {}, keys = []) {
    const base =
        existingMetadata &&
            typeof existingMetadata === 'object' &&
            !Array.isArray(existingMetadata)
            ? { ...existingMetadata }
            : {};

    for (const key of keys) {
        if (source[key] !== undefined && source[key] !== null && source[key] !== '') {
            base[key] = source[key];
        }
    }

    return base;
}

const COMMON_PROTOCOL_KEYS = [
    'protocolHeader',
    'protocolFormat',
    'checksumHex',
    'checksumValid',
    'checksumMode',
    'rawPayload',
    'rawDate',
    'rawTime'
];

const POSITION_KEYS = [
    'gpsValidity',
    'latitude',
    'longitude',
    'latitudeDm',
    'latitudeDirection',
    'longitudeDm',
    'longitudeDirection'
];

const DEVICE_STATE_KEYS = [
    'odometer',
    'satellites',
    'gsmSignal',
    'mainBatteryStatus',
    'ignition',
    'digitalInput2',
    'digitalInput3',
    'engineStatus',
    'analogInput1',
    'mainPowerVoltage',
    'liveHistoryStatus'
];

function buildTelemetryMetadata(payload = {}) {
    return mergeDefinedMetadata(
        payload.metadata,
        payload,
        [...COMMON_PROTOCOL_KEYS, ...POSITION_KEYS, ...DEVICE_STATE_KEYS]
    );
}

function buildFuelMetadata(payload = {}) {
    return mergeDefinedMetadata(
        payload.metadata,
        payload,
        [...COMMON_PROTOCOL_KEYS, ...POSITION_KEYS, ...DEVICE_STATE_KEYS, 'fuelLevel', 'deltaLitres', 'eventType']
    );
}

function buildAlertMetadata(payload = {}) {
    return mergeDefinedMetadata(
        payload.metadata,
        payload,
        [...COMMON_PROTOCOL_KEYS, ...POSITION_KEYS, 'alertType']
    );
}

module.exports = {
    buildTelemetryMetadata,
    buildFuelMetadata,
    buildAlertMetadata
};