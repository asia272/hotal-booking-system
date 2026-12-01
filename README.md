<div align="center">

# 🏨 QuickStay

**A full-stack hotel booking platform: guests book rooms, hotel owners manage them.**

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?logo=prisma)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-Payments-635BFF?logo=stripe&logoColor=white)

**[🔗 Live Demo](https://hotal-booking-system.vercel.app/)** **[🔗 Figma design](https://www.figma.com/design/vWAjka7MDKh3QWfvERF6Mx/QuickStay?node-id=0-1&p=f&t=Q7veIJoxnu6zNsiy-0)**

![QuickStay preview](./public/preview.png)

</div>

---

## ✨ Features

**For guests**
- Browse rooms and filter by **city, room type and price**, with sorting.
- Check availability for exact dates before booking, with instant feedback.
- Pay securely online with **Stripe Checkout**.
- **My Bookings** page showing every reservation with a clear Paid / Unpaid status.
- Booking confirmation email.

**For hotel owners**
- Register a hotel and get a private **dashboard** (total bookings, revenue, recent bookings).
- Add rooms with photos, price and amenities.
- Switch any room available or unavailable with one toggle.

**Built for production**
- Double-booking protection: bookings are processed one at a time per room.
- Payments confirmed by a **signed Stripe webhook** and verified again when the guest returns.
- Server-side validation (Zod) on every action, and secure direct-to-Cloudinary image uploads.

## 🧰 Tech Stack

| Area | Technology |
|---|---|
| Framework | Next.js (App Router), React, TypeScript |
| Styling | Tailwind CSS |
| Database | Neon (PostgreSQL) with Prisma ORM |
| Authentication | Clerk |
| Payments | Stripe Checkout and webhooks |
| Email | Brevo |
| Image storage | Cloudinary |

## 🚀 Getting Started

**Requirements:** Node.js 22.12+ and free accounts for Neon, Clerk, Stripe (test mode), Brevo and Cloudinary.

```bash
# 1. Clone and install
git clone https://github.com/asia272/hotal-booking-system.git
cd hotal-booking-system
npm install

# 2. Add your keys (see the sample below)
cp .env.example .env.local

# 3. Create the database tables
npx prisma migrate dev

# 4. Start the app
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Optional: load 4 demo hotels with `npm run db:seed`.

### 🔑 Environment variables

Create `.env.local` and replace the sample values with your own:

```env
# Neon: database connection string
DATABASE_URL="postgresql://user:password@ep-example.region.aws.neon.tech/neondb?sslmode=require"

# Clerk: authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxxxxxxxxxxxxxx
CLERK_SECRET_KEY=sk_test_xxxxxxxxxxxxxxxx

# Stripe: payments
STRIPE_SECRET_KEY=sk_test_xxxxxxxxxxxxxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxxxxx

# Brevo: emails
BREVO_API_KEY=xkeysib-xxxxxxxxxxxxxxxx
BREVO_SENDER_EMAIL=you@yourdomain.com
BREVO_SENDER_NAME=QuickStay
BREVO_NEWSLETTER_LIST_ID=2

# Cloudinary: room images
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=000000000000000
CLOUDINARY_API_SECRET=xxxxxxxxxxxxxxxx

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 💳 Test a payment locally

Use Stripe's test card: **`4242 4242 4242 4242`**, any future date, any CVC.

To receive Stripe webhooks on your machine, run this in a second terminal and copy the printed `whsec_...` value into `STRIPE_WEBHOOK_SECRET`:

```bash
stripe listen --events checkout.session.completed,checkout.session.async_payment_succeeded --forward-to localhost:3000/api/webhooks/stripe
```

## 📁 Project Structure

```
src/
├── app/            # Pages and API routes (public site, owner dashboard, webhooks)
├── actions/        # Server actions (hotels, rooms, bookings, payments)
├── components/     # UI components, grouped by feature
├── lib/            # Prisma, Stripe, Brevo, validation, data queries
└── assets/         # Icons and images
prisma/             # Database schema and migrations
```

## ☁️ Deployment

1. Import the repository into **Vercel** and set **Node.js 22.x**.
2. Set the build command to `prisma migrate deploy && next build`.
3. Add all environment variables, using your live domain for `NEXT_PUBLIC_APP_URL`.
4. In Stripe, add a webhook endpoint `https://your-domain.com/api/webhooks/stripe` for `checkout.session.completed`, and put its signing secret in `STRIPE_WEBHOOK_SECRET`.

> Each hotel owner account can register one hotel, and owners cannot book rooms in their own hotel.

## 👤 Author

Built by [@asia272](https://github.com/asia272).