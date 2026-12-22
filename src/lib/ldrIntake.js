import { extractMapCoordinates, safeExternalUrl } from './mapLocation.js';

export const LDR_INTAKE_DEFAULTS = {
  ldrEnabled: false,
  ldrOriginCity: '', ldrOriginCountry: '',
  ldrDestinationCity: '', ldrDestinationCountry: '',
  ldrOriginCoordinates: '', ldrDestinationCoordinates: '',
};
const text = value => typeof value === 'string' ? value.trim() : '';
const keys = Object.keys(LDR_INTAKE_DEFAULTS).filter(key => key !== 'ldrEnabled');

export function normalizeLdrIntake(data = {}) {
  const enabled = data.ldrEnabled === true;
  return { ldrEnabled: enabled, ...Object.fromEntries(keys.map(key => [key, enabled ? text(data[key]) : ''])) };
}

export function getLdrIntakeError(data = {}, locale = 'id') {
  if (data.ldrEnabled !== true) return '';
  const en = locale === 'en';
  for (const key of keys) {
    if (data[key] != null && typeof data[key] !== 'string') return en ? 'Please enter location details as text.' : 'Isi detail lokasi dalam bentuk teks.';
    if (text(data[key]).length > (key.endsWith('Coordinates') ? 2048 : 120)) return en ? 'Location details are too long. Please shorten them.' : 'Detail lokasi terlalu panjang. Mohon ringkas kembali.';
  }
  const request = normalizeLdrIntake(data);
  if (!request.ldrOriginCity && !request.ldrOriginCountry) return en ? 'Enter your city or country for the LDR map.' : 'Isi kota atau negara kamu untuk peta LDR.';
  if (!request.ldrDestinationCity && !request.ldrDestinationCountry) return en ? "Enter the recipient's city or country for the LDR map." : 'Isi kota atau negara penerima untuk peta LDR.';
  for (const key of ['ldrOriginCoordinates', 'ldrDestinationCoordinates']) {
    if (request[key] && !safeExternalUrl(request[key]) && !extractMapCoordinates(request[key])) return en ? 'Use a valid http/https Maps link, or leave it empty.' : 'Gunakan link Maps http/https yang valid, atau kosongkan.';
  }
  return '';
}

export function formatLdrLocation(data, side, fallback = '-') {
  const city = text(data?.[`ldr${side}City`]);
  const country = text(data?.[`ldr${side}Country`]);
  return city && city.toLowerCase() === country.toLowerCase() ? city : [city, country].filter(Boolean).join(', ') || fallback;
}

// Apply only explicitly supplied intake fields. Legacy orders must not turn off
// an existing LDR gift; a changed location must not inherit an old confirmed pin.
export function applyLdrIntake(existing, order) {
  if (!Object.hasOwn(order, 'ldrEnabled')) return {};
  if (order.ldrEnabled !== true) return { ldrEnabled: false };
  const next = normalizeLdrIntake(order);
  let changed = false;
  for (const side of ['Origin', 'Destination']) {
    const locationChanged = ['City', 'Country'].some(field => text(existing[`ldr${side}${field}`]) !== next[`ldr${side}${field}`]);
    const key = `ldr${side}Coordinates`;
    if (!next[key] && !locationChanged) next[key] = text(existing[key]);
    if (locationChanged || next[key] !== text(existing[key])) changed = true;
  }
  return { ...next, ...(changed ? { ldrDistanceKm: '' } : {}) };
}
