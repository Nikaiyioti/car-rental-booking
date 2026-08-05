/**
 * interfaces.ts
 * -----------------------------------------------------------------------
 * ძირითადი ტიპები საქირავნობის (Booking & Rental) მოდულისთვის.
 * -----------------------------------------------------------------------
 */

/** კლიენტის სრული, "სენსიტიური" მონაცემები (ინახება მხოლოდ ბექენდზე) */
export interface IClient {
  fullName: string;
  phone: string;
  email: string;
  /** მართვის მოწმობის სერია — არასდროს არ ჩავიდეს public JSON-ში */
  licenseSeries: string;
}

/** ერთი ჯავშნის ბაზისური კონტრაქტი */
export interface IBooking {
  bookingId: string;
  client: IClient;
  vehicleId: string;
  startDate: Date;
  endDate: Date;
  /** დაზღვევის პოლისის ტოკენი — სენსიტიური, არ გამოვცემთ საჯაროდ */
  insurancePolicyToken: string;
  createdAt: Date;
}

/**
 * კორპორატიული ჯავშანი აფართოებს IBooking-ს კომპანიის მონაცემებით.
 * (მოთხოვნა: "ICorporateBooking-მდე (კომპანიის ბალანსი)")
 */
export interface ICorporateBooking extends IBooking {
  companyName: string;
  companyTaxId: string;
  /** კომპანიის ბალანსი — ასევე სენსიტიური ფინანსური ველი */
  companyBalance: number;
  /** კომპანიის საკონტაქტო პირი, ვისზეც ფორმდება ჯავშანი */
  authorizedContact: string;
}

/** ტიპის დამხმარე გვარდი — თუ ჯავშანი კორპორატიულია */
export function isCorporateBooking(
  booking: IBooking | ICorporateBooking
): booking is ICorporateBooking {
  return (booking as ICorporateBooking).companyName !== undefined;
}
