# AK CARDS   — Wedding Invitations & Printing Website

A ready-to-launch storefront: scrolling hero banner, price-tier categories
(Under ₹5 / ₹10 / ₹15 / ₹25), a filterable product catalog, cart, and a
checkout flow built for **split payments** — 50% advance now, balance
invoiced by email after the customer approves their design proof.

## What's inside

```
AK CARDS /
├── index.html            Homepage — hero, price seals, categories, featured products
├── products.html         Full catalog with price/category filters
├── product.html          Single product detail + add to cart
├── cart.html              Cart page
├── checkout.html         Billing form + split payment selection
├── about.html
├── contact.html
├── css/style.css         All styling (single stylesheet, CSS variables for theme)
├── js/
│   ├── data.js            Product & category data (swap for a real API later)
│   ├── cart.js            Cart logic (localStorage demo cart)
│   ├── main.js             Nav, hero animation, shared product card rendering
│   ├── products-page.js  Catalog filtering/sorting
│   ├── product-detail.js Product page logic
│   ├── cart-page.js       Cart page rendering
│   └── checkout.js        Split payment calculation + order submission
└── server/                Backend starter (Node/Express + Razorpay + email)
    ├── index.js
    ├── package.json
    └── .env.example
```

## Part 1 — Preview the site right now (no setup)

The front end works standalone with a demo cart (saved in the browser's
localStorage) and a simulated checkout. To preview it:

1. Unzip the folder.
2. Open `index.html` in a browser — or, better, serve it locally so paths
   resolve cleanly:
   ```bash
   cd AK CARDS 
   npx serve .
   ```
3. Browse designs, add to cart, and walk through checkout. Orders placed
   here are **simulated** — no real payment is taken and no real email is
   sent — until you connect the backend in Part 2.

This is enough to show the client the full design and flow today.

## Part 2 — Make payments and emails real

The checkout currently fakes a successful payment so you can demo the flow.
To take real money and send real invoice emails:

1. **Create a Razorpay account** at razorpay.com and grab your API keys
   from Settings → API Keys.
2. **Set up the backend:**
   ```bash
   cd server
   cp .env.example .env     # fill in your Razorpay keys and SMTP details
   npm install
   npm run dev
   ```
3. **Connect the front end to it** — in `js/checkout.js`, replace the
   `// TODO (backend)` block with a real `fetch("/api/orders", ...)` call
   to your running server, then use Razorpay's Checkout.js widget
   (`checkout.razorpay.com/v1/checkout.js`) to open the payment popup with
   the `razorpayOrderId` the backend returns.
4. **The two-stage split payment already matches your requirement:**
   - `POST /api/orders` creates a Razorpay order for the **advance** (50%)
     and emails a confirmation once it's paid.
   - `POST /api/orders/:id/request-balance` — call this yourself (e.g. from
     a simple admin page or by hand) once you've approved the design proof
     with the customer. It creates a second Razorpay order for the
     **balance** and emails the customer a payment request.
   - Swap the in-memory `orders` object in `server/index.js` for a real
     database table once you're ready (see Part 3).
5. **SMTP for emails** — any of these work with the same `.env` file:
   Zoho Mail, Gmail (with an app password), SendGrid, or Resend's SMTP
   relay. Zoho Mail is a common low-cost choice for Indian small
   businesses and pairs naturally with a custom domain email like
   `hello@AK CARDS .in`.

## Part 3 — Recommended tech stack for going live

| Layer | Recommendation | Why |
|---|---|---|
| Frontend hosting | **Vercel** or **Netlify** | Free tier, deploy by connecting your GitHub repo |
| Backend hosting | **Render** or **Railway** | Free/cheap tier for a small Node/Express API |
| Database | **PostgreSQL** via **Supabase** or **Neon** | Move `orders`, `products`, and `customers` here instead of in-memory storage |
| Payments | **Razorpay** | Built for Indian businesses, native ₹ support, handles the split-order flow above |
| Email | **Zoho Mail** (business email) + SMTP for transactional invoice emails | Cheap custom-domain email for India |
| Domain | **Hostinger**, **GoDaddy**, or **Namecheap** | Register `AK CARDS .in` or `AK CARDS .com` |

### Suggested database tables (once you move off the in-memory store)
- `products` — id, name, category, price, tier, description, image/style data
- `orders` — id, customer info, status, subtotal, advance, balance, payment mode
- `order_items` — order_id, product_id, qty, price
- `payments` — order_id, razorpay_payment_id, stage (advance/balance), amount, paid_at

## Editing content

- **Products & prices:** edit the `NAMES` array and pricing logic in
  `js/data.js`. Each product auto-computes its price tier — add new tiers
  in the `PRICE_TIERS` array (used to generate both the homepage wax-seal
  badges and the catalog filters).
- **Categories:** edit `CATEGORIES` in the same file.
- **Colors/fonts:** all defined as CSS variables at the top of
  `css/style.css` (`:root { --maroon: ...; --gold: ...; }`) — change once,
  applies everywhere.
- **Business details (address, phone, email):** search for
  `hello@AK CARDS .in` and the footer/contact blocks across the HTML files.

## Next steps I'd suggest

1. Swap the CSS-drawn card mockups for real photographed/scanned samples of
   your printed cards once you have them — this will make the catalog feel
   even more authentic than any stock photo.
2. Add a simple admin view (even a password-protected page) so you can mark
   a design proof "approved" and trigger the balance-payment email without
   editing code by hand.
3. Add order tracking status emails (proof sent → approved → printing →
   shipped) using the same `sendInvoiceEmail`-style pattern in `server/index.js`.
