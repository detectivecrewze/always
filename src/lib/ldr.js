// Optional, additive fields: missing ldrEnabled means existing gifts stay unchanged.
export const LDR_DEFAULTS = {
  ldrPreTitle: 'a little map of us',
  ldrTitle1: 'Ada Jarak,',
  ldrTitle2: 'Ada Kita',
  ldrOriginCity: '',
  ldrOriginCountry: '',
  ldrDestinationCity: '',
  ldrDestinationCountry: '',
  ldrDistanceKm: '',
  ldrOriginCoordinates: '',
  ldrDestinationCoordinates: '',
  ldrMessage: 'Beda tempat, tapi kamu tetap dekat. Di sela hari yang sibuk, selalu ada cerita yang ingin aku bagi sama kamu. Sampai nanti kita bisa ketemu lagi, biar rindu ini jadi cara lain buat saling menjaga.',
  ldrFootnote: 'Jauh di peta, dekat di hati.',
};

export function getLdrDistance(data) {
  const raw = data.ldrDistanceKm;
  if ((typeof raw !== 'string' && typeof raw !== 'number') || String(raw).trim() === '') return null;
  const distance = Number(raw);
  // No inferred distance: only show a manually confirmed value with both cities.
  if (!data.ldrOriginCity?.trim() || !data.ldrDestinationCity?.trim()) return null;
  return Number.isFinite(distance) && distance > 0 ? distance : null;
}

export function getLdrLocale(data) {
  return data?.ldrLocale === 'en' ? 'en' : 'id';
}

export function getLdrVehicle(data) {
  return data?.ldrVehicle === 'bus' ? 'bus' : 'plane';
}

export function getLdrMapZoom(data) {
  return data?.ldrMapZoom === 'closeup' ? 'closeup' : 'normal';
}
