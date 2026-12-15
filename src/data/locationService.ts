import { TASK_LOCATIONS } from '../types/planner.ts';
import type {
  LocationTimeWindows,
  LocationZonePoint,
  TaskLocation,
  TodoItem,
} from '../types/planner.ts';

export const DEFAULT_LOCATION_TIME_WINDOWS: LocationTimeWindows = {
  homeEveningStart: '18:30',
  homeMorningEnd: '08:00',
  morningBusStart: '08:00',
  morningBusEnd: '09:00',
  collegeStart: '09:00',
  collegeEnd: '16:30',
  eveningBusStart: '16:30',
  eveningBusEnd: '19:00',
};

export function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function toMins(hhmm: string, fallbackMins: number): number {
  const [h, m] = hhmm.split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return fallbackMins;
  return h * 60 + m;
}

function isWithinTimeRange(nowMins: number, startMins: number, endMins: number): boolean {
  if (startMins <= endMins) {
    return nowMins >= startMins && nowMins < endMins;
  }
  return nowMins >= startMins || nowMins < endMins;
}

export function isInsideZone(
  latitude: number,
  longitude: number,
  zone: LocationZonePoint | undefined
): boolean {
  if (!zone || !zone.isConfigured) return false;
  return haversineMeters(latitude, longitude, zone.latitude, zone.longitude) <= zone.radiusMeters;
}

export interface SmartLocationEvaluation {
  zone: TaskLocation | null;
  pausedForLeave: boolean;
  reason: string;
}

export function evaluateSmartLocation({
  latitude,
  longitude,
  speedMps,
  zones,
  nowDate = new Date(),
  timeWindows = DEFAULT_LOCATION_TIME_WINDOWS,
  isOnLeave = false,
}: {
  latitude: number;
  longitude: number;
  speedMps: number | null;
  zones: LocationZonePoint[];
  nowDate?: Date;
  timeWindows?: LocationTimeWindows;
  isOnLeave?: boolean;
}): SmartLocationEvaluation {
  if (isOnLeave) {
    return {
      zone: null,
      pausedForLeave: true,
      reason: 'On leave today — location tracking paused',
    };
  }

  const homeZone = zones.find((z) => z.location === 'HOME');
  const collegeZone = zones.find((z) => z.location === 'COLLEGE');
  const inHome = isInsideZone(latitude, longitude, homeZone);
  const inCollege = isInsideZone(latitude, longitude, collegeZone);
  const isMovingFast = speedMps !== null && speedMps >= 5.0; // >= 18 km/h

  const nowMins = nowDate.getHours() * 60 + nowDate.getMinutes();
  const eveningStart = toMins(timeWindows.homeEveningStart, 18 * 60 + 30); // 18:30
  const morningEnd = toMins(timeWindows.homeMorningEnd, 8 * 60);           // 08:00
  const mBusStart = toMins(timeWindows.morningBusStart, 8 * 60);           // 08:00
  const mBusEnd = toMins(timeWindows.morningBusEnd, 9 * 60);               // 09:00
  const collegeStart = toMins(timeWindows.collegeStart, 9 * 60);           // 09:00
  const collegeEnd = toMins(timeWindows.collegeEnd, 16 * 60 + 30);         // 16:30
  const eBusStart = toMins(timeWindows.eveningBusStart, 16 * 60 + 30);     // 16:30
  const eBusEnd = toMins(timeWindows.eveningBusEnd, 19 * 60);              // 19:00

  // 1. Evening / Night window (18:30 -> 08:00): Home vs Outside (or evening return bus if moving fast before 19:00)
  if (isWithinTimeRange(nowMins, eveningStart, morningEnd)) {
    if (isWithinTimeRange(nowMins, eBusStart, eBusEnd) && isMovingFast) {
      return { zone: 'BUS', pausedForLeave: false, reason: 'Moving in evening bus window' };
    }
    if (homeZone?.isConfigured) {
      return inHome
        ? { zone: 'HOME', pausedForLeave: false, reason: 'Inside Home coordinates (18:30–08:00)' }
        : { zone: 'OUTSIDE', pausedForLeave: false, reason: 'Outside Home coordinates (18:30–08:00)' };
    }
    if (isMovingFast) {
      return { zone: 'BUS', pausedForLeave: false, reason: 'Moving >= 18 km/h' };
    }
    return { zone: 'HOME', pausedForLeave: false, reason: 'Evening/night window (Home pin not set yet)' };
  }

  // 2. Morning & Evening Bus commute windows (08:00–09:00 & 16:30–19:00)
  if (
    isWithinTimeRange(nowMins, mBusStart, mBusEnd) ||
    isWithinTimeRange(nowMins, eBusStart, eBusEnd)
  ) {
    if (inHome) return { zone: 'HOME', pausedForLeave: false, reason: 'At Home' };
    if (inCollege) return { zone: 'COLLEGE', pausedForLeave: false, reason: 'At College' };
    return { zone: 'BUS', pausedForLeave: false, reason: 'Commute window / moving between Home & College' };
  }

  // 3. College window (09:00–16:30)
  if (isWithinTimeRange(nowMins, collegeStart, collegeEnd)) {
    if (isMovingFast) return { zone: 'BUS', pausedForLeave: false, reason: 'Moving in Bus' };
    if (collegeZone?.isConfigured) {
      if (inCollege) return { zone: 'COLLEGE', pausedForLeave: false, reason: 'Inside College coordinates (09:00–16:30)' };
      if (inHome) return { zone: 'HOME', pausedForLeave: false, reason: 'Inside Home coordinates' };
      return { zone: 'OUTSIDE', pausedForLeave: false, reason: 'Outside College & Home coordinates' };
    }
    return { zone: 'COLLEGE', pausedForLeave: false, reason: 'College hours (09:00–16:30)' };
  }

  return { zone: inHome ? 'HOME' : inCollege ? 'COLLEGE' : 'OUTSIDE', pausedForLeave: false, reason: 'Fallback zone check' };
}

export function detectZoneFromCoordinates(
  latitude: number,
  longitude: number,
  speedMps: number | null,
  zones: LocationZonePoint[],
  nowDate: Date = new Date(),
  timeWindows: LocationTimeWindows = DEFAULT_LOCATION_TIME_WINDOWS,
  isOnLeave = false
): TaskLocation | null {
  return evaluateSmartLocation({
    latitude,
    longitude,
    speedMps,
    zones,
    nowDate,
    timeWindows,
    isOnLeave,
  }).zone;
}

export async function getCurrentBrowserPosition(): Promise<{
  latitude: number;
  longitude: number;
  accuracy: number;
  speed: number | null;
}> {
  if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
    throw new Error('Browser geolocation is unavailable.');
  }
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          speed: pos.coords.speed,
        }),
      (err) => reject(new Error(err.message || 'Location permission denied or unavailable.')),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 5000 }
    );
  });
}

export async function triggerBrowserLocationNotification(
  location: TaskLocation,
  matchingTodos: TodoItem[]
): Promise<boolean> {
  if (matchingTodos.length === 0 || typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }

  let permission = Notification.permission;
  if (permission === 'default') {
    permission = await Notification.requestPermission();
  }
  if (permission !== 'granted') return false;

  const meta = TASK_LOCATIONS.find((l) => l.value === location);
  const preview = matchingTodos
    .slice(0, 3)
    .map((t) => `• ${t.title}`)
    .join('\n');
  const extra = matchingTodos.length > 3 ? `\n+${matchingTodos.length - 3} more` : '';

  new Notification(`${meta?.reminderTitle ?? location} • ${matchingTodos.length} reminder(s)`, {
    body: `${preview}${extra}`,
  });
  return true;
}
