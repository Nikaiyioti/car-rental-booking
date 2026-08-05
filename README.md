# Booking & Rental Module — ავტოგაქირავების საიტისთვის

## სტრუქტურა

```
car-rental-booking/
├── src/                        ← TypeScript ლოგიკა (backend/domain layer)
│   ├── interfaces.ts           IBooking, ICorporateBooking, IClient
│   ├── public-view.ts          Omit-ზე დაფუძნებული სანიტიზაცია (data protection)
│   ├── rentals.ts               BaseRental (abstract) → ShortTermRental / LongTermRental
│   ├── booking-service.ts      საერთო სერვისი, რომელიც ყველაფერს აერთიანებს
│   └── index.ts                barrel export
│
└── demo/                       ← ცოცხალი, გასაშვები დემო ბრაუზერისთვის
    ├── index.html              მარკაპი
    ├── style.css               დიზაინი (ცალკე ფაილში, HTML-ისგან დამოუკიდებელი)
    └── app.js                  src/*.ts-ის ლოგიკის ანალოგი ვანილურ JS-ში
```

## რატომ ორი ფენა (`src` + `demo`)?

- **`src/*.ts`** — ეს არის „სუფთა" TypeScript კოდი, რომელიც პასუხობს ტექნიკურ
  მოთხოვნას: ინტერფეისები, `Omit`-ის გამოყენება, აბსტრაქტული კლასი და
  პოლიმორფული `calculateFinalPrice()`. ეს ფაილები კომპილირდება (`tsc`)
  და გამოიყენება რეალურ backend/frontend პროექტში.
- **`demo/*`** — რადგან ბრაუზერს არ ესმის `.ts` პირდაპირ, დემო გვერდზე
  ლოგიკა გამეორებულია ვანილურ JS-ში (`app.js`), ზუსტად იმავე კლასის
  სტრუქტურით (`BaseRental → ShortTermRental / LongTermRental`), რომ
  ცოცხლად ჩაატესტოთ ბრაუზერში ყოველგვარი build-ის გარეშე.
  უბრალოდ გახსენით `demo/index.html`.

## ძირითადი წესები, რომლებიც კოდში რეალიზებულია

1. **`IBooking` → `ICorporateBooking`** — კორპორატიული ჯავშანი აფართოებს
   ჩვეულებრივს და ამატებს `companyBalance`, `companyName`, `companyTaxId`-ს.
2. **მონაცემთა დაცვა** — `toPublicSafeConfirmation()` ავტომატურად ცნობს
   ტიპს (`isCorporateBooking` type guard) და აბრუნებს `Omit`-ით გასუფთავებულ
   ობიექტს: `licenseSeries`, `insurancePolicyToken` და `companyBalance`
   არასდროს გამოვდის საჯარო/კლიენტის API-ში.
3. **OOP + პოლიმორფიზმი** — `BaseRental` აბსტრაქტული კლასია
   (constructor-ში იკრძალება პირდაპირი ინსტანცირება). `ShortTermRental`
   მოკლევადიან ჯავშნებზე (1-2 დღე) მატებს 15%-იან საკომისიოს,
   `LongTermRental` კი 7+ დღეზე იძლევა პროგრესულ ფასდაკლებას
   (7+ → 8%, 14+ → 15%, 30+ → 25%). ორივე კლასი განსხვავებულად
   გადაწერს `calculateFinalPrice()`-ს — ეს არის პოლიმორფიზმის დემონსტრირება.

## გაშვება

- **დემო**: უბრალოდ გახსენით `demo/index.html` ბრაუზერში (build საჭირო არ არის).
- **TypeScript მხარე** — პროექტს აქვს `package.json` და `tsconfig.json`, ასე რომ:
  ```bash
  npm install          # აყენებს typescript-ს (devDependency)
  npm run build        # კომპილაცია → dist/ (js + .d.ts + source maps)
  npm run typecheck    # მხოლოდ ტიპების შემოწმება, ფაილების გენერაციის გარეშე
  npm run watch        # საკომპილაციო watch-რეჟიმი
  ```
  `tsconfig.json` კონფიგურირებულია `strict: true`-ზე (მათ შორის
  `noUnusedLocals`, `noImplicitReturns` და სხვა), ასე რომ `src/`-ში
  ტიპების დამზოგებელი ხარვეზები კომპილაციაზე მაშინვე გამოვა.
