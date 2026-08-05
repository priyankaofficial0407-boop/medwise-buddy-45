# MedSmart Hub

PRODUCT CONTEXT

MedWise AI is an AI-powered medicine price intelligence platform. Users search 

medicines, compare real-time prices across pharmacies (Apollo, NetMeds, PharmEasy, 

1mg), discover cheaper generic alternatives with the same salt composition, scan 

prescriptions to auto-extract medicines, locate nearby pharmacies, set price/dose 

reminders, and chat with an AI health assistant for medicine-related queries.

DESIGN SYSTEM

- Style: modern healthtech SaaS — clean, trustworthy, data-forward (Stripe 

  Dashboard x Notion x a pharmacy app), not a generic hospital template

- Primary color: deep blue/teal (#1E40AF / #0F766E)

- Success/savings accent: emerald green (#10B981)

- Alert/warning accent: amber (#F59E0B)

- Neutrals: slate gray scale (#0F172A to #F8FAFC)

- Font: Inter or Manrope — bold headings, comfortable line height

- Components: rounded-2xl cards, soft shadows, pill-shaped badges, skeleton 

  loaders, smooth micro-interactions on hover/click

- Persistent left sidebar (collapsible) on all authenticated pages with icons: 

  Dashboard, Medicine Search, Price Comparison, Generic Alternatives, 

  Prescription Scanner, Nearby Pharmacies, AI Assistant, Medicine Reminder, 

  Profile, Settings, Logout

- Persistent top bar on all authenticated pages: global search, notification 

  bell with dropdown, user avatar with dropdown menu (Profile, Settings, Logout)

- Fully responsive: sidebar collapses to icon-only or bottom nav on mobile

────────────────────────────────────

PAGE 1 — LANDING PAGE (public, unauthenticated)

────────────────────────────────────

Navbar: logo, links (Home, Features, How It Works, Testimonials, Pricing, FAQ), 

Login + Get Started buttons.

Hero: badge "AI-Powered Healthcare Assistant", bold headline "Smarter Medicine, 

Better Health", subtext about comparing prices/generics/prescriptions/reminders, 

inline search bar with placeholder example, popular search chips (Dolo 650, 

Crocin, Augmentin 625, Azithral 500), and a right-side illustration of a phone 

mockup + medicine/shield graphic.

Stats bar: 10K+ Medicines, 5K+ Pharmacies, 2M+ Price Comparisons, ₹50Cr+ User Savings.

"Why Choose MedWise AI" — 6 feature cards: Price Comparison, Generic Alternatives, 

Prescription Scanner, AI Health Assistant, Nearby Pharmacies, Medicine Reminder — 

each with icon, title, one-line description.

"How It Works" — 4 numbered steps: Search Medicine → Compare Prices → Find 

Alternatives → Save & Stay Healthy.

Testimonials — 4 cards with user photo, quote, name, "Verified User" tag.

Trust bar: 100% Safe & Secure, AI-Powered, Save Money, Trusted by Experts — 

each with icon.

Footer: logo, nav links, social icons, contact, copyright.

────────────────────────────────────

PAGE 2 — LOGIN / SIGNUP

────────────────────────────────────

Split screen: left branded panel (gradient + illustration + tagline), right 

white card with tab toggle (Login/Signup), form fields, OAuth buttons (Google/

Apple), password visibility toggle, "Forgot Password" link, trust microcopy 

("Your data is encrypted").

────────────────────────────────────

PAGE 3 — DASHBOARD (authenticated home)

────────────────────────────────────

Top stat cards (4): Total Savings This Month (₹, green), Nearby Pharmacies 

Within 5km, Medicines Tracked (Active), Price Comparisons This Month.

Spending Overview chart: line chart of "Spent" vs "Saved" over months.

Recent Searches panel: list of last 4-5 searched medicines with timestamp and 

"View All" link.

AI Recommendations card: proactive suggestion (e.g., cheaper alternative for a 

tracked medicine) with a CTA button.

Medicine Reminder widget: next dose due, "Mark as Taken" button.

────────────────────────────────────

PAGE 4 — MEDICINE SEARCH

────────────────────────────────────

Search bar at top with live results. Selected medicine detail card: name, 

composition, manufacturer, form, uses, side effects, dosage — plus an "Available 

At" row showing price + stock status across 4 pharmacies (Apollo, NetMeds, 

PharmEasy, 1mg) each with a "View" button. Highlight cheapest with a badge.

────────────────────────────────────

PAGE 5 — PRICE COMPARISON

────────────────────────────────────

Medicine selector + "Compare" button. Comparison table: Pharmacy, Price, 

Delivery Time, Rating, Total Cost — with the lowest total cost row highlighted 

green ("Lowest" badge). Disclaimer text: "Prices may vary. Please check before 

purchasing."

────────────────────────────────────

PAGE 6 — GENERIC ALTERNATIVES

────────────────────────────────────

Search/select a branded medicine → show "Original Medicine" card (name, 

composition, price) → "Recommended Generics" table: Medicine, Composition, 

Price, Savings %, Match Score — sorted by highest savings, with "Amoxiclav 625" 

style entries and a savings badge in green.

────────────────────────────────────

PAGE 7 — PRESCRIPTION SCANNER

────────────────────────────────────

Drag-and-drop upload zone (or browse file) on the left. On the right: 

"Extracted Medicines" table auto-populated from OCR — Medicine, Dose, Frequency 

— plus a confidence score progress bar, and a "Download Report" button.

────────────────────────────────────

PAGE 8 — NEARBY PHARMACIES

────────────────────────────────────

Search-by-location bar + interactive map with pins. List panel alongside map: 

pharmacy name, distance, open/close hours, rating — sorted by distance.

────────────────────────────────────

PAGE 9 — AI ASSISTANT (Chatbot)

────────────────────────────────────

Left panel: chat history list ("New Chat" button + past conversation titles). 

Right panel: active chat thread with user/bot bubbles, quick-reply suggestion 

chips, typing indicator, input field with disclaimer ("Not a substitute for 

professional medical advice"), "Clear Chat" option.

────────────────────────────────────

PAGE 10 — MEDICINE REMINDER

────────────────────────────────────

List/calendar view of scheduled medicines: name, dose, time, frequency, 

"Mark as Taken" / "Snooze" actions, "Add Reminder" button opening a modal 

(medicine name, dose, time, repeat days).

────────────────────────────────────

PAGE 11 — PROFILE

────────────────────────────────────

Avatar, name, membership tag ("Premium User"), contact info. Sections: Medical 

Preferences (allergies, chronic conditions, preferred language, emergency 

contact), quick links (Saved Medicines, Search History, Address Book, Payment 

Methods, Settings).

────────────────────────────────────

PAGE 12 — SETTINGS

────────────────────────────────────

Tabbed layout: 

- Account (name, email, phone, password change)

- Notifications (email/SMS/push toggles for price alerts, reminders, AI tips)

- Privacy & Security (2FA toggle, connected devices, data export/delete account)

- Preferences (default pharmacy, currency, language, theme light/dark)

Each tab has its own Save button with a toast confirmation.

────────────────────────────────────

PAGE 13 — LOGOUT (confirmation state)

────────────────────────────────────

Simple centered modal/overlay triggered from sidebar or avatar dropdown: 

"Are you sure you want to log out?" with Cancel and Logout buttons. On confirm, 

redirect to Landing Page with a brief toast: "You've been logged out successfully."

────────────────────────────────────

GLOBAL STATES TO INCLUDE

────────────────────────────────────

- Loading skeletons for search results, price comparison table, chart data

- Empty states: "No medicines tracked yet", "No pharmacies found nearby", 

  "Prescription image unclear — please retake"

- Error/toast notifications: success (green), error (red), info (blue)

- Mobile responsive versions of Dashboard, Medicine Search, and AI Assistant 

  at minimum

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://medwise-buddy-45.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/f008156b-35c9-41e7-abac-cfcfb5624c9b).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
