const { BST_HEADERS, PACKET_TYPES } = require('../constants/protocolConstants');
const { convertDmToDecimal } = require('../utils/gpsUtils');

function parseBstTimestamp(rawDate = '', rawTime = '') {
    const valueDate = String(rawDate || '').trim();
    const valueTime = String(rawTime || '').trim();

    if (!/^\d{6}$/.test(valueDate) || !/^\d{6}$/.test(valueTime)) {
        return new Date().toISOString();
    }

    const day = Number(valueDate.slice(0, 2));
    const month = Number(valueDate.slice(2, 4));
    const yearPart = Number(valueDate.slice(4, 6));
    const hours = Number(valueTime.slice(0, 2));
    const minutes = Number(valueTime.slice(2, 4));
    const seconds = Number(valueTime.slice(4, 6));
    const fullYear = yearPart >= 70 ? 1900 + yearPart : 2000 + yearPart;

    return new Date(Date.UTC(fullYear, month - 1, day, hours, minutes, seconds)).toISOString();
}

function normalizeAlertMessage(message = '') {
    const normalized = String(message || '').trim().toUpperCase();

    const map = {
        'IGNITION ON': 'IGNITION_ON',
        'IGNITION OFF': 'IGNITION_OFF',
        'MAIN BATTERY CONNECTED': 'MAIN_BATTERY_CONNECTED',
        'MAIN BATTERY DISCONNECTED': 'MAIN_BATTERY_DISCONNECTED',
        'BATTERY LOW': 'BATTERY_LOW',
        'VTS BOX CLOSE': 'BOX_CLOSE',
        'VTS BOX OPEN': 'BOX_OPEN'
    };

    return map[normalized] || normalized.replace(/\s+/g, '_') || 'GENERIC';
}

function cleanFooter(value = '') {
    return String(value || '').replace(/#$/, '').trim();
}

function parseDataPacket(parts = [], meta = {}) {
    const [
        header,
        deviceImei,
        gpsValidity,
        rawDate,
        rawTime,
        latitudeDm,
        latitudeDirection,
        longitudeDm,
        longitudeDirection,
        speed,
        odometer,
        direction,
        satellites,
        gsmSignal,
        mainBatteryStatus,
        ignition,
        digitalInput2,
        digitalInput3,
        engineStatus,
        analogInput1,
        fuelLevel,
        mainPowerVoltage,
        liveHistoryStatus
    ] = parts;

    return {
        ...meta,
        protocolHeader: header,
        type: PACKET_TYPES.GPS,
        deviceImei,
        gpsValidity,
        recordedAt: parseBstTimestamp(rawDate, rawTime),
        rawDate,
        rawTime,
        latitude: convertDmToDecimal(latitudeDm, latitudeDirection),
        longitude: convertDmToDecimal(longitudeDm, longitudeDirection),
        latitudeDm,
        latitudeDirection,
        longitudeDm,
        longitudeDirection,
        speed: Number(speed || 0),
        heading: Number(direction || 0),
        odometer: Number(odometer || 0),
        satellites: Number(satellites || 0),
        gsmSignal: Number(gsmSignal || 0),
        mainBatteryStatus: Number(mainBatteryStatus || 0),
        ignition: Number(ignition || 0) === 1,
        digitalInput2: Number(digitalInput2 || 0),
        digitalInput3: Number(digitalInput3 || 0),
        engineStatus: Number(engineStatus || 0),
        analogInput1: Number(analogInput1 || 0),
        fuelLevel: Number(fuelLevel || 0),
        mainPowerVoltage: Number(cleanFooter(mainPowerVoltage) || 0),
        liveHistoryStatus: cleanFooter(liveHistoryStatus || 'L'),
        eventType: 'reading'
    };
}

function parseAlertPacket(parts = [], meta = {}) {
    const [
        header,
        deviceImei,
        rawDate,
        rawTime,
        latitudeDm,
        latitudeDirection,
        longitudeDm,
        longitudeDirection,
        ...messageParts
    ] = parts;

    const message = cleanFooter(messageParts.join(','));

    return {
        ...meta,
        protocolHeader: header,
        type: PACKET_TYPES.ALERT,
        deviceImei,
        recordedAt: parseBstTimestamp(rawDate, rawTime),
        rawDate,
        rawTime,
        latitude: convertDmToDecimal(latitudeDm, latitudeDirection),
        longitude: convertDmToDecimal(longitudeDm, longitudeDirection),
        latitudeDm,
        latitudeDirection,
        longitudeDm,
        longitudeDirection,
        alertType: normalizeAlertMessage(message),
        message
    };
}

function parseBstAsciiPacket(payload, meta = {}) {
    const cleaned = cleanFooter(payload);
    const parts = cleaned.split(',').map((part) => part.trim());
    const header = parts[0];

    if (header === BST_HEADERS.DATA) {
        return parseDataPacket(parts, meta);
    }

    if (header === BST_HEADERS.ALERT) {
        return parseAlertPacket(parts, meta);
    }

    return {
        ...meta,
        type: 'UNKNOWN',
        rawPayload: payload
    };
}

module.exports = {
    parseBstAsciiPacket,
    parseBstTimestamp,
    normalizeAlertMessage
};