# Hangout — account and credential setup

This is the exact checklist for connecting the real services. Do the steps in order and
tell me which ones are done. Never send a database password, service-role key, or Apple
`.p8` file in chat; put secrets directly into the Supabase dashboard or `.env.local`.

**Launch plan:** Nouakchott + Los Angeles, Android and iOS. Recommended Supabase region:
`eu-central-1` (Frankfurt) because Nouakchott is the first density market; LA traffic is
acceptable, and we can add read replicas later if LA becomes primary.

---

## 1. Supabase

1. Go to https://supabase.com/dashboard and create a project:
   - Name: `hangout`
   - Region: `eu-central-1`
   - Database password: generate a strong password and store it in your password manager.
2. Wait for provisioning, then open **Project Settings → API**.
   - Copy the **Project URL** (for example `https://abcdefgh.supabase.co`).
   - Copy the **publishable key** (`sb_publishable_...`) or the legacy `anon` key.
   - Do **not** copy the `service_role`/secret key into the app.
3. Open **Authentication → Providers**:
   - Enable **Google** (paste the Web Client ID + Client Secret from step 2 below).
   - Enable **Apple** (paste the Services ID + generated secret from step 3 below).
   - Keep **Email** enabled as fallback.
4. Open **Authentication → URL Configuration**:
   - Site URL: `https://<your-vercel-domain>`
   - Redirect URLs (add all):
     - `http://localhost:5173`
     - `http://localhost:5173/auth/callback`
     - `https://<your-vercel-domain>`
     - `https://<your-vercel-domain>/auth/callback`
     - `com.hangout.app://auth/callback`
5. Open **Authentication → Settings**:
   - Disable anonymous sign-ins.
   - Keep email confirmations enabled.
   - Enable TOTP MFA.
   - Keep the JWT expiry at 3600 seconds.
6. Open **Project Settings → API → Project Ref** and copy the ref (the subdomain part of
   the URL).
7. Send me: **project URL**, **publishable key**, **project ref**, and **region**.
   If you want me to apply migrations automatically, create a Supabase **personal access
   token** at https://supabase.com/dashboard/account/tokens with the shortest expiry and
   send it separately; revoke it when the migrations are applied.

We will enable PostGIS, pgvector, storage buckets, RLS and Realtime through migrations,
not manual clicking.

---

## 2. Google Cloud (Google sign-in)

1. Go to https://console.cloud.google.com and create/select a project named `Hangout`.
2. Open **APIs & Services → OAuth consent screen**:
   - User type: **External**
   - App name: `Hangout`
   - User support email: your email
   - Developer contact: your email
   - Authorized domains: add your Vercel domain and `<project-ref>.supabase.co`
   - Scopes: `openid`, `.../auth/userinfo.email`, `.../auth/userinfo.profile`
   - Add test users while the app is in testing.
3. Open **APIs & Services → Credentials → Create credentials → OAuth client ID**:
   - Type: **Web application**
   - Name: `Hangout Web`
   - Authorized JavaScript origins:
     - `http://localhost:5173`
     - `https://<your-vercel-domain>`
   - Authorized redirect URI:
     - `https://<project-ref>.supabase.co/auth/v1/callback`
   - Create it and copy the **Client ID** and **Client Secret**.
4. In Supabase: **Authentication → Providers → Google** → paste the Client ID and Secret.
   Send me only the **Client ID**; leave the secret in Supabase.
5. Optional for later native Google Sign-In:
   - Create an **Android** OAuth client with package `com.hangout.app` and the debug/release
     SHA-1 fingerprints. We will generate the fingerprints after the Android build.
   - Create an **iOS** OAuth client with bundle ID `com.hangout.app`.
   - Add those client IDs to the Supabase Google provider as a comma-separated list.

Google brand verification can take a few business days; test users can sign in
immediately while the app is in testing.

---

## 3. Apple Developer (Apple sign-in + iOS)

1. Sign in to https://developer.apple.com/account.
2. **Certificates, Identifiers & Profiles → Identifiers → App IDs**:
   - Create an explicit App ID: `com.hangout.app`
   - Enable **Sign in with Apple**, **Push Notifications**, and **Associated Domains**.
3. **Identifiers → Services IDs**:
   - Create `com.hangout.app.web`
   - Enable **Sign in with Apple**
   - Configure:
     - Domains: `<project-ref>.supabase.co` and your Vercel domain
     - Return URL: `https://<project-ref>.supabase.co/auth/v1/callback`
4. **Keys**:
   - Create a key named `Hangout Sign in with Apple`
   - Enable **Sign in with Apple**, download the `.p8` file once, note the **Key ID**.
5. In Supabase: **Authentication → Providers → Apple**:
   - Client IDs: put the **Services ID** first (`com.hangout.app.web`), then the App ID
     (`com.hangout.app`) if you also use native iOS sign-in.
   - Team ID: your 10-character Apple Team ID.
   - Key ID: the Key ID from the key.
   - Paste the `.p8` contents where Supabase asks for the secret (or use Supabase's
     generator). The Apple client secret expires every 6 months; set a reminder.
6. **App Store Connect**:
   - Create a new app: name `Hangout`, bundle ID `com.hangout.app`, SKU `hangout-001`.
   - Primary language: English (French/Arabic localizations can be added).
   - Category: Social Networking; age rating 17+.
   - Privacy policy and support URLs: use your Vercel pages for now.
   - Create an **App Store Connect API key** (Users and Access → Integrations) with the
     App Manager role if you want CI/TestFlight automation; send the Issuer ID and Key ID,
     keep the `.p8` secure.

Send me: **Team ID**, **Services ID**, **Key ID**, and confirmation that the App ID and
Services ID are configured. Do not paste the `.p8` file into chat; put it in Supabase.

---

## 4. Cloudflare (R2 for clips + Workers AI)

1. Create a free account at https://dash.cloudflare.com.
2. Open **R2 Object Storage**:
   - Create a bucket named `hangout-media`.
   - Create an R2 API token: **Manage R2 API Tokens → Create API token**.
   - Permissions: **Object Read & Write**, restricted to `hangout-media`.
   - Note the **Access Key ID**, **Secret Access Key**, and endpoint
     `https://<account-id>.r2.cloudflarestorage.com`.
3. Open **Workers & Pages → Workers AI** and enable it.
   - Create an API token with Workers AI access (or use an account-scoped token).
   - Note the **Account ID** and token.
4. Optional: create a **Turnstile** site for CAPTCHA on web and note the site key/secret.
5. Do not put R2 secrets in Vite environment variables. They belong in Supabase Edge
   Function secrets:
   - `R2_ACCOUNT_ID`
   - `R2_ACCESS_KEY_ID`
   - `R2_SECRET_ACCESS_KEY`
   - `R2_BUCKET=hangout-media`
   - `CF_AI_TOKEN`
   - `CF_ACCOUNT_ID`

Send me: **Cloudflare Account ID**, **bucket name**, and confirmation that the R2 and
Workers AI tokens exist. Put the secrets in Supabase Edge Function secrets (or a secure
password manager); we can wire them together.

---

## 5. Vercel

1. Confirm the production deployment URL from your Vercel dashboard.
2. **Project → Settings → Environment Variables**:
   - `VITE_SUPABASE_URL` = your Supabase project URL
   - `VITE_SUPABASE_PUBLISHABLE_KEY` = your publishable key
3. Redeploy after adding the variables.
4. Send me the **production URL**. We will add:
   - `/.well-known/apple-app-site-association` for iOS universal links
   - `/.well-known/assetlinks.json` for Android App Links
   - privacy policy, terms, support pages

If you have a custom domain, add it in Vercel → Domains and tell me the domain. If not,
we can launch on the `*.vercel.app` URL and add a domain later.

---

## 6. Domain + email (optional for dev, required for production)

You do **not** need these to start coding. Supabase's default auth email limit is
2 emails/hour, which is only suitable for testing.

For launch:
1. Buy a domain (Cloudflare Registrar, Namecheap, etc.). A `.app`, `.city`, or
   `joinhangout.*` domain is fine.
2. Create a free **Resend** account (https://resend.com) and verify the domain by adding
   the SPF/DKIM DNS records it gives you.
3. In Supabase: **Authentication → Emails → SMTP Settings**:
   - Host: `smtp.resend.com`
   - Port: `465`
   - Username: `resend`
   - Password: your Resend API key
   - Sender: `hello@<your-domain>`
4. Send me the domain and confirm SMTP is configured. Do not send the Resend API key in
   chat.

If you don't have a domain yet, we can use the Vercel subdomain and Supabase's default
email for the first internal test, then switch to Resend before inviting users.

---

## 7. What to send me (checklist)

- [ ] Supabase: project URL, publishable key, project ref, region
- [ ] Supabase personal access token (only if you want automated migrations; shortest expiry)
- [ ] Google: Web Client ID (secret stays in Supabase)
- [ ] Apple: Team ID, Services ID, Key ID (`.p8` stays in Supabase)
- [ ] Cloudflare: Account ID, bucket name (secrets stay in Supabase)
- [ ] Vercel: production URL
- [ ] Domain (if you have one) and whether Resend/SMTP is set up
- [ ] Confirm the launch city pair: **Nouakchott + Los Angeles**

Once those are in, I will:
1. Apply the schema/PostGIS/pgvector/storage/RLS migrations.
2. Wire Google/Apple deep links and test sign-in on web + Android.
3. Add the place/postcard/chat schema and real data.
4. Build the first LA + Nouakchott seed map.
