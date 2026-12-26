# CertGuard Validation Tracker Guide

Open `certguard_validation_tracker.csv` in **Excel** or import it into **Google Sheets** (`File → Import → Upload`).

## Allowed Values (Keep Consistent for Clean Analytics)

- **Category:** `Cat 1 (1-5)` | `Cat 2 (8-16)`
- **Call Status:** `Not Called` | `No Answer` | `Voicemail` | `Gatekeeper` | `Spoke - Too Busy` | `Completed` | `Not Interested`
- **Current Tracking Method:** `Spreadsheet` | `Google Drive / Dropbox` | `Paper Binder` | `EHR / HR Software` | `Calendar Reminders` | `Combination`
- **Pain Score (1-5):**
  - `1` = No pain ("takes 10 minutes a year, totally fine")
  - `2` = Minor annoyance, no real urgency
  - `3` = Real friction (chasing staff/1099s takes time)
  - `4` = Strong pain (near-miss, audit scramble, or multi-role headache)
  - `5` = Urgent / ready to pay now
- **Willing to Pay:** `Y` | `Maybe` | `N`

## Key Analytics to Track (Cat 1 vs. Cat 2)

In Excel or Google Sheets, drop a simple summary block or Pivot Table beside your data:

1. **Connect Rate** = `Completed ÷ Total Dialed`
2. **Average Pain Score by Category** = `=AVERAGEIF(B2:B100, "Cat 2 (8-16)", U2:U100)`
3. **Average Docs/Certs Tracked** = `=AVERAGEIF(B2:B100, "Cat 2 (8-16)", Q2:Q100)`
4. **Past Slip / Audit Scramble Rate** = `% of Completed calls marked "Y"`
5. **Willingness to Pay Rate** = `% of Completed calls marked "Y"`
6. **Top Current Tool** = Count of `Current Tracking Method` values

## Quick Validation Benchmark

Before building the full backend, look for **at least 3–4 clinics** in the same category with:
- Pain Score **4 or 5**
- A specific story (missed renewal, audit scramble, chasing 1099 COIs/SCAs/TDDD)
- **Yes** to a follow-up demo/screenshot
