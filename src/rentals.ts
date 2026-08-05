/**
 * rentals.ts
 * -----------------------------------------------------------------------
 * OOP ლოგიკა: აბსტრაქტული BaseRental კლასი და მისი ორი კონკრეტული
 * მემკვიდრე — ShortTermRental და LongTermRental — რომლებიც პოლიმორფულად
 * გადაწერენ calculateFinalPrice() მეთოდს.
 * -----------------------------------------------------------------------
 */

export interface RentalPriceBreakdown {
  baseTotal: number;
  adjustmentLabel: string;
  adjustmentAmount: number;
  finalPrice: number;
}

/** აბსტრაქტული ბაზისური კლასი ყველა ტიპის ქირავნობისთვის */
export abstract class BaseRental {
  protected constructor(
    protected readonly bookingId: string,
    protected readonly dailyRate: number,
    protected readonly days: number
  ) {
    if (days <= 0) {
      throw new Error("დღეების რაოდენობა 0-ზე მეტი უნდა იყოს.");
    }
    if (dailyRate <= 0) {
      throw new Error("დღიური ტარიფი 0-ზე მეტი უნდა იყოს.");
    }
  }

  /** ბაზისური ღირებულება ფასდაკლების/დამატებითი გადასახადის გარეშე */
  protected getBaseTotal(): number {
    return this.dailyRate * this.days;
  }

  /**
   * პოლიმორფული მეთოდი — ყოველი მემკვიდრე კლასი თავისებურად
   * ითვალისწინებს ფასდაკლებას ან დამატებით საკომისიოს.
   */
  abstract calculateFinalPrice(): number;

  /** დაბრეიქებული ფასის ინფორმაცია, გამოსატანი UI-ში */
  abstract getPriceBreakdown(): RentalPriceBreakdown;

  getSummary(): string {
    const { finalPrice } = this.getPriceBreakdown();
    return `Booking #${this.bookingId}: ${this.days} დღე, ჯამური ღირებულება — ${finalPrice} GEL`;
  }
}

/**
 * მოკლევადიანი ქირავნობა (1-6 დღე).
 * 1-2 დღეზე ვმატებთ "მოქნილობის" საკომისიოს (15%),
 * რადგან მოკლე ჯავშნები დგამებში/ლოგისტიკაში ყველაზე ძვირი გამოსდის კომპანიისთვის.
 */
export class ShortTermRental extends BaseRental {
  private static readonly FLEXIBILITY_SURCHARGE_RATE = 0.15;
  private static readonly FLEXIBILITY_THRESHOLD_DAYS = 3;

  constructor(bookingId: string, dailyRate: number, days: number) {
    super(bookingId, dailyRate, days);
  }

  calculateFinalPrice(): number {
    return this.getPriceBreakdown().finalPrice;
  }

  getPriceBreakdown(): RentalPriceBreakdown {
    const baseTotal = this.getBaseTotal();

    if (this.days < ShortTermRental.FLEXIBILITY_THRESHOLD_DAYS) {
      const surcharge = Math.round(baseTotal * ShortTermRental.FLEXIBILITY_SURCHARGE_RATE);
      return {
        baseTotal,
        adjustmentLabel: "მოქნილობის საკომისიო (+15%)",
        adjustmentAmount: surcharge,
        finalPrice: Math.round(baseTotal + surcharge),
      };
    }

    return {
      baseTotal,
      adjustmentLabel: "დამატებითი გადასახადის გარეშე",
      adjustmentAmount: 0,
      finalPrice: Math.round(baseTotal),
    };
  }
}

/**
 * ხანგრძლივი ქირავნობა (7+ დღე).
 * პროგრესული ფასდაკლების სქემა: 7+ → 8%, 14+ → 15%, 30+ → 25%.
 */
export class LongTermRental extends BaseRental {
  private static readonly TIERS: Array<{ minDays: number; discount: number }> = [
    { minDays: 30, discount: 0.25 },
    { minDays: 14, discount: 0.15 },
    { minDays: 7, discount: 0.08 },
  ];

  constructor(bookingId: string, dailyRate: number, days: number) {
    super(bookingId, dailyRate, days);
  }

  private resolveDiscountRate(): number {
    const tier = LongTermRental.TIERS.find((t) => this.days >= t.minDays);
    return tier ? tier.discount : 0;
  }

  calculateFinalPrice(): number {
    return this.getPriceBreakdown().finalPrice;
  }

  getPriceBreakdown(): RentalPriceBreakdown {
    const baseTotal = this.getBaseTotal();
    const discountRate = this.resolveDiscountRate();
    const discountAmount = Math.round(baseTotal * discountRate);

    return {
      baseTotal,
      adjustmentLabel:
        discountRate > 0
          ? `ხანგრძლივი ქირავნობის ფასდაკლება (-${Math.round(discountRate * 100)}%)`
          : "ფასდაკლების გარეშე",
      adjustmentAmount: -discountAmount,
      finalPrice: Math.round(baseTotal - discountAmount),
    };
  }
}

/**
 * Factory helper — ავტომატურად ირჩევს სწორ კლასს დღეების რაოდენობის მიხედვით.
 * (7 დღემდე → ShortTermRental, 7 დღიდან → LongTermRental)
 */
export function createRental(bookingId: string, dailyRate: number, days: number): BaseRental {
  return days >= 7
    ? new LongTermRental(bookingId, dailyRate, days)
    : new ShortTermRental(bookingId, dailyRate, days);
}
