# Hangout — Product Research & Build Proposal

**Date:** 10 December 2026  
**Status:** Research and proposal only. No product code changed yet.  
**Working name:** Hangout (repository: `corner`)  
**Launch cities:** Nouakchott + Los Angeles  
**Platforms:** Android + iOS (Capacitor), plus web/PWA  
**Goal:** Turn the existing map-first prototype into a real mobile social app: a visual, social layer for real places, built on Supabase and free/low-cost services.

---

## 1. Executive summary

The opportunity is **not** “another Instagram” or “another Google Maps.” It is a **map-first social discovery app** where a place is a living profile:

> Open the map → tap a place → watch real clips/photos from people who were there → see who is going → make or join a plan → chat → show up → post a postcard.

The strongest market gap is spatial discovery. Instagram and TikTok make you search a place by name and scroll a global feed. Google Maps gives you reviews but a weak social graph. Snap Map shows where friends are but not what a place feels like. Mapstr and Beli prove people want social place lists, but neither is video-first, plan-first, or chat-first.

The launch pair is **Nouakchott + Los Angeles**. Nouakchott is the density market: local place data is thin on Google Maps, Instagram/TikTok search is poor for local spots, French/Arabic are underserved, Android dominates, and WhatsApp is the sharing layer. Los Angeles is the cultural showcase: a dense, visually driven place scene where “postcards” and plans can prove the format. Do not launch globally; build density in these two cities first.

### Recommended product shape

- **Map-first, mobile-first**: full-screen MapLibre map, bottom-sheet place profiles, bottom navigation.
- **Postcards, not a TikTok clone**: 9:16 photos/clips attached to real places, with place tags, vibe tags, sounds, saves, and “make this a plan.”
- **Plans + chat**: the existing hangout model becomes the action layer; friends and plan chats live in the Friends tab.
- **Real profiles**: avatar or photo, bio, city, interests, favourite spots, postcards, upcoming plans, mutual friends.
- **Arabic + French + English** from day one, with proper RTL and an Arabic typeface.
- **AI as a concierge, not a gimmick**: “where should we go tonight?”, automatic vibe tags, captions/translation, semantic search, moderation.
- **Supabase core + free/low-cost edge services**: Supabase Auth/Postgres/PostGIS/pgvector/Storage/Realtime/Edge Functions; Cloudflare R2 for video; OpenFreeMap/Photon for maps; DiceBear for avatars; Gemini/Workers AI for AI.

### The hard truth

A “real app, not a mockup” with video, chat, maps, AI, moderation, Arabic/French, and app-store distribution is **not a one-session build**. A realistic production MVP for one city is **8–12 weeks for a small team**, longer solo. The current repo is a good prototype, but it is a desktop-first web app with local preview data, no native wrapper, no media storage, no i18n, no chat, and no live Supabase project.

We can start immediately once the accounts/credentials in §13 are available.

---

## 2. Research method and limitations

### What was done

- Used **crawl4ai 0.9.6** with Playwright Chromium to crawl competitor product pages and capture their positioning/features.
- Used official documentation for Supabase, Capacitor, Cloudflare, Google Gemini, DiceBear, OpenFreeMap, Photon and Nominatim.
- Checked current npm versions for the proposed mobile/i18n/avatar stack.
- Reviewed the existing codebase: React 19 + Vite, MapLibre/OpenFreeMap, Supabase client with Auth/RLS/Realtime code paths, demo mode, design tokens.

### Limitations

- The public web search API was unavailable (HTTP 402), so the research used direct page crawls and official docs instead.
- Snapchat’s Snap Map feature page returned 404; Nextdoor returned an empty page. Snap Map/Zenly lessons are therefore stated at the level of well-known market patterns rather than page quotes.
- Competitor pages are marketing pages, not internal metrics. Claims such as user counts are the competitors’ own.
- App-store and OAuth setups require account access that cannot be created from this repo.

---

## 3. Competitive landscape

| Product | Core loop | Strength | What we borrow | Gap / opportunity |
|---|---|---|---|---|
| **Instagram / TikTok** | Post short video, follow creators, search place tags | Creation tools, sounds, algorithmic reach | 9:16 media, sounds, saves, place tags, auto-captions | Place discovery is keyword-first, not map-first; no “who’s going now”; local African places are poorly covered |
| **Snap Map** | See friends and heatmap on a map | Social map, location context | Map as home screen, friends’ presence, privacy controls | Location sharing alone is thin; privacy backlash; no lasting place content or plans |
| **Zenly** | Live friend map | Playful map, presence | Playful map pins, “now” status | Standalone location sharing was not durable; battery/privacy issues |
| **Mapstr** | Save places, follow friends’ maps, organize lists | 4M+ users, 105M+ saved places, import from Instagram/TikTok, AI matching, collaborative maps | Place saving, friend maps, Instagram/TikTok import, AI suggestions | No video-first place profiles, no real-time plans/chat; travel/list-centric |
| **Beli** | Rank restaurants, follow friends’ lists | Social proof, structured lists, maps | Friend recommendations, ranked lists, place detail pages | Food-only; no video, chat, events or real-time social layer |
| **Foursquare / Swarm** | Check in, discover POIs | POI data, check-in history | Check-ins, place data, “been here” | Check-in fatigue; gamification is not enough; weak media/social graph |
| **Google Maps / Yelp** | Search, reviews, photos | Place coverage, reviews, navigation | Reviews, photos, opening hours, directions | Social graph weak; no short-form video; no plans/chat |
| **Partiful** | Create invite, RSVP, see who’s going | Beautiful invites, one link, event discovery | Event creation, RSVP, “friends going”, share link | No map-first place discovery, no everyday place content |
| **Posh** | Discover events, buy tickets, organizer tools | Event culture, ticketing, organizers | Event pages, discovery, organizer tools | Nightlife/events only; no everyday places or map social layer |
| **Meetup** | Interest groups and events | Trust, recurring communities | Group/event creation, interest filters | Dated UX; not map-first; not visual/local-first |
| **Timeleft** | Structured dinners/drinks with strangers | 4M+ members, 7 languages, AI assistant, safety framing | AI concierge, structured meetups, language support | No UGC place content; not map-first; users don’t choose the place |
| **BeReal / Locket** | Authentic daily photos, close friends | Intimacy, low-pressure sharing | Authenticity, close-friend graph, “now” moments, widgets later | No place discovery; no plans/chat; not a local guide |
| **Atlas Obscura** | Curated hidden wonders | Editorial wonder, place stories | Curated “hidden gem” layer, place storytelling | No social graph, real-time plans or UGC video |
| **Wanderlog** | Collaborative trip itinerary + map | 1M+ users, map + itinerary + AI, bookings | Map + list + itinerary, AI planning | Travel planning, not local social; no video/chat/place social layer |

### Lessons that matter

1. **Density wins.** A map with 50 great Nouakchott spots is more useful than 5,000 empty global pins.
2. **Place data is a product.** OSM/Photon is a starting point, but names, categories, hours, and duplicates need curation and user corrections.
3. **Social proof beats star ratings.** Beli and Mapstr show that friends’ taste is more trusted than anonymous reviews.
4. **Video is the cost center.** A free Supabase project has 1 GB storage; video will blow through it. Storage/egress must be offloaded to R2 and clips must be short/compressed.
5. **Location is sensitive.** Snap Map and Zenly show the engagement upside and the privacy risk. Default to coarse/ghost/expiring location, never continuous background tracking without a clear user benefit.
6. **Events and places are different jobs.** Partiful/Posh win events; Mapstr/Beli win places. Hangout can connect them: a place profile leads to a plan, and a plan leads to a place profile.
7. **Chat is expected but hard to displace.** Do not try to replace WhatsApp. Make sharing to WhatsApp one tap, and provide in-app chat for plans and friends.
8. **Authenticity is scarce.** BeReal’s “no filters, no staging” positioning works because it is constrained. Hangout should allow real, unpolished postcards, not only polished content.
9. **Import is a growth loop.** Mapstr explicitly imports saved places from Instagram/TikTok. Hangout should let users paste a link and turn it into a place pin.
10. **Local language and trust matter.** French/Arabic, WhatsApp sharing, and local moderation will beat a translated global app.

---

## 4. Product thesis and positioning

### One-line positioning

> **Hangout is the map where your city becomes a feed.** See real places through short postcards from real people, then turn a place into a plan with your friends.

### What makes it different

- **Place-first, not creator-first.** The primary object is a place, not a profile or a video. The feed serves the map.
- **Postcards, not Reels.** A postcard is a 9:16 photo/clip tied to a place, with a vibe, a sound, and a “plan here” action. It is designed to be saved, not to maximize watch time.
- **Action layer.** Every place can become a plan; every plan has a chat; every plan can produce a postcard. This closes the loop from discovery to real life.
- **Local social graph.** Friends’ taste and presence are the ranking signal, not global virality.
- **Bilingual by design.** Arabic and French are first-class, including RTL and Arabic typography.
- **AI that reduces decisions.** The concierge answers “where should we go?” with real places and reasons, not generic chat.

### Target users

1. **Nouakchott young adults (18–30)** who already use Instagram/TikTok/WhatsApp and want to find places and people.
2. **Friend groups** planning evenings, coffee, walks, football, beach, food.
3. **Newcomers/expats** who want to discover trusted local spots quickly.
4. **Local creators** who want their place recommendations to be discoverable and useful.
5. **Small venues** (later) who want a place profile and events, not ads.

### Core loops

**Discovery loop**
Map → place profile → postcards → save/share → “plan here” → invite friends → show up.

**Creation loop**
Visit place → capture postcard → add place/vibe/sound → publish → friends see it → save/plan.

**Social loop**
Add friend → see their map/favourites/postcards → chat → make a plan → post a postcard together.

### Success metrics

- Activation: first place saved or first postcard posted within 24h.
- Density: weekly active users per city and per place.
- Social: friend requests accepted, plan invites sent, plan chats created.
- Real-world: plans completed/check-ins, repeat visits.
- Content: postcards per active place per week; saves per postcard.
- Retention: D7/D30; “map opens per week”.
- Safety: reports per 1k postcards; time to moderation; blocked users.

---

## 5. Feature proposal

### MVP — “Real app in one city”

**Auth and onboarding**
- Google and Apple sign-in; email/password fallback for users without either.
- Username, display name, city, languages, avatar/photo, interests.
- Age gate and terms/privacy acceptance.
- Account deletion and data export from settings.

**Profiles and friends**
- Profile: avatar/photo, bio, city, interests, favourite spots, postcards, upcoming plans, mutual friends.
- Friend requests, accept/decline, remove, block.
- Privacy: public profile, friends-only profile, hide location, hide saves, ghost mode.
- Friends tab: friends, requests, DMs, plan chats.

**Map and places**
- Full-screen real map (MapLibre + OpenFreeMap), device location, “near me”.
- Place search (Photon) with cached results, category filters, clustering.
- Place profile: name, category, address, hours (if available), photos/clips, vibe tags, saves, “been here”, upcoming plans, directions.
- User-created places for spots missing from OSM; duplicate detection and moderation.
- Save to collections (“Date night”, “Coffee”, “Beach”, “Study”).
- Import a place from an Instagram/TikTok/Google Maps link (parse title/URL; user confirms pin).

**Postcards**
- Capture photo or 10–20s clip with native camera; trim; cover frame.
- Place tag, caption, vibe tags, sound (original audio or curated royalty-free).
- Publish to place profile and “Nearby” feed.
- Save, like, share to WhatsApp/Instagram, report.
- Auto-captions for accessibility (AI, optional).
- Low-data mode: thumbnails first, tap to play; mute by default.

**Plans**
- Create plan at a place: title, time, capacity, public/friends-only.
- Join/leave/cancel; host edit; participant list; plan chat.
- Check-in when there; post a postcard from the plan.
- “Make it a plan” from any postcard/place.

**Chat**
- 1:1 DM, plan group chat.
- Text, photo, place share, link previews later.
- Realtime delivery, typing/presence, read receipts, push notifications.
- Message requests/privacy; block/report; no end-to-end encryption in MVP (be explicit).

**Arabic / French / English**
- Full UI translation, language switcher, locale-aware dates/numbers.
- RTL layout for Arabic; Arabic typeface; French copy reviewed by a native speaker.
- AI translation of captions/comments as an opt-in, clearly labelled.

**AI**
- “Where to?” concierge: 3 real places with reasons, based on mood/time/budget/group/location.
- Vibe tags and caption suggestions from the postcard.
- Semantic search: “quiet cafe with wifi near the corniche”.
- Auto-captions/translation.
- Moderation assist and report triage.
- AI avatar stylization later; deterministic avatars first.

**Safety and trust**
- Report/block, moderation queue, hidden content, ban.
- Location consent, coarse location by default, ghost mode, expiry.
- Privacy policy, terms, community guidelines, age gate.
- No anonymous posting in MVP.

### V1 — after density

- “Now” layer: friends’ current place (opt-in), hot spots, live plans.
- Sounds library and trending sounds (licensed/royalty-free only).
- Collaborative collections and shared maps.
- Place owner/business profiles (claim, hours, events).
- Push notifications for friends’ plans, saves, messages.
- Offline/low-data mode; download a city pack.
- Share sheets and QR codes; WhatsApp invite links.
- Web/PWA version plus Android/iOS apps.

### Later

- Ticketing/payments for events.
- Creator monetization/affiliate links for venues.
- Booking/reservations.
- Live audio/video rooms.
- AR place labels.
- Recommendations across cities.
- Business analytics.

### Explicitly out of scope for MVP

- Global city coverage.
- Music licensing marketplace.
- End-to-end encrypted chat.
- Payments/ticketing.
- Anonymous confessions.
- Dating-style matching.
- AI-generated fake places/reviews/users.
- Background location tracking.

---

## 6. Mobile strategy: Capacitor first

### Recommendation: wrap the existing React/Vite app with **Capacitor 9**, not a React Native rewrite.

Why:
- The design system and MapLibre UI are already web/React; Capacitor preserves them.
- Capacitor 9’s Camera plugin (9.0.1) supports `takePhoto`, `recordVideo`, `chooseFromGallery`, and in-app editing — enough for postcards.
- Geolocation (9.0.0) supports foreground location, watch position, permissions, and Android 17’s system location button.
- Official plugins cover Push Notifications, Browser, App/deep links, Haptics, Share, Filesystem, Preferences, Network, Status Bar, Keyboard, Splash Screen.
- Supabase JS works inside the WebView; use PKCE, system browser OAuth, deep links, and secure session storage.
- One codebase for web/PWA and both app stores.

Trade-offs:
- WebView video feeds can be slower than native; keep clips short, preload only the next card, and avoid heavy filters.
- iOS builds require macOS/Xcode; Windows cannot build iOS locally. Use GitHub Actions macOS runners (public repo) or a Mac.
- App Store review for UGC/social/location needs moderation, reporting, account deletion and privacy labels.
- If the feed later needs native-level performance, move only the feed to React Native/Expo; do not rewrite the whole app.

### Native shell checklist

- Capacitor 9.1.1 core/CLI/iOS/Android.
- `@capacitor/camera` 9.0.1, `@capacitor/geolocation` 9.0.0, `@capacitor/push-notifications` 9.0.2, `@capacitor/app` 9.0.2, `@capacitor/browser` 9.0.2, `@capacitor/haptics` 9.0.0, `@capacitor/share` 9.0.2, `@capacitor/filesystem` 9.0.0, `@capacitor/preferences` 9.0.2, `@capacitor/network` 9.0.2, `@capacitor/status-bar` 9.0.2, `@capacitor/keyboard` 9.0.0, `@capacitor/splash-screen` 9.0.2.
- `@capacitor-community/background-geolocation` 2.0.0 only if we add opt-in continuous presence; otherwise foreground location only.
- `@aparajita/capacitor-secure-storage` 8.0.1 for the Supabase session in Keychain/Keystore. Do not rely on plain WebView localStorage for production.
- App IDs: `com.<brand>.app`; deep link scheme `com.<brand>.app://auth/callback`; universal links `https://<domain>/auth/callback`.
- Apple: App ID + Services ID + `.p8` key; rotate the Apple client secret every 6 months.
- Google: web client ID + Android client ID (SHA-1) + iOS client ID; native Google Sign-In via OS Credential Manager / GoogleSignIn.
- Push: FCM for Android, APNs for iOS; store device tokens in Supabase.

### Mobile UX

- Bottom nav: **Map · Nearby · Create · Friends · Profile**.
- Map is home; place opens a bottom sheet, not a new page.
- Full-screen postcard viewer with progress bars, sound pill, place tag, save/plan/share.
- Camera opens directly from the center Create button; place is pre-filled from the current map center or nearest place.
- Safe areas, 44px touch targets, 16px inputs (avoid iOS zoom), no horizontal scroll.
- Offline: show cached city, saved places, last postcards; queue uploads.
- Haptics on save/join; reduced motion respected.

---

## 7. Technical architecture

### Client

- React 19 + Vite 8 + TypeScript 7 (existing).
- React Router for real routes (`/map`, `/place/:id`, `/profile/:id`, `/friends`, `/chat/:id`, `/create`).
- TanStack Query 5.108 for server cache, retries, infinite feeds; Zod 4.6 for runtime validation.
- i18next 27 + react-i18next 18 for EN/FR/AR; RTL via `dir` and CSS logical properties.
- DiceBear 9.4.3 for deterministic avatars (self-hosted packages; commercial use).
- MapLibre GL 6 + OpenFreeMap; no Google Maps lock-in.
- Motion (existing) for sheet/story transitions; reduced motion.
- Sentry Capacitor 4.6 + Sentry React 10.76.2, plus PostHog for errors/analytics (deferred to observability phase).

### Supabase

- **Auth**: Google, Apple, email/password; PKCE; email confirmation; password reset; TOTP MFA; CAPTCHA/Turnstile; rate limits.
- **Postgres**: profiles, friendships, blocks, places, place_media, saves, plans, participants, conversations, messages, visits, notifications, reports, moderation queue, media assets, sounds, AI cache.
- **PostGIS**: `geography(Point,4326)` on places; GiST index; `st_dwithin` for nearby queries; viewport queries with bounding boxes.
- **pgvector**: embeddings for semantic place search and recommendations; store model/version.
- **Storage**: avatars (public read, owner write), postcard thumbnails (public read), private originals; RLS on `storage.objects`; signed URLs for private media.
- **Realtime**: private Broadcast/Presence channels for chat typing/presence and plan activity; Postgres Changes only where needed; RLS on `realtime.messages`; keep JWT lifetimes short.
- **Edge Functions**: AI calls, R2 presigned URLs, feed ranking, moderation, push fan-out, place import, rate limiting. 150s wall clock / 2s CPU on Free; 500k invocations/month.
- **Cron**: trending scores, expired stories, moderation SLA, cleanup.

### Media pipeline

1. Native camera records a 10–20s clip or takes a photo.
2. Client trims/crops; generates a cover thumbnail; strips EXIF.
3. Edge Function validates size/type/duration and returns a presigned R2 PUT URL.
4. Client uploads original to **Cloudflare R2** (10 GB free, free egress, 1M writes/10M reads).
5. A job writes metadata to Supabase (`media_assets`, `place_media`), generates thumbnails (client or Edge), and runs moderation.
6. Playback uses signed R2 URLs; thumbnails from Supabase Storage/CDN.
7. Later: add transcoding (Cloudflare Stream/Mux) when volume justifies cost.

Why not Supabase Storage for video: Free is 1 GB and image transformations are not included; video would exhaust it quickly. Use Supabase for metadata/thumbnails, R2 for video bytes. This is still “Supabase handles the app”; R2 is the free media bucket.

### Maps and geocoding

- Tiles: **OpenFreeMap** — free, commercial use allowed, no API key, no view limits, attribution required, no SLA.
- Renderer: MapLibre GL.
- Search: **Photon** (OSM) — free, multilingual, typeahead, reverse geocoding; fair use, can throttle, no guarantee. Cache results; consider self-hosting Photon or Geoapify/MapTiler as paid fallback.
- **Do not use public Nominatim for production autocomplete**: max 1 request/second, no autocomplete, must cache, can be blocked. Use it only for a small, deliberate, cached geocode job if needed.
- Place data: OSM/Photon + user-created spots; store `osm_type`/`osm_id` when available, dedupe by distance/name; allow corrections.
- Device location: Capacitor Geolocation foreground; `watchPosition` only while the map is visible; coarse permission by default; Android 17 location button policy respected.
- Privacy: never show exact live location to non-friends; ghost mode; expire presence after 1–4 hours; no background tracking in MVP.

### AI stack (free-first, privacy-aware)

- **Cloudflare Workers AI**: 10,000 Neurons/day free. Use for embeddings (`bge-m3`), moderation (`llama-guard-3-8b`), captions (`whisper`), small Llama models.
- **Google Gemini API**: free tier for some models (e.g., Gemini 3.8 Flash / 3.5 Flash-Lite at time of research), but free-tier content is used to improve Google products. Do not send private photos/messages to the free tier without explicit consent. Use paid Gemini or Workers AI for user content.
- **Deterministic fallbacks**: rule-based “where to?” suggestions, keyword search, manual vibe tags; AI should enhance, not block the app.
- **Cache**: store AI outputs keyed by prompt/version/place in `ai_cache`; reuse translations and place summaries.
- **Quotas**: per-user daily AI credits; Edge Function rate limiting; never let one user burn the free tier.
- **Label AI**: “Suggested by AI” on concierge answers and auto-tags; users can edit/remove.
- **No fake content**: AI must not invent places, reviews, users or availability; it must cite real place IDs from the database.

### AI features ranked by value

1. **Concierge / decision assistant** — “3 places for tonight under X, quiet, near you, with friends’ saves.” Highest user value.
2. **Semantic search** — natural-language queries over places/postcards; embeddings + PostGIS filters.
3. **Vibe tags & captions** — reduce posting friction; improve discovery.
4. **Translation & auto-captions** — Arabic/French/English; accessibility; muted viewing.
5. **Moderation triage** — text/image safety; human review queue.
6. **Plan-from-postcard** — “make this a plan” prefill; low complexity, high conversion.
7. **AI avatar stylization** — optional, rate-limited, consent-based; use Flux Schnell or similar; not core.

### Dynamic avatars

- Keep the existing four SVG avatar styles as brand styles.
- Add **DiceBear** self-hosted (`@dicebear/core` 9.4.3, `@dicebear/collection` 9.4.3): choose 4–6 styles that match the hand-drawn brand (e.g., Notionists, Lorelei, Adventurer, Micah, Open Peeps, Personas), with brand palette options.
- Deterministic seed = username/user ID; same seed = same avatar; no storage cost.
- Photo avatar: camera/gallery, crop to square, resize to 256/512, upload to `avatars` bucket; RLS owner-only write; public read.
- AI avatar: optional “stylize my photo” with consent, moderation, and a daily quota. Store both original and generated; allow revert.
- Do not make AI avatars the default; deterministic avatars are faster, cheaper and safer.

### Auth, sessions and deep links

- Supabase PKCE flow; `detectSessionInUrl: false` in native; open OAuth in system browser (`@capacitor/browser`), handle `appUrlOpen` via `@capacitor/app`, exchange code with `exchangeCodeForSession`.
- Deep link scheme: `com.corner.app://auth/callback`; universal links: `https://<domain>/auth/callback` with AASA/assetlinks hosted on Vercel.
- Apple native Sign in with Apple on iOS; Google native Credential Manager on Android and GoogleSignIn on iOS; web OAuth fallback.
- Apple only returns the user’s name on first sign-in; capture it and save to profile.
- Store session in Keychain/Keystore via secure storage adapter; never in plain localStorage in production.
- Enable CAPTCHA (Turnstile/hCaptcha) on web; native app attestation later.
- Email: custom SMTP (Resend free tier or similar) because Supabase’s default auth email limit is 2/hour; production checklist recommends custom SMTP (30 new users/hour default).
- MFA TOTP for account security; leaked-password protection is a Pro feature — budget for it at launch.

### Chat design

- Tables: `conversations`, `conversation_members`, `messages`, `message_receipts`, `message_attachments`.
- 1:1 and group/plan chats; message requests from non-friends; block/report.
- Realtime: private Broadcast channel per conversation for messages/typing/presence; RLS on `realtime.messages` checks membership; Postgres as source of truth for history.
- Push: FCM/APNs via Edge Function; respect quiet hours; no message content in push payload by default.
- Media: photos/place cards in chat; video later.
- Pagination and offline queue; retry with idempotency keys.
- No E2EE in MVP; state this clearly in the privacy policy. Add E2EE later if the product needs it.

### Search and ranking

- Nearby: PostGIS `st_dwithin` on a viewport/radius; category filters; distance sort.
- Place search: Photon typeahead + local cache; merge OSM results with user-created places; dedupe.
- Feed: recency + proximity + friend affinity + saves/likes + moderation score + diversity; no endless global feed.
- “Hot” score: unique check-ins + saves + postcards in the last 7 days, decayed by time; not passive tracking.
- AI semantic search: pgvector over place names/descriptions/postcard captions; filter by distance/time/category before ranking.

---

## 8. Data model (proposed)

```text
profiles            id, username, display_name, bio, avatar_url, avatar_style,
                    city, country, locale, interests[], created_at, updated_at
friendships          id, requester_id, addressee_id, status, created_at, accepted_at
blocks               blocker_id, blocked_id, created_at
places               id, osm_type, osm_id, name, category, address, city, country,
                    location geography(Point,4326), source, verified, cover_media_id,
                    vibe_tags[], created_by, created_at, updated_at
place_media          id, place_id, author_id, type, storage_key, thumbnail_key,
                    duration_seconds, caption, sound_id, vibe_tags[], status,
                    created_at, moderated_at
sounds               id, title, artist, license, preview_key, created_at
place_saves          user_id, place_id, collection_id, created_at
collections          id, owner_id, name, visibility, created_at
place_reactions      user_id, place_media_id, reaction, created_at
plans                id, host_id, place_id, title, description, starts_at, capacity,
                    visibility, status, created_at
plan_participants    plan_id, user_id, joined_at, checked_in_at
conversations        id, type, plan_id, created_at
conversation_members conversation_id, user_id, role, joined_at, last_read_at
messages             id, conversation_id, sender_id, body, attachment_id, created_at
message_receipts     message_id, user_id, read_at
media_assets         id, owner_id, bucket, key, mime, bytes, width, height,
                    duration_seconds, status, created_at
notifications        id, user_id, type, payload, read_at, created_at
reports              id, reporter_id, target_type, target_id, reason, status, created_at
moderation_queue     id, target_type, target_id, source, score, status,
                    reviewer_id, decision, created_at
ai_cache             key, model, prompt_hash, response, created_at, expires_at
```

Indexes:
- GiST on `places.location`; btree on `city`, `category`, `created_at`.
- `place_media(place_id, created_at desc)`, `place_media(author_id, created_at desc)`.
- `messages(conversation_id, created_at desc)`.
- `plans(place_id, starts_at)`, `plans(starts_at)`.
- pgvector HNSW/IVFFlat on embeddings when added.
- Unique `(osm_type, osm_id)` where not null; unique lower(username).

RLS rules (summary):
- Profiles: public read of safe fields; owner update; blocked users filtered.
- Places: public read; authenticated insert with moderation; owner edit; admin verify.
- Media: visible if place visible and status published; author edit/delete; signed URLs for private.
- Plans: public/friends visibility; host edit/cancel; participants read; chat members only.
- Messages: conversation members only; sender edit/delete own message within window.
- Saves/collections: owner only; friends can see if collection visibility allows.
- Reports/moderation: reporter sees own; moderators via service role/Edge Function.

Storage buckets:
- `avatars` — public read, owner write, 5 MB max, JPEG/PNG/WebP only.
- `postcard-thumbnails` — public read, owner write, 2 MB max.
- `postcard-originals` — private, owner write, signed read; video via R2.
- `chat-attachments` — private, conversation-member read via signed URL.

---

## 9. Internationalization, RTL and design preservation

### Languages

- **French** (primary local language), **Arabic** (MSA; consider Hassaniya/local phrasing later), **English** (fallback/international).
- `i18next` + `react-i18next`; translation JSON in `src/i18n/{en,fr,ar}.json`; typed keys.
- Detect device language; persist choice in profile + local storage; allow switch in settings and onboarding.
- Locale-aware dates/numbers via `Intl`; Arabic-Indic digits optional (default Western digits for clarity).
- Translate UI first; UGC translation is opt-in and labelled.
- French/Arabic copy review by native speakers before launch; avoid literal translations.

### RTL

- Set `<html lang="ar" dir="rtl">`; use CSS logical properties (`margin-inline`, `padding-inline`, `inset-inline`). The current CSS already uses many logical properties; finish the audit.
- Mirror directional icons only (back/forward, location arrow); do not mirror hearts, clocks, media.
- Test map controls, bottom sheet, progress bars, chat bubbles, form validation, and truncation in RTL.
- Arabic typography: use **IBM Plex Sans Arabic** or **Noto Sans Arabic**; Outfit/Manrope do not cover Arabic.

### Design constitution guardrails

- Keep the red/lime palette, Outfit/Manrope, sticker/rotated tags, paper surfaces, bold headings.
- No purple/blue gradient text, glows, hairline dividers everywhere, resting drop shadows, generic 3-column feature grids, emoji icons, all-caps body, long centered blocks, decorative blobs.
- “Cute” comes from **composition and motion**, not decoration: postcard framing, sticker tags, rounded corners, confident type, tiny rotations, springy press, progress bars.
- Use the existing three heading sizes + one body size; do not introduce in-between sizes.
- Body line-height 1.5–1.65; measure 60–75 characters on web; mobile naturally narrower.
- Every animation specifies trigger, duration, easing and what moves; respect `prefers-reduced-motion`.

### Proposed token additions (approval required)

The Design Constitution says missing tokens must be proposed and approved before use. Proposed additions:

```ts
fontFamilies.arabic = '"IBM Plex Sans Arabic", "Noto Sans Arabic", sans-serif'
fontWeights.arabicHeading = 700
lineHeights.arabicHeading = 1.2
lineHeights.arabicBody = 1.65
layout.bottomNav = "4.5rem"
layout.storyMaxWidth = "28rem" // optional, for tablet/web framing
motion.duration.story = 400 // reuse entranceFast if approved; explicit story timing
colors.mediaScrim = "color-mix(in srgb, #171714 55%, transparent)" // or use color-mix in CSS
```

Notes:
- Adding Arabic introduces a **third typeface**. The “maximum two typefaces” rule needs an explicit exception: two Latin families (Outfit/Manrope) + one Arabic-only family. Only one set is active per locale.
- Arabic headings at 900 may be too heavy; 700 is proposed.
- `mediaScrim` may be unnecessary if we use `color-mix()` with `colors.textPrimary`; prefer that to avoid a new color token.
- Any new token will be added only after approval.

### “Cute and satisfying” postcard UX

- Full-screen 9:16 card, rounded 1rem, 2px ink border, place tag sticker top-left, sound pill bottom-left, save/plan/share bottom-right.
- Progress segments at top; tap left/right to navigate; press-and-hold to pause.
- Muted by default; tap sound pill to unmute; auto-captions on mute.
- Save: accent fill + light haptic; double-tap: heart burst (subtle, not confetti).
- Place sheet slides up 250ms; story opens 400ms; reduced motion = instant.
- “Make this a plan” button pre-fills place/time; friend avatars show who’s interested.
- No autoplay audio, no infinite algorithmic feed; “Nearby” ends with “You’re all caught up. Go outside.”

---

## 10. Responsive and mobile-first plan

The current app is desktop-first. The mobile rework is not a CSS patch; it is a layout pass.

- **Breakpoints**: keep 640/1024; add container queries for cards; test 320/375/390/430 widths.
- **Navigation**: desktop top nav stays; mobile bottom nav (Map, Nearby, Create, Friends, Profile). Hide the sidebar on mobile.
- **Map**: full-bleed, controls above safe area, search as a floating pill, place sheet at 45%/80% snap points.
- **Feed**: one card per viewport, snap scrolling, preload next thumbnail, no layout shift.
- **Forms**: 16px inputs, 44px targets, inline errors, keyboard-safe bottom sheet.
- **Chat**: composer above keyboard, safe area, auto-grow, send button, attachment sheet.
- **RTL**: mirror nav order? Keep map/create center; mirror directional controls only.
- **Performance**: lazy-load MapLibre and the postcard viewer; image thumbnails; avoid large videos on cellular; low-data toggle.
- **Accessibility**: labels, focus rings, semantic buttons, captions, contrast, screen-reader order, reduced motion.
- **PWA**: installable, offline shell, share target (later), add-to-home-screen prompt after value.

---

## 11. Security and production readiness

### Auth
- Google/Apple OAuth with PKCE; email confirmation; password reset; TOTP MFA.
- CAPTCHA/Turnstile on web; native attestation later.
- Rate limits on auth and AI; custom SMTP; session revocation; short JWT lifetime.
- Secure session storage in Keychain/Keystore; no tokens in URLs or logs.

### Data
- RLS on every public table; storage policies; no direct writes except profile/own media.
- SQL tests (pgTAP or the existing RLS script) in CI against local Supabase; test cross-user access, blocked users, private plans, chat membership, storage.
- Service-role key only in Edge Functions; never in the client.
- Signed URLs for private media; validate MIME/size/duration; strip EXIF; re-encode images; malware/NSFW scan.
- Backups: Free has none; Pro has 7 days. Budget Pro for launch.

### Content and people
- Report/block; moderation queue; human review; ban; appeals.
- CSAM/intimate-image policy; age gate; terms; community guidelines.
- No anonymous posting in MVP; no location of minors.
- Location: consent, coarse default, ghost mode, expiry, “friends only”, no background tracking.
- Account deletion and data export; privacy policy; GDPR/CCPA; data retention.

### App stores
- Apple: privacy manifest, permission strings, Sign in with Apple, account deletion, UGC moderation, age rating, $99/year.
- Google Play: location permission declaration; Android 17 location button for one-time precise location; data safety form; $25 one-time.
- Review risk: social/UGC apps need visible moderation/reporting; location sharing needs clear consent.

### Observability
- Sentry for errors/crashes; PostHog for product analytics; Supabase logs; uptime monitor; k6 load tests.
- Alerts for auth failures, function errors, Realtime disconnects, moderation backlog.

---

## 12. Free-tier reality check and cost model

| Service | Free allowance | What it means for Hangout | When to pay |
|---|---|---|---|
| **Supabase Free** | 500 MB DB, 1 GB storage, 5 GB egress, 50k MAU, 200 Realtime connections, 2M messages, 500k Edge invocations; paused after 7 days inactivity; no backups; 2 auth emails/hour | Fine for development and a small pilot; not enough for video or production reliability | **Pro $25/mo** at launch for no pause, 8 GB DB, 100 GB storage, 250 GB egress, backups, 100k MAU |
| **Cloudflare R2** | 10 GB storage, 1M writes, 10M reads, free egress | Good for short clips and photos; free egress is the key | Beyond 10 GB: $0.0185/GB-month (2027 rate), operations |
| **Cloudflare Workers AI** | 10k Neurons/day | Enough for embeddings, moderation, captions at small scale; not mass image generation | Workers Paid $5/mo + usage |
| **Google Gemini** | Free tier on some models; free-tier data used to improve products | Good for prototyping; privacy risk for user content | Paid tier for production/user content |
| **OpenFreeMap** | Free, no view limits; attribution; no SLA | Excellent for map tiles; budget for self-host/fallback at scale | Donation/support plan or self-host |
| **Photon** | Free, fair use, can throttle; no SLA | Good for search with caching; self-host for scale | Self-host server or Geoapify/MapTiler |
| **DiceBear** | Library MIT/CC0; HTTP API free non-commercial | Self-host for commercial app; no cost | None |
| **Resend/SMTP** | Free tier (check current) | Needed for auth emails; Supabase default is 2/hour | Paid at volume |
| **Vercel** | Free hobby for web; commercial use may require Pro | Web/PWA landing + auth callbacks | Pro $20/mo when commercial |
| **Apple / Google** | Apple $99/year; Google $25 one-time | Required for stores | On launch |
| **Sentry / PostHog** | Free tiers | Errors/analytics at small scale | Paid at volume |

**Bottom line:** “Everything free forever” is not realistic for a video social app. The pragmatic stack is **Supabase Free for dev → Pro at launch**, **R2 for media**, **Workers AI/Gemini for AI with quotas**, **OpenFreeMap/Photon for maps**, and **Capacitor + GitHub Actions** for builds. Budget roughly **$25–75/month** at pilot scale, plus Apple’s $99/year and Google’s $25.

---

## 13. What is needed from you to make it real

### Accounts and credentials

1. **Supabase project** — create a project (or give dashboard access); provide the project URL and publishable/anon key. We will apply migrations, enable PostGIS + pgvector, configure Auth providers, storage buckets, Realtime and Edge Functions.
2. **Google Cloud OAuth** — web, Android (SHA-1), iOS client IDs; consent screen branding; redirect URLs. Needed for Google sign-in.
3. **Apple Developer account** — $99/year; App ID, Services ID, `.p8` key, Team ID. Needed for Apple sign-in and iOS distribution.
4. **Cloudflare account** — R2 bucket (clips), Workers AI (moderation/embeddings), optional Turnstile. Free tier is enough to start.
5. **Vercel account** — for web/PWA and auth callback/univeral-link files; already have a Vercel login in progress from the previous task.
6. **Email SMTP** — Resend/Postmark/SES for auth emails; Supabase default is 2/hour.
7. **Domain** — e.g. `corner.app` or a local domain; needed for universal links, OAuth redirects and branding.
8. **Apple/Google store accounts** — for TestFlight/Play internal testing.

### Product decisions

1. **Name/brand**: **Hangout** (decided).
2. **Launch cities**: **Nouakchott + Los Angeles** (decided; start with a curated LA neighborhood cluster such as Venice/Silver Lake/DTLA).
3. **Platform order**: PWA + Android first, iOS next? Or both at once?
4. **Auth**: Google + Apple + email fallback? Add phone OTP later (SMS costs)?
5. **Clips**: 10–20 seconds, 720p max, original audio + royalty-free sounds? No commercial music.
6. **Location**: foreground only + ghost mode; no background tracking in MVP?
7. **Arabic typeface exception** and token additions in §9.
8. **AI**: free-tier Gemini only with consent, or paid for user content? Recommend Workers AI + paid Gemini for production.

### Package list approval

Before installing, per the project constitution, approve this list (versions checked against npm):

- `@capacitor/core@9.1.1`, `@capacitor/cli@9.1.1`, `@capacitor/ios@9.1.1`, `@capacitor/android@9.1.1`
- `@capacitor/camera@9.0.1`, `@capacitor/geolocation@9.0.0`, `@capacitor/push-notifications@9.0.2`, `@capacitor/app@9.0.2`, `@capacitor/browser@9.0.2`, `@capacitor/haptics@9.0.0`, `@capacitor/share@9.0.2`, `@capacitor/filesystem@9.0.0`, `@capacitor/preferences@9.0.2`, `@capacitor/network@9.0.2`, `@capacitor/status-bar@9.0.2`, `@capacitor/keyboard@9.0.0`, `@capacitor/splash-screen@9.0.2`
- `capacitor-secure-storage-plugin@0.15.0` (Capacitor 9 compatible; replaces the Capacitor 8-only `@aparajita` plugin)
- `i18next@27.2.11`, `react-i18next@18.0.3`, `i18next-browser-languagedetector@8.3.1`
- `@dicebear/core@9.4.3`, `@dicebear/collection@9.4.3` (v9 is the compatible pair; v11 core does not match the current collection peer range)
- `zod@4.6.7`, `@tanstack/react-query@5.108.7`
- `@sentry/capacitor@4.6.0`, `@sentry/react@10.76.2`, `posthog-js@1.458.7` (Sentry versions must match; defer until observability phase)
- Optional: `@capacitor-community/background-geolocation@2.0.0` only if we add opt-in presence.

---

## 14. Roadmap

### Phase 0 — Foundation (1 week)

- Decisions locked: Hangout, Nouakchott + Los Angeles, Android + iOS, Google/Apple auth, package list. Token additions approved and applied in Phase 0.
- Create Supabase project; apply schema; enable PostGIS/pgvector; storage buckets; Auth providers.
- Add Capacitor 9 + Android/iOS projects; app IDs; deep link scheme.
- Add i18n scaffolding (EN/FR/AR), RTL, Arabic font; responsive mobile shell.
- Add React Router, TanStack Query, Zod, error boundaries.
- Set up CI (tests + build + Capacitor sync), Sentry/PostHog.

### Phase 1 — Map, places, profiles (2 weeks)

- PostGIS places schema + import pipeline (OSM/Photon + manual).
- MapLibre/OpenFreeMap map, geolocation, search, clustering, place sheet.
- Place profiles, saves/collections, “been here”.
- Profiles, avatars (DiceBear + photo), friends, privacy controls.

### Phase 2 — Postcards and media (2–3 weeks)

- Camera/recordVideo, trim/cover, upload to R2, metadata, thumbnails.
- Postcard viewer, Nearby feed, place media grid, likes/saves/share.
- Captions/vibe tags, sounds (original/royalty-free), low-data mode.
- Moderation/report/block.

### Phase 3 — Plans and chat (2 weeks)

- Plans at places, join/leave/cancel, participant list, check-in.
- 1:1/plan chat, Realtime, push notifications, read receipts.
- Friends tab integration; share to WhatsApp.
- Plan-from-postcard; notifications.

### Phase 4 — AI, i18n polish, security, launch (2 weeks)

- Concierge, semantic search, translation/captions, moderation assist.
- RLS/pgTAP tests, load tests, accessibility/RTL audit.
- TestFlight/Play internal; privacy policy/terms; store assets.
- Pilot launch in Nouakchott; measure density/retention; iterate.

**Realistic total:** 8–12 weeks for a small team; 12–16 weeks solo. Phase 0 can start as soon as credentials are available.

---

## 15. Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Cold start / empty map | No value | Seed 50–100 curated Nouakchott places; import from OSM/Mapstr/Instagram; local ambassadors; start with one city |
| Video storage/egress costs | Free tier exhaustion | 10–20s 720p clips; R2 free egress; client compression; low-data mode; paid tier at scale |
| Location privacy backlash | Trust/reputation | Coarse/ghost/expiring location; no background tracking; clear consent; privacy policy |
| UGC moderation | App store rejection / harm | Report/block, moderation queue, AI triage, human review, age gate, community guidelines |
| AI cost/limits | Feature outages | Quotas, cache, Workers AI/paid Gemini, deterministic fallbacks |
| Map/geocoding rate limits | Search failures | Cache; self-host Photon; paid fallback; never use Nominatim autocomplete |
| WebView performance | Choppy feed | Short clips, preload next, lazy-load map, native camera; revisit React Native if needed |
| Arabic quality | Low adoption | Native review, IBM Plex Sans Arabic, RTL tests, avoid literal translation |
| App store review | Delay | Account deletion, privacy labels, moderation, permission strings, TestFlight first |
| Apple secret rotation | Auth outage | Calendar reminder every 6 months; secure `.p8`; automate if possible |
| Supabase Free pause | Downtime | Pro at launch; uptime monitor; backups |
| Place data quality | Bad UX | User corrections, duplicate detection, verification, seed curation |

---

## 16. Sources

### Competitor and product pages (crawled with crawl4ai)

- Mapstr — https://www.mapstr.com/
- Beli — https://www.beliapp.com/
- Partiful — https://partiful.com/
- Timeleft — https://www.timeleft.com/
- BeReal — https://bere.al/en
- Locket — https://locket.camera/
- Foursquare — https://foursquare.com/
- Swarm — https://www.swarmapp.com/
- Atlas Obscura — https://www.atlasobscura.com/
- Wanderlog — https://wanderlog.com/
- Posh — https://posh.vip/
- Meetup — https://www.meetup.com/
- Airbnb Experiences — https://www.airbnb.com/experiences
- Snapchat context — https://en.wikipedia.org/wiki/Snapchat

### Official documentation

- Supabase pricing — https://supabase.com/pricing
- Supabase production checklist — https://supabase.com/docs/guides/platform/going-into-prod
- Supabase Realtime limits — https://supabase.com/docs/guides/realtime/limits
- Supabase Realtime authorization — https://supabase.com/docs/guides/realtime/authorization
- Supabase Edge Functions limits — https://supabase.com/docs/guides/functions/limits
- Supabase Storage access control — https://supabase.com/docs/guides/storage/security/access-control
- Supabase native mobile deep linking — https://supabase.com/docs/guides/auth/native-mobile-deep-linking
- Supabase Google sign-in — https://supabase.com/docs/guides/auth/social-login/auth-google
- Supabase Apple sign-in — https://supabase.com/docs/guides/auth/social-login/auth-apple
- Capacitor docs — https://capacitorjs.com/docs
- Capacitor Geolocation — https://capacitorjs.com/docs/apis/geolocation
- Capacitor Camera — https://capacitorjs.com/docs/apis/camera
- DiceBear — https://www.dicebear.com/
- OpenFreeMap — https://openfreemap.org/
- Photon — https://photon.komoot.io/
- Nominatim usage policy — https://operations.osmfoundation.org/policies/nominatim/
- Cloudflare R2 pricing — https://developers.cloudflare.com/r2/pricing/
- Cloudflare Workers AI pricing — https://developers.cloudflare.com/workers-ai/platform/pricing/
- Google Gemini API pricing — https://ai.google.dev/gemini-api/docs/pricing
- i18next getting started — https://www.i18next.com/overview/getting-started
