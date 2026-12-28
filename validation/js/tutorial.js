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
    }

    // 50-State Dynamic Training Guide
