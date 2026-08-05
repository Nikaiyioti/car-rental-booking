/**
 * booking-service.ts
 * -----------------------------------------------------------------------
 * მაღალი დონის სერვისი, რომელიც ერთმანეთთან აკავშირებს:
 *  - IBooking / ICorporateBooking ინტერფეისებს
 *  - BaseRental-ის პოლიმორფულ ფასის გამოთვლას
 *  - toPublicSafeConfirmation()-ს მონაცემთა დაცვისთვის
 * -----------------------------------------------------------------------
 */

import { IBooking, ICorporateBooking } from "./interfaces";
import { createRental, RentalPriceBreakdown } from "./rentals";
import {
  toPublicSafeConfirmation,
  PublicBookingConfirmation,
  PublicCorporateBookingConfirmation,
} from "./public-view";

export interface BookingResult {
  priceBreakdown: RentalPriceBreakdown;
  publicConfirmation: PublicBookingConfirmation | PublicCorporateBookingConfirmation;
}

/**
 * იღებს ჯავშანს (ჩვეულებრივს ან კორპორატიულს) + დღიურ ტარიფს,
 * აანგარიშებს ფასს პოლიმორფულად (ShortTermRental/LongTermRental)
 * და აბრუნებს უსაფრთხო, საჯარო დასტურს ერთად.
 */
export function processBooking(
  booking: IBooking | ICorporateBooking,
  dailyRate: number
): BookingResult {
  const days = Math.ceil(
    (booking.endDate.getTime() - booking.startDate.getTime()) / (1000 * 60 * 60 * 24)
  );

  const rental = createRental(booking.bookingId, dailyRate, days);
  const priceBreakdown = rental.getPriceBreakdown();
  const publicConfirmation = toPublicSafeConfirmation(booking);

  return { priceBreakdown, publicConfirmation };
}
