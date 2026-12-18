# Deploying Love Without Bias

There are two supported routes:

- **A. Vercel + Neon + Cloudflare R2.** This is the recommended route: it needs no servers to maintain, and every service has a free tier to start on.
- **B. Your own VPS**, using Docker for Postgres, PM2 to run the app and Nginx in front of it.

Both routes use the same environment variables. They are all listed in `.env.example`.

---

## Environment variables

| Variable                                                               | Required       | Notes                                                                                      |
| ---------------------------------------------------------------------- | -------------- | ------------------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_SITE_URL`                                                 | yes            | e.g. `https://www.lwb.org`, with no trailing slash                                         |
| `DATABASE_URL`                                                         | yes            |                                                                                            |
| `PAYLOAD_SECRET`                                                       | yes            | 32+ random characters (`openssl rand -hex 32`)                                             |
| `PAYMENTS_MODE`                                                        | yes            | `test` or `live`                                                                           |
| `PAYSTACK_SECRET_KEY`                                                  | payments       | `sk_test_…`/`sk_live_…` must match `PAYMENTS_MODE`; also signs the webhooks                |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`                           | (switched off) | Stripe is commented out in `src/lib/payments/index.ts`; ignored until it is turned back on |
| `CRON_SECRET`                                                          | yes            | 16+ random                                                                                 |
| `EMAIL_FROM`, `EMAIL_FROM_NAME`                                        | yes            | The sender shown on receipts, e.g. `support@lwbprojects.org`                               |
| `RESEND_API_KEY` _or_ `SMTP_*`                                         | yes            | Without one of these, emails are only logged                                               |
| `S3_BUCKET`, `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | Vercel: yes    | Image uploads (R2). Leave empty on a VPS to store them on disk                             |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`                              | first run only | Creates the first Super Admin                                                              |

## Database migrations

- **Locally,** Payload syncs the schema automatically.
- **In production,** the schema only changes through committed migrations in `src/migrations/`.

When you change a collection or a field:

```bash
pnpm migrate:create describe-change   # writes src/migrations/<date>_describe-change.ts
git add src/migrations && git commit
```

Deploys then run `pnpm migrate` before the build. On Vercel this is already set up in `vercel.json`.

---

## A. Vercel + Neon + Cloudflare R2

1. **Neon (database):** create a project at neon.tech and copy the **pooled** connection string into `DATABASE_URL`.
2. **Cloudflare R2 (images):**
   1. In R2, create a bucket such as `lwb-media`.
   2. Under _Settings → Public access_, enable the r2.dev URL or connect a custom domain.
   3. Under _R2 → Manage API tokens_, create a token with _Object Read & Write_ on that bucket.
   4. Set the variables: `S3_BUCKET=lwb-media`, `S3_ENDPOINT=https://<account-id>.r2.cloudflarestorage.com`, and the key ID and secret from the token.
3. **Vercel:**
   1. Import the GitHub repo. The framework is detected as Next.js.
   2. Add every variable from the table above under _Settings → Environment Variables_.
   3. Deploy. The build runs the migrations, then `next build`.
   4. The daily cron job (06:00 UTC; Vercel Hobby allows only daily) in `vercel.json` (it re-checks pending donations) is registered automatically. Vercel sends `CRON_SECRET` with each call.
4. **First admin and content:** from your machine, with the production variables in a local `.env.production`, run:

   ```bash
   set -a; . ./.env.production; set +a
   pnpm seed          # creates the admin and demo content
   ```

   Then sign in at `https://<your-domain>/admin`, **change the admin password**, and replace the demo content.

   > **Seeding a live site: read this first.**
   >
   > - `pnpm seed:reset` deletes all site content **and its image files in the bucket**, then reloads the demo content. Team edits in the admin are lost, and the site settings go back to the defaults (analytics off).
   > - Every `payload.create`/`payload.update` that uploads a file must get its **own** `context` object (`context: { ...context }`), never one shared object. The storage plugin keeps the uploaded file on `req.context`; with a shared object, every upload after the first creates the media record but never writes the file to the bucket, and the seed still reports success. (Fixed in `src/seed/index.ts` and `src/seed/add-fundraisers.ts` on 10 Dec 2026, after it broke every image on the live site.)
   > - After seeding, check the images really are in the bucket: open `https://<your-domain>/api/media?limit=100`, then load a few of the `url`s. Each must return the image, not a 404.
   > - The seed does not clear the site's page cache. **Redeploy** afterwards, or pages keep showing old content and old image addresses.

5. **Domain and SSL:** in Vercel, open _Settings → Domains_, add your domain and set the DNS records it shows you. Vercel issues the SSL certificate automatically.

---

## B. VPS (Ubuntu) with Docker, PM2 and Nginx

```bash
# 1. Install the tools
curl -fsSL https://get.docker.com | sh
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash && nvm install 24
npm i -g pnpm pm2
sudo apt install -y nginx certbot python3-certbot-nginx

# 2. Get the app and start Postgres
git clone https://github.com/Chioma31/Orphaned-NGO.git && cd Orphaned-NGO
cp .env.example .env    # fill it in; use a strong DB password in docker-compose.yml too
pnpm install --frozen-lockfile
pnpm db:up

# 3. Build and run
pnpm migrate && pnpm build
pnpm seed               # first time only
pm2 start ecosystem.config.cjs && pm2 save && pm2 startup
```

**Nginx config** (`/etc/nginx/sites-available/lwb`; link it into `sites-enabled`):

```nginx
server {
  server_name lovewithoutbias.org www.lovewithoutbias.org;
  client_max_body_size 20M;          # image uploads
  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

**SSL:** `sudo certbot --nginx -d lovewithoutbias.org -d www.lovewithoutbias.org`. The certificate renews automatically.

**Hourly cron** (`crontab -e`):

```
0 * * * * curl -fsS -H "Authorization: Bearer <CRON_SECRET>" https://lovewithoutbias.org/api/cron/reverify-donations > /dev/null
```

**Updating the app:**

```bash
git pull && pnpm install --frozen-lockfile && pnpm migrate && pnpm build && pm2 reload lwb
```

---

## Paystack

The donate form takes payments only once `PAYSTACK_SECRET_KEY` is set.

1. Paystack dashboard → _Settings → API Keys & Webhooks_: copy the secret key into `PAYSTACK_SECRET_KEY`, and set the **Webhook URL** to `https://<your-domain>/api/webhooks/paystack`. (The callback URL can stay empty: each payment sends its own.)
2. Donations are in **dollars only** (any international card). USD must be enabled on your Paystack account: ask Paystack support. Until it is, every payment is refused.
3. Going live: activate your business, then set `PAYMENTS_MODE=live` and the live `PAYSTACK_SECRET_KEY=sk_live_…`, and set the webhook URL again under the live keys.

**Stripe (switched off)**: to turn it back on, uncomment it in `src/lib/payments/index.ts` and `src/env.ts`, then:

1. Stripe dashboard → _Developers → Webhooks_ → add an endpoint: `https://<your-domain>/api/webhooks/stripe`, with events `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired` and `invoice.paid`. Copy its signing secret into `STRIPE_WEBHOOK_SECRET`.
2. Going live: activate your account, then set `PAYMENTS_MODE=live`, the live `STRIPE_SECRET_KEY=sk_live_…` and the live endpoint's `whsec_…`. Stripe has charity discounts: contact their support with your charity registration.

After switching to live keys, redeploy (the TEST MODE banner disappears) and make one small real donation to confirm the receipt email and the admin record.

---

## Backups

- **Neon:** point-in-time restore is built in. For extra safety, take a weekly `pg_dump` (below).
- **VPS:** take a nightly dump with cron:
  ```
  0 2 * * * docker compose -f /home/<user>/Orphaned-NGO/docker-compose.yml exec -T db pg_dump -U ngo ngo | gzip > /backups/lwb-$(date +\%F).sql.gz
  ```
  Keep copies off the server too, for example in an R2 bucket or another cloud.
- **Images:** R2 is durable. On a VPS, back up the `media/` folder together with the database dump.
- **Restore:** `gunzip -c backup.sql.gz | docker compose exec -T db psql -U ngo ngo`

## Go-live checklist

- [ ] Real content and photos are in place. `TODO-CONTENT.md` is empty.
- [ ] The admin password has been changed, and staff accounts have the right roles.
- [ ] Paystack is on live keys, the webhook URL is set, and a test donation got its receipt.
- [ ] Email sends from your domain: the SPF/DKIM records for Resend or SMTP are verified.
- [ ] `NEXT_PUBLIC_SITE_URL` is the real domain. `/sitemap.xml` and `/robots.txt` load.
- [ ] Analytics is switched on in _Site settings_, if you want it.
- [ ] Backups are running.
