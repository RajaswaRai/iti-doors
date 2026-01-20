/**
 * Utility functions for booking operations
 */

export interface DateRange {
  checkIn: string; // ISO date string (YYYY-MM-DD)
  checkOut: string; // ISO date string (YYYY-MM-DD)
}

/**
 * Check if two date ranges overlap (schedule conflict)
 * @param range1 First date range
 * @param range2 Second date range
 * @returns true if ranges overlap, false otherwise
 */
export function hasScheduleConflict(
  range1: DateRange,
  range2: DateRange,
): boolean {
  const checkIn1 = new Date(range1.checkIn);
  const checkOut1 = new Date(range1.checkOut);
  const checkIn2 = new Date(range2.checkIn);
  const checkOut2 = new Date(range2.checkOut);

  // Two ranges conflict if one starts before the other ends
  return checkIn1 < checkOut2 && checkIn2 < checkOut1;
}

/**
 * Check if a room is available for a given date range
 * @param existingBookings Array of existing bookings for the room
 * @param checkInDate Check-in date (YYYY-MM-DD)
 * @param checkOutDate Check-out date (YYYY-MM-DD)
 * @param excludeBookingId Optional booking ID to exclude from conflict check
 * @returns true if room is available, false if there's a conflict
 */
export function isRoomAvailable(
  existingBookings: any[],
  checkInDate: string,
  checkOutDate: string,
  excludeBookingId?: number,
): boolean {
  const newRange: DateRange = {
    checkIn: checkInDate,
    checkOut: checkOutDate,
  };

  return !existingBookings.some((booking) => {
    // Skip the excluded booking if provided
    if (excludeBookingId && booking.id === excludeBookingId) {
      return false;
    }

    // Only check confirmed and pending bookings, skip cancelled and completed
    if (booking.status === "cancelled" || booking.status === "completed") {
      return false;
    }

    const existingRange: DateRange = {
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
    };

    return hasScheduleConflict(newRange, existingRange);
  });
}

/**
 * Calculate the number of nights between two dates
 * @param checkInDate Check-in date (YYYY-MM-DD)
 * @param checkOutDate Check-out date (YYYY-MM-DD)
 * @returns Number of nights
 */
export function calculateNights(
  checkInDate: string,
  checkOutDate: string,
): number {
  const checkIn = new Date(checkInDate);
  const checkOut = new Date(checkOutDate);
  const diffTime = checkOut.getTime() - checkIn.getTime();

  // Jika kurang dari 24 jam tapi tetap dihitung 1 malam gunakan Math.max(1, ...)
  const nights = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return nights <= 0 ? 0 : nights;
}

/**
 * Calculate total price for a booking
 * @param pricePerDay Price per day in IDR
 * @param checkInDate Check-in date (YYYY-MM-DD)
 * @param checkOutDate Check-out date (YYYY-MM-DD)
 * @returns Total price in IDR
 */
export function calculateTotalPrice(
  pricePerDay: number,
  checkInDate: string,
  checkOutDate: string,
): number {
  const nights = calculateNights(checkInDate, checkOutDate);
  return nights * pricePerDay;
}

/**
 * Format date for display
 * @param dateString Date string (YYYY-MM-DD)
 * @returns Formatted date string
 */
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("id-ID", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/**
 * Generate booking code
 * @returns Random booking code
 */
export function generateBookingCode(): string {
  const prefix = "BK";
  const timestamp = Date.now().toString().slice(-8);
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}${timestamp}${random}`;
}
