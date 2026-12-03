import type { JadwalOperasionalItem } from "./mock-data";

export function selectProductSchedule(
  schedules: readonly JadwalOperasionalItem[],
  requestedScheduleId?: string,
): JadwalOperasionalItem | null {
  if (requestedScheduleId) {
    const requested = schedules.find((schedule) => schedule.id === requestedScheduleId);
    if (requested) return requested;
  }

  return (
    schedules.find((schedule) => schedule.status === "Active") ??
    schedules.find((schedule) => schedule.status === "Upcoming") ??
    schedules[0] ??
    null
  );
}

export function resolveProductCaption(
  schedule: JadwalOperasionalItem | null,
  readLocalCaption: (scheduleId: string) => string,
  fallback: string,
): string {
  if (schedule?.productCaption?.trim()) return schedule.productCaption;
  if (schedule) {
    const localCaption = readLocalCaption(schedule.id);
    if (localCaption) return localCaption;
  }
  return fallback;
}