# CertGuard — Executive Presentation Deck
*Working Concept · B2B Compliance & Expiration Tracking SaaS · Desktop + Mobile*

---

## 01 · Executive Overview

> **Audit-ready compliance tracking for independent Med Spas — built on one shared engine designed to expand across every Tier 2 vertical.**

| Pillar | Positioning |
| :--- | :--- |
| **Target Customer** | Owner-operated Med Spas (5–15 staff, 1–3 locations) |
| **Pricing Model** | Predictable flat size-band tiers (**\$59 – \$179/month**) |
| **Platform Access** | Web browser + Installable Desktop App (Mac/Windows) + Mobile recall & upload |
| **Data Boundary** | **Zero patient data** — staff, contractor, and device records only (no EMR / HIPAA burden) |
| **Core Reuse** | **~80% shared engine** across future Tier 2 storefronts |

### Why Med Spas Hit the Middle of the Road
- **Missing middle in pricing:** Booking software focuses on appointments & POS, while healthcare credentialing tools jump to **\$25–\$79 *per provider*/mo** or **\$499+/mo**.
- **Accessible, fast buyers:** Usually owned by a single NP, RN, MD, or entrepreneur reachable via Google Maps, Instagram, or email—no corporate procurement committee.
- **High-margin stakes:** A single lapsed license, malpractice policy, or laser permit can pause high-ticket services overnight.

---

## 02 · Problem & Scope

### Operational Risks Med Spas Face Today
1. **Overlapping renewal cycles:** MDs, NPs, PAs, RNs, laser techs, and estheticians all renew on different schedules across spreadsheets and email folders.
2. **Medical director agreements:** Collaborating agreements, supervision protocols, and standing orders must stay current and signed on file.
3. **Contractor malpractice gaps:** 1099/part-time injectors carry separate policies; a silent lapse leaves the clinic exposed during a complication.
4. **Laser, device & safety logs:** Device registrations, annual calibrations, LSO certs, CPR/BLS, bloodborne pathogens, and OSHA training sit scattered.
5. **Surprise inspection scramble:** When a state board or insurer asks for proof, managers lose hours hunting through texts, cabinets, and inboxes.

### What CertGuard Solves (V1)
- **Live Green / Yellow / Red Status Board:** Instant clarity across every provider, contractor, room, and device.
- **Automated Chasing + No-Login Magic Upload Link:** Reminders at **30 / 14 / 7 / 1 days out**. Staff click a link, snap a photo or upload a PDF—no passwords or accounts.
- **AI Date Extraction + 1-Click Approval:** Reads expiration dates automatically, asks the uploader to confirm, and queues for quick admin sign-off.
- **Day-One Med Spa Preset Checklists:** Preloaded slots for State License, DEA, Malpractice, CPR/BLS, Laser Cert, Medical Director Agreement, Device Calibration, and Clinic Permits.
- **1-Click Audit Packet Export:** Generates a clean, timestamped ZIP/PDF folder for state inspectors or insurance renewals.

> [!IMPORTANT] **Deliberate V1 Boundaries**
> No patient data / EMR · No HIPAA liability · No booking or POS replacement · No legal compliance guarantees.

---

## 03 · Cross-Platform Experience (Desktop + Mobile)

One shared codebase powers both **computer** and **phone**—no separate iOS/Android/Windows store builds needed in V1.

- **Desktop App & Browser (Mac/Windows PWA):** Install straight to the Dock or Taskbar for quick manager access—drag-and-drop PDFs, clear overdue alerts, export full audit binders.
- **Mobile On-the-Floor Recall:** Pull up any active license, malpractice cert, or laser calibration log in under 5 seconds during a surprise inspection.
- **No-Login Mobile Upload:** Providers renew right from their phone camera via magic link in ~15 seconds.

### Sample Desktop Compliance View
| Person / Asset | Document | Expires | Status | Action |
| :--- | :--- | :--- | :--- | :--- |
| **Sarah Patel, RN** | Malpractice COI | Dec 18, 2026 | `Expired` | Send Link |
| **Dr. Maya Lin** | DEA Registration | Jan 09, 2027 | `15 days` | Remind |
| **Laser Room 2** | Annual Calibration | Jan 18, 2027 | `24 days` | Log Check |
| **Elena Brooks** | TX Esthetician Lic. | Aug 02, 2028 | `Valid` | View PDF |

---

## 04 · Size-Band Pricing Model

Instead of asking owners for private revenue numbers (or charging punitive per-provider fees), pricing scales cleanly by **observable clinic size**.

| Tier | Monthly | Annual *(2 mo free)* | Included |
| :--- | :---: | :---: | :--- |
| **Starter** | **\$59/mo** | **\$49/mo** | 1 location · up to 5 staff/contractors · up to 10 devices/permits |
| **Clinic** *(Core)* | **\$99/mo** | **\$83/mo** | 1 location · up to 15 staff/contractors · **unlimited** devices/permits · 1-Click Audit Packet |
| **Multi-Site** | **\$179/mo** | **\$149/mo** | Up to 3 locations (+\$49/extra) · **unlimited** staff & devices · cross-location dashboard |

**Revenue Snapshot (at \$99/mo blended average):**
- **25 clinics** → \$2,475 MRR (\$29,700 ARR)
- **50 clinics** → \$4,950 MRR (\$59,400 ARR)
- **100 clinics** → \$9,900 MRR (\$118,800 ARR)
- **200 clinics** → \$19,800 MRR (\$237,600 ARR)

*Optional Launch Offer:* First 10 **Founding Clinics** lock in **\$59/mo for life** on the Clinic tier in exchange for feedback and a testimonial.

---

## 05 · Multi-Storefront Expansion Architecture

```mermaid
flowchart TD
    CORE["Shared Core Engine (~80% Reusable)<br/>Tracked Items · Presets · Magic Upload · AI OCR · Reminders · Audit Export · Stripe"]
    CORE --> S1["Storefront 1: Med Spas<br/>(Launch Wedge · $59-$179/mo)"]
    CORE --> S2["Storefront 2: Dental / Vet / Chiro<br/>(Next · Same Price Band)"]
    CORE --> S3["Storefront 3: Salons / Tattoo / Fitness<br/>(Volume · $39-$79/mo)"]
    CORE --> S4["Storefront 4: Venues & Food Truck Parks<br/>(Vendor Chasing · $49-$129/mo)"]
```

### 4-Phase Rollout
1. **Validate:** Talk to 15 local Med Spa owners using the deck/mockup; confirm their top 3–5 painful documents.
2. **Build V1:** 5-screen web/PWA app (Dashboard, Directory, Preset Packs, Magic Upload w/ AI date reading, Reminders + Stripe).
3. **Founding 10:** Onboard 5–10 paying clinics personally, import starter docs, tighten reminder wording.
4. **Clone Storefront #2:** Launch Dental/Vet/Chiro or Salons/Tattoo using the exact same backend with a new landing page and template pack.
