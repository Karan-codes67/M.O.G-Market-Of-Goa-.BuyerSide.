<div align="center">

<img src="assets/goa.png" width="100%" alt="Sunset over colourful Goan waterfront homes and coconut palms">

# Market of Goa · Buyer

**Find a dish in Goa, order from a local kitchen and pay when it arrives.**

![Platform](https://img.shields.io/badge/Expo-React_Native-AD1457?style=for-the-badge&logo=expo&logoColor=white)
![Firestore](https://img.shields.io/badge/Firebase-Firestore-00796B?style=for-the-badge&logo=firebase&logoColor=white)
![Payment](https://img.shields.io/badge/Payment-Cash_on_delivery-DA6129?style=for-the-badge)

[**Explore MOG Seller ↗**](https://github.com/Karan-codes67/M.O.G-Market-Of-Goa-.SellerSide.)　·　[How it works](#how-it-works)　·　[Run locally](#run-locally)

</div>

## From the menu to your doorstep

| Sign in | Explore | Checkout | Track |
|:---:|:---:|:---:|:---:|
| <img src="docs/Login.png" width="200" alt="Login screen"> | <img src="docs/Market.png" width="200" alt="Market screen"> | <img src="docs/Checkout.png" width="200" alt="Checkout screen"> | <img src="docs/Orders.png" width="200" alt="Orders screen"> |

*Local demo · Two portions of Bebinca at ₹95 each · Order `#5xHkLw` · ₹190 total*

## How it works

1. **Find your dish.** Sign in or create a buyer account. Search by dish or area, filter by food type, or browse Best sellers, Today’s special and Must try.
2. **Build a bag.** Adjust quantities as you browse. If a seller pauses a dish or changes its details, remove the old listing and review the new one before ordering.
3. **Choose cash on delivery.** Enter a recipient, Indian mobile number and full delivery address. Check the total before placing the order. There is currently no delivery fee.
4. **Follow the order.** Open Orders for live updates. You can cancel a pending order until the seller accepts it.

Each distinct dish creates a separate order. Two portions of Bebinca share one reference. Adding a kokum cooler creates a second reference that can be accepted independently. A bag holds up to 10 different dishes and 20 portions of each.

```mermaid
flowchart LR
 P[Pending] --> A[Accepted] --> B[Preparing] --> C[Out for delivery] --> D[Delivered]
 P -->|Buyer| X[Cancelled]
 P -->|Seller| Y[Declined]
 classDef pink fill:#AD1457,color:#fff,stroke:#880E4F
 classDef teal fill:#00695C,color:#fff,stroke:#004D40
 classDef sand fill:#FFE0B2,color:#512B14,stroke:#E79A41
 class P,A,B,C pink
 class D teal
 class X,Y sand
```

## Under the hood

Firebase Authentication gives each account a unique ID. Both apps share three Firestore collections.

| Collection | Purpose |
| --- | --- |
| `users` | Stores the account profile under its Firebase UID. |
| `products` | Connects each listing to its seller through `userId`. Availability and featured tags drive the Buyer menu. |
| `orders` | Links `buyerId` and `sellerId` with the item, quantity, COD total, delivery details and status. |

Buyer rechecks the listings in a transaction at checkout. Seller listens for orders matching the signed-in seller. A status update checks the previous state so a stale screen cannot silently accept a cancelled order.

## Run locally

Use Node.js, npm, Java 21 and Expo SDK 58. In the repository root, start the isolated Firebase services.

```powershell
npm.cmd ci
npx.cmd firebase-tools@14.27.0 emulators:start --project demo-mog --only auth,firestore
```

Open another PowerShell terminal in the same folder. Choose a throwaway password of at least six characters for the sample accounts.

```powershell
$env:MOG_DEMO_PASSWORD = Read-Host "Local test password"
node scripts/seed.cjs
$env:EXPO_PUBLIC_LOCAL = "1"
npx.cmd expo start --localhost --port 8082
```

Open [Buyer](http://localhost:8082) and check for **LOCAL PREVIEW**. Sign in as `buyer@example.test` with your chosen password. The seed creates four sample dishes for `seller@example.test`. Use fictional delivery details.

**Checks** · Run `npx tsc --noEmit`, `npx expo lint` and `npx expo export --platform android`. With the emulators seeded and the same password variable set, run `node scripts/rules-test.cjs` to test order ownership, prices, transitions and cancellation.

> [!IMPORTANT]
> Standard builds connect to the configured Firebase project. The local flag only applies during development. Review [firestore.rules](firestore.rules) against your existing rules before deployment. These rules enforce ownership by UID and do not verify a seller’s business identity.
