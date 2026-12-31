# THE CHINESE CLUB — Restaurant Website (Next.js + Supabase + Razorpay)

Premium black / red / gold Chinese restaurant website: online ordering (delivery, takeaway, dine-in QR table ordering), UPI / UPI QR / Razorpay card payments / cash, order tracking, offers, reservations, rewards, and an owner admin dashboard with a flashing + sound new-order alert.

The site runs immediately with sample dishes. Add Supabase + Razorpay keys to make it fully live.

---

## Deploy guide (simple steps)

### Step 1 — Supabase database (free)
1. Go to https://supabase.com → Sign up → **New project** (name: chinese-club, choose a strong database password, region: Mumbai if available).
2. Wait 2 minutes for the project to start.
3. Left menu → **SQL Editor** → **New query**.
4. Open `supabase/schema.sql` from this project, copy everything, paste, click **Run**. All tables + sample menu are created.
5. Left menu → **Project Settings → API**. Copy these 3 values:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (keep secret, never share)

### Step 2 — Razorpay payments
1. Go to https://razorpay.com → Sign up with your business details.
2. Dashboard → **Settings → API Keys** → **Generate Test Keys** first.
3. Copy **Key Id** → `NEXT_PUBLIC_RAZORPAY_KEY_ID` and **Key Secret** → `RAZORPAY_KEY_SECRET`.
4. Test with Razorpay test card `4111 1111 1111 1111`, any future date, any CVV.
5. When ready for real money: complete KYC in Razorpay, generate **Live Keys**, and replace both values in Vercel.

### Step 3 — Put code on GitHub
1. Create a free account at https://github.com → **New repository** → name `the-chinese-club` → Create.
2. Upload all files of this folder (GitHub → "uploading an existing file"), or use git:
   ```bash
   git init && git add . && git commit -m "Chinese Club website"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/the-chinese-club.git
   git push -u origin main
   ```

### Step 4 — Deploy on Vercel (free)
1. Go to https://vercel.com → Sign up with GitHub.
2. **Add New → Project** → Import `the-chinese-club`.
3. Before clicking Deploy, open **Environment Variables** and add every variable from `.env.example` with your real values:
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`
   - `NEXT_PUBLIC_UPI_ID` — your UPI ID, e.g. `yourname@okhdfcbank` (this makes the UPI QR work)
   - `NEXT_PUBLIC_WHATSAPP_NUMBER` — e.g. `919999999999`
   - `NEXT_PUBLIC_ADMIN_PASSWORD` — your own strong admin password (default is `admin123`, change it!)
4. Click **Deploy**. In 1–2 minutes you get your live link, like `the-chinese-club.vercel.app`. 🎉

### Step 5 — Your own domain (optional)
Vercel project → **Settings → Domains** → add your domain (e.g. `thechineseclub.in`) and follow the DNS instructions shown. Buy a domain from any registrar (GoDaddy, Hostinger, Cloudflare).

---

## After deploy — owner checklist
- Open `your-site/admin` → login with your admin password.
- **Admin → Settings:** add real address, phone, hours, Instagram, delivery fee, tax, and switch payment methods on/off.
- **Admin → Menu:** replace sample dishes with your real menu (add your Zomato dishes + photo URLs), set prices, veg/non-veg, bestsellers, sold-out.
- **Admin → Coupons:** edit offers.
- Keep the admin page open on the counter phone/tablet — new orders flash with a sound alert.
- QR table ordering: print QR codes pointing to `your-site/menu?table=1`, `?table=2`, etc. (free QR generator: any "QR code generator" site).

## Local run (optional, for testing on your computer)
```bash
npm install
cp .env.example .env.local   # fill your values
npm run dev                  # open http://localhost:3000
```

## Notes
- Without Supabase keys the site still works with sample data saved in the browser (good for demo). With Supabase keys, orders/menu are stored in your database.
- Never put `RAZORPAY_KEY_SECRET` or `SUPABASE_SERVICE_ROLE_KEY` in frontend code or share them — only in Vercel Environment Variables.
- For stronger security later, enable Supabase Auth (phone OTP) for customers/admin and tighten the RLS policies in `supabase/schema.sql`.
# redeploy
