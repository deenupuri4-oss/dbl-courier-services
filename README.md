# DBL Courier Services – production starter

This repository is a **starter implementation**, not a deployed or fully audited production system. It includes a bilingual-ready customer booking page, server-side booking creation, tracking lookup, Razorpay order/signature/webhook examples, GPS location ingestion endpoint, and Supabase schema.

## Business configuration
- Company: DBL COURIER SERVICES
- Support phone: 9636743731
- Admin email to create in Supabase Auth: deenupuri4@gmail.com
- Vehicles: Bolero Pickup, Tata Ace, 6 Wheeler Truck
- Coverage: Pan India
- Fare model: per-km + fixed, rates intentionally blank until DBL confirms them
- Payments: cash + online UPI/Razorpay
- Tracking: driver phone GPS + dedicated GPS hardware (hardware/vendor integration still required)

## Run locally
1. Install Node.js 20+.
2. Copy `.env.example` to `.env.local` and fill in real project credentials.
3. Create a Supabase project. Run `supabase/schema.sql` in its SQL Editor.
4. Create the admin user `deenupuri4@gmail.com` in Supabase Authentication. Configure email verification and MFA.
5. `npm install`
6. `npm run dev`

## Deploy
1. Push this project to a private GitHub repository.
2. Import it into Vercel.
3. Add environment variables from `.env.example` in Vercel Project Settings.
4. Deploy and attach a domain when ready.

## Razorpay setup
1. Create a Razorpay account and complete business KYC.
2. Start with test keys. Never put `RAZORPAY_KEY_SECRET` in browser code.
3. Configure webhook URL: `https://YOUR_DOMAIN/api/payments/webhook`.
4. Subscribe to `payment.captured` and store the webhook secret.
5. Before live launch, add a payment checkout UI and test success, failure, duplicate webhook and refund flows. Server-side signature verification is included as a starting point.

## Important launch blockers
This starter is not safe to expose as a complete production service yet. Before public launch, a developer must:
- Implement Supabase Auth sessions, admin role checks, driver accounts and authorization on every admin/driver API route.
- Replace the demo/simple tracking page with authenticated driver location updates, consent, background-location behavior and GPS device vendor API integration.
- Secure the location endpoint; the current endpoint is deliberately marked TODO and must not be treated as production-ready.
- Add rate limiting, CAPTCHA/anti-spam, input validation, audit logs, backups, monitoring and privacy/terms pages.
- Add cash collection reconciliation, UPI payment confirmation and receipts.
- Add admin screens to approve bookings, assign vehicles/drivers, set quotes, update status, and manage fare rates in the database.
- Add payment UI and only mark a booking paid after verified gateway confirmation.
- Review Indian GST/invoicing, transport permits, insurance, privacy and applicable legal obligations with qualified professionals.

## Security notes
- Service role key is server-only.
- Public booking API currently has no CAPTCHA/rate limiting; add these before launch.
- Public tracking should return only minimal shipment data and should use an unguessable tracking token or customer verification to avoid exposing personal information.
- The admin email is a setup hint only; no admin login has been implemented in this starter yet.
