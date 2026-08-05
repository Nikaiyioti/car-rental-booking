/**
 * public-view.ts
 * -----------------------------------------------------------------------
 * მონაცემთა დაცვა: Omit-ის გამოყენებით ვჭრით სენსიტიურ ველებს
 * (მართვის მოწმობის სერია, დაზღვევის ტოკენი, კომპანიის ბალანსი)
 * მანამ, სანამ ჯავშნის დასტური კლიენტისთვის/საჯაროდ გამოვცემთ.
 * -----------------------------------------------------------------------
 */

import { IBooking, ICorporateBooking, isCorporateBooking, IClient } from "./interfaces";

/** კლიენტის public ვერსია — ლიცენზიის სერიის გარეშე */
export type PublicClient = Omit<IClient, "licenseSeries">;

/**
 * საჯარო დასტურის ტიპი ჩვეულებრივი ჯავშნისთვის.
 * ვჭრით `insurancePolicyToken`-ს top level-ზე და `licenseSeries`-ს client-ის შიგნით.
 */
export type PublicBookingConfirmation = Omit<
  IBooking,
  "insurancePolicyToken" | "client"
> & {
  client: PublicClient;
};

/**
 * საჯარო დასტურის ტიპი კორპორატიული ჯავშნისთვის — ასევე ვჭრით `companyBalance`-ს,
 * რადგან კლიენტის ბალანსი შიდა ფინანსური ინფორმაციაა და არასდროს არ ჩნდება
 * public API response-ში.
 */
export type PublicCorporateBookingConfirmation = Omit<
  ICorporateBooking,
  "insurancePolicyToken" | "client" | "companyBalance"
> & {
  client: PublicClient;
};

/** კლიენტის სენსიტიური ველის ამოჭრა */
function sanitizeClient(client: IClient): PublicClient {
  const { licenseSeries, ...publicClient } = client;
  return publicClient;
}

/**
 * ჩვეულებრივი ჯავშნის სანიტიზაცია — გამოსაცემად კლიენტისთვის/საჯაროდ.
 */
export function toPublicConfirmation(booking: IBooking): PublicBookingConfirmation {
  const { insurancePolicyToken, client, ...rest } = booking;
  return {
    ...rest,
    client: sanitizeClient(client),
  };
}

/**
 * კორპორატიული ჯავშნის სანიტიზაცია — გამოსაცემად კლიენტისთვის/საჯაროდ.
 * ბალანსი და დაზღვევის ტოკენი აქაც იჭრება.
 */
export function toPublicCorporateConfirmation(
  booking: ICorporateBooking
): PublicCorporateBookingConfirmation {
  const { insurancePolicyToken, client, companyBalance, ...rest } = booking;
  return {
    ...rest,
    client: sanitizeClient(client),
  };
}

/**
 * ერთი universal ფუნქცია, რომელიც თავად ცნობს ტიპს
 * (`isCorporateBooking` type guard-ის დახმარებით) და აბრუნებს
 * შესაბამის, უსაფრთხო public ფორმას.
 */
export function toPublicSafeConfirmation(
  booking: IBooking | ICorporateBooking
): PublicBookingConfirmation | PublicCorporateBookingConfirmation {
  if (isCorporateBooking(booking)) {
    return toPublicCorporateConfirmation(booking);
  }
  return toPublicConfirmation(booking);
}
