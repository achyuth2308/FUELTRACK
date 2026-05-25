function isValidCoordinate(latitude, longitude) {
  return Number.isFinite(Number(latitude)) && Number(latitude) >= -90 && Number(latitude) <= 90 && Number.isFinite(Number(longitude)) && Number(longitude) >= -180 && Number(longitude) <= 180;
}

function convertDmToDecimal(dmValue, hemisphere) {
  const raw = String(dmValue || '').trim();
  if (!raw || !raw.includes('.')) return null;

  const degreeDigits = ['N', 'S'].includes(String(hemisphere || '').toUpperCase()) ? 2 : 3;
  const degrees = Number(raw.slice(0, degreeDigits));
  const minutes = Number(raw.slice(degreeDigits));

  if (Number.isNaN(degrees) || Number.isNaN(minutes)) {
    return null;
  }

  let decimal = degrees + minutes / 60;
  if (['S', 'W'].includes(String(hemisphere || '').toUpperCase())) {
    decimal *= -1;
  }

  return Number(decimal.toFixed(7));
}

module.exports = {
  isValidCoordinate,
  convertDmToDecimal
};