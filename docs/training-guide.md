# CertGuard — Training & Quick-Start Guide

A plain-English walkthrough of every screen and functional control in the **CertGuard** workspace (`http://localhost:5173`).

---

## 1. Switching Verticals (Storefront Presets)
Use the **Storefront Preset** dropdown at the top-left of the sidebar to switch between industries on the same shared engine:
* **Med Spas** — Staff & 1099 malpractice COIs, DEA, medical director agreements, laser/device calibrations, and clinic permits.
* **Architecture / A&E** — Multi-state architect licenses, AIA/HSW continuing education, firm Certificates of Authorization (COAs), E&O professional liability, and sub-consultant COIs/W-9s.
* **Dental / Vet / Chiro** — Provider licenses, X-ray inspections, autoclave logs, and DEA registrations.
* **Salons / Tattoo** — Booth-renter liability COIs, state licenses, bloodborne pathogen certs, and studio permits.

Each storefront keeps its own saved state in browser storage (`localStorage`).

---

## 2. Theme & Accessibility Controls (Top Bar)
* **Light / Dark Mode** — Click the **Dark / Light** button in the top-right bar to switch themes across the entire app (including the standalone Magic Upload Link portal).
* **Color-Blind Safe Palettes** — Open the color selector next to the theme toggle:
  * **Standard Colors** — Teal / Amber / Crimson / Blue
  * **Red-Green Safe** *(Deuteranopia / Protanopia)* — Okabe-Ito Blue / Gold / Vermilion / Purple
  * **Blue-Yellow Safe** *(Tritanopia)* — Teal / Rose-Magenta / Crimson / Sky
* Every status badge pairs color with a **distinct icon** (`✓ Valid`, `◷ Due Soon`, `▲ Expired`, `✦ Pending Review`) so status stays unmistakable regardless of color perception.

---

## 3. Compliance Overview (Main Dashboard)
* **Audit Readiness Ring & KPIs** — Shows overall compliance %, **Expired**, **Due ≤ 30 Days**, and **Valid / Pending Review** counts.
* **Health Breakdown Bar** — Proportional bar directly under the KPIs showing your exact status split at a glance.
* **Search & Status Filters** — Filter instantly by person/asset/document name or click **All / Pending / Expired / Due ≤30d / Valid**.
* **Add Record** — Click **+ Add Record** to create a new compliance item (with autocomplete from the storefront's preset checklist).
* **Document Preview Slide-Over Drawer** — Click any filename (or the **eye icon**) to:
  * Preview document metadata and status
  * **Edit the expiration date inline** (updates status and score instantly)
  * **Copy Magic Link** directly to your clipboard
  * **Delete** the record
  * Jump straight to **Open Magic Link** or **Send Reminder**
* **1-Click Audit Exports**:
  * **CSV** — Downloads a spreadsheet-ready ledger of every tracked record.
  * **Export Audit Packet** — Downloads a formatted, printable HTML binder (open and use **Print → Save as PDF** for state boards, insurers, or RFP submittals).

---

## 4. No-Login Magic Upload Link Flow
1. On any row in the Overview (or inside the Document Drawer), click **Magic Link**.
2. The screen switches to the clean, password-free **provider/sub-consultant upload portal**.
3. **Drag and drop** a PDF/image or click the dropzone to select a file (or take a photo on mobile).
4. Review the **AI-detected expiration date** *(simulated locally in V1)*, adjust if needed, check **Confirm**, and click **Submit for Approval**.
5. Return to the **Admin Dashboard** — the record now shows as **Pending Review** at the top of the table. Click **Approve** to update the official date and filename, or **✕** to reject and keep the previous record.

---

## 5. Directory (`Staff & 1099s` / `Architects & Subs`)
* **Search & Category Filters** — Switch between **All**, people, and assets/entities.
* **Add New** — Add internal staff, 1099/sub-consultants, devices, or state registrations.
* **Edit** — Update name, role, email, category, or contractor status anytime.
* **Delete** — Removes the entry and its associated records cleanly.

---

## 6. Preset Checklists
* Toggle any standard requirement **on/off** with the switch.
* Add custom requirements (choose category + renewal cycle).
* Remove requirements you no longer need with the trash icon.

---

## 7. Reminders & Audit Activity Log
* Configure automated cadence toggles (**30 / 14 / 7 / 1 day before**, **weekly overdue**, **CC owner at 7 days**).
* Click **Run Due Check** to batch-send reminders for every currently due or expired record in one click.
* Every reminder, upload, approval, export, edit, and plan change is logged live in the **Audit Activity Log**. Click the trash icon to clear the log.

---

## 8. Plan & Billing (Size-Band Pricing)
* Toggle **Monthly / Annual (2 months free)** to preview pricing.
* Click **Switch to Starter / Studio / Firm / Multi-Site / Multi-State** — the active plan updates immediately and adjusts the **live seat-limit bar** in the bottom-left sidebar (`5` Starter/Studio, `15` Clinic/Firm, `∞` Multi-Site/Multi-State).
* Pricing automatically matches the active storefront (**Med Spas:** \$59 / \$99 / \$179 · **Architecture / A&E:** \$69 / \$129 / \$219).

---

## 9. Resetting Demo Data
Click **Reset Demo** in the top-right bar anytime to restore the current storefront's default sample records.

---

## 10. Running Locally
```powershell
cd C:\Users\LoVe_\.gemini\antigravity\scratch\certguard\app
npm.cmd run dev
```
Open **http://localhost:5173** in Chrome or Edge.
