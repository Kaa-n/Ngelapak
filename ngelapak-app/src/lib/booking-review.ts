import type { Booking } from "./mock-data";

export function isBookingReviewable(
  booking: Pick<Booking, "status" | "statusVerifikasi" | "tanggalSelesai">,
  currentDay: string,
): boolean {
  if (booking.status === "dibatalkan" || booking.statusVerifikasi !== "disetujui") {
    return false;
  }

  return booking.status === "selesai" || currentDay > booking.tanggalSelesai;
}