import { extractMapCoordinates } from './mapLocation.js';

export const MAP_WIDTH = 600;
export const MAP_HEIGHT = 340;
const wrap = longitude => ((longitude + 180) % 360 + 360) % 360 - 180;

export function getLdrMap(data, worldView = false) {
  const origin = extractMapCoordinates(data.ldrOriginCoordinates);
  const destination = extractMapCoordinates(data.ldrDestinationCoordinates);
  let centerLongitude = 0;
  let centerLatitude = 0;
  let width = 360;
  if (!worldView && origin && destination) {
    const delta = wrap(destination.longitude - origin.longitude);
    centerLongitude = origin.longitude + delta / 2;
    centerLatitude = (origin.latitude + destination.latitude) / 2;
    const closeup = data?.ldrMapZoom === 'closeup';
    const minWidth = closeup ? 2.6 : 18;
    const padding = closeup ? 3.4 : 1.8;
    width = Math.min(
      360,
      Math.max(
        minWidth,
        Math.abs(delta) * padding,
        Math.abs(destination.latitude - origin.latitude) * padding * MAP_WIDTH / MAP_HEIGHT
      )
    );
  }
  const height = width * MAP_HEIGHT / MAP_WIDTH;
  const west = centerLongitude - width / 2;
  const north = centerLatitude + height / 2;
  const projectRaw = (longitude, latitude) => ({ x: (longitude - west) / width * MAP_WIDTH, y: (north - latitude) / height * MAP_HEIGHT });
  const project = point => projectRaw(centerLongitude + wrap(point.longitude - centerLongitude), point.latitude);
  return { origin, destination, project, projectRaw, west, north, width, height };
}

export function mapPointToCoordinates(x, y, map) {
  return {
    latitude: Math.max(-90, Math.min(90, map.north - Math.max(0, Math.min(MAP_HEIGHT, y)) / MAP_HEIGHT * map.height)),
    longitude: wrap(map.west + Math.max(0, Math.min(MAP_WIDTH, x)) / MAP_WIDTH * map.width),
  };
}

export function buildLdrFlight(start, end) {
  if (!start || !end || Math.hypot(end.x - start.x, end.y - start.y) < 1) return null;
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const facingLeft = end.x < start.x;
  const c1 = { x: start.x + dx / 3 + dy * .2, y: start.y + dy / 3 - dx * .2 };
  const c2 = { x: start.x + dx * 2 / 3 + dy * .2, y: start.y + dy * 2 / 3 - dx * .2 };
  const points = Array.from({ length: 49 }, (_, index) => {
    const t = index / 48;
    const u = 1 - t;
    const x = u ** 3 * start.x + 3 * u ** 2 * t * c1.x + 3 * u * t ** 2 * c2.x + t ** 3 * end.x;
    const y = u ** 3 * start.y + 3 * u ** 2 * t * c1.y + 3 * u * t ** 2 * c2.y + t ** 3 * end.y;
    const tangentX = 3 * u ** 2 * (c1.x - start.x) + 6 * u * t * (c2.x - c1.x) + 3 * t ** 2 * (end.x - c2.x);
    const tangentY = 3 * u ** 2 * (c1.y - start.y) + 6 * u * t * (c2.y - c1.y) + 3 * t ** 2 * (end.y - c2.y);
    const rotate = Math.atan2(tangentY, tangentX) * 180 / Math.PI;
    const rawSlope = Math.atan2(tangentY, Math.max(Math.abs(tangentX), 0.001)) * 180 / Math.PI;
    const busRotate = Math.max(-18, Math.min(18, facingLeft ? -rawSlope : rawSlope));
    return { x, y, rotate, busRotate };
  });
  return { path: `M${start.x} ${start.y} C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${end.x} ${end.y}`, points, facingLeft };
}
