    // Interactive UI Training / Tutorial
    const UI_TUT_KEY = "certguard_ui_tutorial_done_v1";
    const UI_STEPS = [
      { id: "u1", badge: "Step 1 · Navigation", title: "Switch Storefront Presets", body: "In the top-left of the sidebar, open the Storefront Preset dropdown. Flip between Med Spas, Architecture / A&E, Dental / Vet / Chiro, and Salons / Tattoo to see the labels, checklists, and sample data adapt instantly on one shared engine." },
      { id: "u2", badge: "Step 2 · Accessibility", title: "Test Dark Mode & Color-Blind Safe Palettes", body: "Use the top-right bar to toggle Light / Dark mode and try Standard Colors, Red-Green Safe (Deuteranopia / Protanopia), or Blue-Yellow Safe (Tritanopia). Notice every status badge pairs color with a unique icon (✓, ◷, ▲, ✦)." },
      { id: "u3", badge: "Step 3 · Overview", title: "Read the Audit Readiness Ring & Health Bar", body: "The top KPI cards summarize Audit Score %, Expired, Due ≤ 30 Days, and Valid / Pending Review counts. Directly below sits a proportional stacked breakdown bar showing clinic health at a glance." },
      { id: "u4", badge: "Step 4 · Overview", title: "Filter, Search & Add a Compliance Record", body: "Use the search box or status pills (All / Pending / Expired / Due ≤30d / Valid) to zero in on urgent renewals. Click + Add Record to log a new license, COI, or permit using preset autocomplete." },
      { id: "u5", badge: "Step 5 · Drawer", title: "Open the Document Preview Drawer", body: "Click any filename (or the eye icon) on a row to open the slide-over drawer. From there you can edit the expiration date inline, Copy Magic Link to clipboard, delete the record, or fire a reminder." },
      { id: "u6", badge: "Step 6 · Core Feature", title: "Run the No-Login Magic Upload Link Flow", body: "Click Magic Link on any row. Drag-and-drop or upload any file/photo, review the AI-detected expiration date (simulated in V1), confirm accuracy, and hit Submit. Back on the dashboard, click Approve or Reject in the Pending Review queue." },
      { id: "u7", badge: "Step 7 · Exports", title: "Export a 1-Click Audit Packet & CSV", body: "Click CSV for a spreadsheet ledger, or Export Audit Packet for a formatted, timestamped HTML binder ready for Print → Save as PDF during a state board, insurer, or RFP request." },
      { id: "u8", badge: "Step 8 · Setup", title: "Manage Directory, Preset Checklists & Batch Reminders", body: "In Directory, search/filter and Add/Edit/Delete staff, 1099s/sub-consultants, or devices. In Preset Checklists, toggle/add/remove requirements. In Reminders & Log, toggle cadence rules and click Run Due Check to batch-remind every due record." },
      { id: "u9", badge: "Step 9 · Pricing", title: "Test Size-Band Plan Switching & Reset Demo", body: "Open Plan & Billing to toggle Monthly / Annual (2 months free) and click Switch Plan. Watch the sidebar seat-limit bar update live (5 Starter / 15 Clinic / ∞ Multi-Site). Use Reset Demo in the top bar anytime to restore clean sample data." }
    ];

    function getUIDone() {
      try { return JSON.parse(localStorage.getItem(UI_TUT_KEY) || "[]"); } catch { return []; }
    }
    function toggleUIStep(id) {
      const done = new Set(getUIDone());
      if (done.has(id)) done.delete(id); else done.add(id);
      localStorage.setItem(UI_TUT_KEY, JSON.stringify([...done]));
      renderUITutorial();
      scheduleCloudSync();
    }
    function resetUITutorial() {
      localStorage.removeItem(UI_TUT_KEY);
      renderUITutorial();
      scheduleCloudSync();
      toast("UI tutorial progress reset");
    }
    function renderUITutorial() {
      const box = document.getElementById("uiStepsList");
      if (!box) return;
      const done = new Set(getUIDone());
      const pct = Math.round((done.size / UI_STEPS.length) * 100);
      document.getElementById("uiProgText").textContent = `${done.size} / ${UI_STEPS.length} steps completed (${pct}%)`;
      document.getElementById("uiProgBar").style.width = `${pct}%`;
      box.innerHTML = UI_STEPS.map(s => {
        const checked = done.has(s.id);
        return `<div class="card" style="padding:14px 16px;border-color:${checked ? "rgba(34,197,94,0.45)" : "var(--border)"};">
          <label style="display:flex;gap:12px;align-items:flex-start;cursor:pointer;">
            <input type="checkbox" ${checked ? "checked" : ""} onchange="toggleUIStep('${s.id}')" style="margin-top:4px;accent-color:var(--green);transform:scale(1.15);" />
            <div>
              <div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:${checked ? "var(--green)" : "var(--accent)"};">${esc(s.badge)}${checked ? " · Done" : ""}</div>
              <div style="font-size:0.96rem;font-weight:700;margin:2px 0 4px;${checked ? "text-decoration:line-through;opacity:0.75;" : ""}">${esc(s.title)}</div>
              <div style="font-size:0.84rem;color:var(--muted);line-height:1.45;">${esc(s.body)}</div>
            </div>
          </label>
        </div>`;
      }).join("");
      initThemeDemo();
    }

    // Custom UI Theming & Editable Templates Demo
    const THEME_DEMO_PRESETS = [
      { id: "navy", label: "Executive Navy", bg: "#0f1724", card: "#162235", text: "#f8fafc", muted: "#94a3b8", accent: "#2563eb", accentText: "#ffffff", org: "Aura Med Spa", headline: "Audit-ready compliance in one clean view.", sub: "Track staff licenses, 1099 malpractice COIs, and laser permits automatically—zero patient data, no HIPAA headache.", cta: "Open Upload Link" },
      { id: "teal", label: "Clinical Teal", bg: "#f0fdfa", card: "#ffffff", text: "#0f172a", muted: "#475569", accent: "#0f766e", accentText: "#ffffff", org: "Meridian Wellness Clinic", headline: "Every provider current. Every renewal automated.", sub: "Automatic 30/14/7-day alerts and no-password mobile uploads for nurses, NPs, and clinic directors.", cta: "View Status Board" },
      { id: "graphite", label: "Architectural Graphite", bg: "#18181b", card: "#27272a", text: "#fafafa", muted: "#a1a1aa", accent: "#3b82f6", accentText: "#ffffff", org: "Alder & Crane Architects", headline: "Licenses, state COAs & sub-consultant E&O unified.", sub: "Built for multi-state design firms managing principals, structural/MEP subs, and RFP compliance packets.", cta: "Export Bid Packet" },
      { id: "royal", label: "Modern Royal", bg: "#f8fafc", card: "#ffffff", text: "#0f172a", muted: "#64748b", accent: "#4338ca", accentText: "#ffffff", org: "Oakridge Dental Group", headline: "Simple expiration tracking without enterprise bloat.", sub: "Flat monthly pricing covering provider licenses, DEA registrations, X-ray checks, and autoclave logs.", cta: "Start Free Preview" },
      { id: "ivory", label: "Warm Ivory", bg: "#faf7f2", card: "#ffffff", text: "#292524", muted: "#78716c", accent: "#92400e", accentText: "#ffffff", org: "Northside Collective Studio", headline: "Keep every chair, license & policy up to date.", sub: "Effortless booth-renter COI and bloodborne cert tracking for modern salons, barbershops, and studios.", cta: "Renew On Phone" },
    ];
    let activeDemoPresetId = "navy";
    let themeDemoInitialized = false;

    function initThemeDemo() {
      const btnBox = document.getElementById("themePresetButtons");
      if (!btnBox) return;
      if (!themeDemoInitialized) {
        themeDemoInitialized = true;
        selectThemeDemoPreset("navy");
        return;
      }
      renderThemeDemoButtons();
      renderThemeDemoPreview();
    }

    function selectThemeDemoPreset(id) {
      const p = THEME_DEMO_PRESETS.find(x => x.id === id) || THEME_DEMO_PRESETS[0];
      activeDemoPresetId = p.id;
      const set = (elId, val) => { const el = document.getElementById(elId); if (el) el.value = val; };
      set("demoOrgName", p.org);
      set("demoHeadline", p.headline);
      set("demoSubtitle", p.sub);
      set("demoCtaText", p.cta);
      renderThemeDemoButtons();
      renderThemeDemoPreview();
    }

    function resetThemeDemo() {
      selectThemeDemoPreset(activeDemoPresetId);
      toast("Template text reset");
    }

    function renderThemeDemoButtons() {
      const box = document.getElementById("themePresetButtons");
      if (!box) return;
      box.innerHTML = THEME_DEMO_PRESETS.map(p => {
        const active = p.id === activeDemoPresetId;
        return `<button type="button" onclick="selectThemeDemoPreset('${p.id}')" style="display:inline-flex;align-items:center;gap:7px;${active ? "border-color:var(--accent);background:var(--accent-soft);color:var(--accent);" : ""}">
          <span style="width:12px;height:12px;border-radius:50%;background:${p.accent};border:1px solid rgba(0,0,0,0.15);display:inline-block;"></span>
          ${esc(p.label)}
        </button>`;
      }).join("");
    }

    function renderThemeDemoPreview() {
      const box = document.getElementById("themeDemoPreview");
      if (!box) return;
      const p = THEME_DEMO_PRESETS.find(x => x.id === activeDemoPresetId) || THEME_DEMO_PRESETS[0];
      const org = document.getElementById("demoOrgName")?.value || p.org;
      const headline = document.getElementById("demoHeadline")?.value || p.headline;
      const sub = document.getElementById("demoSubtitle")?.value || p.sub;
      const cta = document.getElementById("demoCtaText")?.value || p.cta;

      box.innerHTML = `
        <div style="background:${p.bg};color:${p.text};border:1px solid var(--border-strong);border-radius:12px;padding:22px;transition:0.2s;">
          <div style="background:${p.card};border:1px solid rgba(128,128,128,0.22);border-radius:10px;padding:20px;box-shadow:0 6px 20px rgba(0,0,0,0.08);">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:16px;flex-wrap:wrap;">
              <div style="display:flex;align-items:center;gap:9px;">
                <span style="width:26px;height:26px;border-radius:7px;background:${p.accent};color:${p.accentText};display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:0.8rem;">${esc(org.trim().slice(0, 1).toUpperCase() || "C")}</span>
                <strong style="font-size:0.95rem;">${esc(org)}</strong>
              </div>
              <span style="font-size:0.7rem;font-weight:700;padding:3px 9px;border-radius:999px;background:${p.accent}22;color:${p.accent};">${esc(p.label)}</span>
            </div>
            <div style="font-size:1.3rem;font-weight:700;line-height:1.25;letter-spacing:-0.02em;margin-bottom:8px;">${esc(headline)}</div>
            <div style="font-size:0.86rem;color:${p.muted};line-height:1.5;max-width:600px;margin-bottom:16px;">${esc(sub)}</div>
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <span style="display:inline-block;padding:9px 16px;border-radius:8px;background:${p.accent};color:${p.accentText};font-size:0.82rem;font-weight:600;">${esc(cta)}</span>
              <span style="font-size:0.76rem;color:${p.muted};">94% Audit Ready · 0 Expired · 2 Due Soon</span>
            </div>
          </div>
        </div>
      `;
    }

    function copyThemeDemoSummary() {
      const p = THEME_DEMO_PRESETS.find(x => x.id === activeDemoPresetId) || THEME_DEMO_PRESETS[0];
      const txt = `Theme: ${p.label} (Accent ${p.accent})\nBusiness: ${document.getElementById("demoOrgName")?.value || p.org}\nHeadline: ${document.getElementById("demoHeadline")?.value || p.headline}\nSubtitle: ${document.getElementById("demoSubtitle")?.value || p.sub}\nCTA: ${document.getElementById("demoCtaText")?.value || p.cta}`;
      copyText(txt, "Theme template copied!");
    }

    // 50-State Dynamic Training Guide
