    function openScriptDrawer() {
      const st = STATES_DB.find(x => x.abbr === (localStorage.getItem(STATE_KEY) || "OH")) || STATES_DB.find(x => x.abbr === "OH") || STATES_DB[0];
      const el = document.getElementById("scriptDrawerState");
      if (el) el.textContent = `Tuned for ${st.name} (${st.abbr}) · No selling · Protect private info`;
      document.getElementById("scriptDrawerBody").innerHTML = `
        <div class="card" style="padding:11px 13px;background:var(--panel-2);">
          <div style="font-size:0.7rem;font-weight:700;text-transform:uppercase;color:var(--accent);margin-bottom:3px;">15-Second Opener</div>
          <div>"Hey [Name], this is [Your Name]—I'm local and NOT calling to sell you anything. I'm doing quick research on how clinics track expiring licenses, 1099 COIs, and <strong>${esc(st.agreement)}</strong> dates—zero patient data, no HIPAA/BAA. Got 60 seconds?"</div>
        </div>
        <div class="card" style="padding:11px 13px;background:var(--panel-2);">
          <div style="font-size:0.7rem;font-weight:700;text-transform:uppercase;color:var(--accent);margin-bottom:3px;">Core Discovery Questions</div>
          <ol style="margin:4px 0 0;padding-left:18px;color:var(--text-2);">
            <li>How are you tracking expiring licenses, COIs &amp; permits right now?</li>
            <li>Who chases 1099/staff renewals when something is about to expire?</li>
            <li>Ever had a close call or audit scramble?</li>
            <li>Roughly how many people/devices/dates are you juggling?</li>
            <li>Planning to hire more staff/1099s or add devices this year? <span style="color:var(--muted);">(Log growth triggers in Notes.)</span></li>
          </ol>
        </div>
        <div class="card" style="padding:11px 13px;background:var(--panel-2);">
          <div style="font-size:0.7rem;font-weight:700;text-transform:uppercase;color:var(--yellow);margin-bottom:3px;">Quick Replies</div>
          <div style="color:var(--text-2);"><strong>Spreadsheet/Binder:</strong> "Totally makes sense—what happens when a 1099's COI is about to expire? Do you chase them manually?"</div>
          <div style="color:var(--text-2);margin-top:6px;"><strong>HIPAA:</strong> "Zero patient charts, zero PHI, no EHR integration, no BAA needed."</div>
          <div style="color:var(--text-2);margin-top:6px;"><strong>DNC / Not Interested:</strong> "No problem at all—I'll remove you right now. Appreciate your time!"</div>
        </div>
      `;
      document.getElementById("scriptDrawerBg").classList.add("open");
    }
    function closeScriptDrawer() {
      document.getElementById("scriptDrawerBg").classList.remove("open");
    }


    function renderScriptsIndex() {
      const box = document.getElementById("scriptsIndexBody");
      if (!box) return;
      const st = STATES_DB.find(x => x.abbr === (localStorage.getItem(STATE_KEY) || "OH")) || STATES_DB.find(x => x.abbr === "OH") || STATES_DB[0];
      const opener = `Hey [Name], this is [Your Name]—I'm local and NOT calling to sell you anything. I'm building a simple renewal tracker for independent clinics to catch expiring licenses, 1099 COIs, and ${st.agreement} dates—zero patient data, no HIPAA/BAA. Do you have 60 seconds for 2 quick research questions?`;
      const voicemail = `Hey, this is [Your Name]—not a sales pitch. I'm doing quick local research on how clinics track expiring licenses and ${st.agreement} renewals. If you're open to a 60-second chat, shoot me a call back at [Your Number]. Appreciate it!`;
      const followup = `Hey [Name], thanks again for the quick chat earlier. Here's the clickable prototype I mentioned (just demo data, zero login): https://empireofdirtstudio.github.io/Certlab-public/ — no pressure at all, just let me know if anything looks useful or off.`;
      const objSheet = `Totally makes sense—most clinics start there. Quick question though: what happens when a 1099's COI or license is about to expire? Do you have to chase them down manually?`;
      const objBusy = `No worries at all—I caught you in the middle of the day. Want me to try back [Tomorrow/Thursday] afternoon, or is email better?`;
      const objHipaa = `Zero patient charts, zero PHI, no EHR integration, and no BAA needed—strictly staff credentials, insurance COIs, and clinic/device permits.`;
      const exitLine = `Awesome—appreciate your time, I won't keep you. If you ever want a 30-second look at what I build from this feedback, just let me know. Have a good one!`;

      const block = (title, tag, text, note) => `
        <div class="card" style="padding:14px 16px;margin-bottom:10px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
            <div>
              <span style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:var(--accent);">${esc(tag)}</span>
              <div style="font-size:0.95rem;font-weight:700;margin-top:1px;">${esc(title)}</div>
            </div>
            <button type="button" onclick='copyText(${JSON.stringify(text)}, "Script copied!")'>Copy</button>
          </div>
          <div style="font-size:0.86rem;line-height:1.5;color:var(--text);background:var(--panel-2);border:1px solid var(--border);border-radius:8px;padding:10px 12px;">${esc(text)}</div>
          ${note ? `<div class="hint" style="margin-top:6px;">${esc(note)}</div>` : ""}
        </div>`;

      box.innerHTML = `
        <div class="card" style="padding:16px;margin-bottom:14px;">
          <h3 style="margin:0 0 10px;font-size:1rem;">Quick Index — Everything in This Hub</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;">
            <div style="background:var(--panel-2);border:1px solid var(--border);border-radius:8px;padding:10px 12px;">
              <strong>1. Call Tracker</strong>
              <div class="clinic-sub" style="margin-top:3px;">Dial, log status, pain score (1–5), method, notes, and export/import CSV.</div>
              <button type="button" style="margin-top:8px;" onclick="switchTab('tracker')">Go →</button>
            </div>
            <div style="background:var(--panel-2);border:1px solid var(--border);border-radius:8px;padding:10px 12px;">
              <strong>2. Training Guide</strong>
              <div class="clinic-sub" style="margin-top:3px;">Look up your target state/region's laws, boards, Rx &amp; laser rules before calling.</div>
              <button type="button" style="margin-top:8px;" onclick="switchTab('guide')">Go →</button>
            </div>
            <div style="background:var(--panel-2);border:1px solid var(--border);border-radius:8px;padding:10px 12px;">
              <strong>3. UI Tutorial</strong>
              <div class="clinic-sub" style="margin-top:3px;">9-step checkable walkthrough of the live CertGuard prototype.</div>
              <button type="button" style="margin-top:8px;" onclick="switchTab('ui')">Go →</button>
            </div>
            <div style="background:var(--panel-2);border:1px solid var(--border);border-radius:8px;padding:10px 12px;">
              <strong>4. Quiz Lab</strong>
              <div class="clinic-sub" style="margin-top:3px;">Dynamic 10-question Startup Quiz tailored to any of 50 US states + regions.</div>
              <button type="button" style="margin-top:8px;" onclick="switchTab('quiz')">Go →</button>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
            <a href="../" target="_blank" rel="noopener"><button type="button" class="btn-primary">Open Live App ↗</button></a>
            <a href="../deck/" target="_blank" rel="noopener"><button type="button">Open 10-Slide Deck ↗</button></a>
          </div>
        </div>

        <div class="card" style="padding:16px;margin-bottom:14px;">
          <h3 style="margin:0 0 8px;font-size:1rem;">New Member SOP — Account, Email &amp; Phone Setup</h3>
          <div style="font-size:0.84rem;color:var(--text-2);line-height:1.6;">
            <strong>Core Rules:</strong>
            <ul style="margin:4px 0 6px;padding-left:18px;">
              <li><strong>NO SELLING:</strong> This phase is <strong>purely data collection and research</strong>—never pitch, quote prices, or try to close a sale.</li>
              <li><strong>PRIVACY (BOTH WAYS):</strong> <strong>Never share personal phone numbers or personal emails</strong>—ours <em>or</em> a client's/prospect's—outside strictly <strong>internal team use</strong>. Protect everyone's contact info.</li>
              <li><strong>INSTANT OPT-OUT (DNC):</strong> If anyone says <em>"take us off your list"</em> or <em>"don't call again,"</em> politely thank them, mark them <code>Not Interested</code> with a <code>DNC</code> note, and <strong>never call back</strong>. <strong>Getting lots of DNCs or "no's" does not mean you did anything wrong</strong>—that's normal, honest data.</li>
              <li><strong>NO LEGAL ADVICE:</strong> Never tell a clinic what their state legally requires—we are <strong>not attorneys</strong>. We only ask how they track the documents they already manage.</li>
              <li><strong>ZERO SENSITIVE DATA / PHI:</strong> Never ask for, accept, or store real patient info, SSNs/tax IDs, or actual license/DEA/COI PDFs during validation calls.</li>
              <li><strong>NO RECORDING &amp; TOTAL HONESTY:</strong> Never record calls without explicit permission (two-party consent laws apply in many states), and never imply affiliation with a state board or inspector. <em>(Internal call-review logs are shelved for later.)</em></li>
              <li><strong>ACCURACY OVER "IDEAL" DATA:</strong> Never tweak or inflate pain scores to look good—<strong>we want honest accuracy, not pretty numbers.</strong> Log exact quotes right after hanging up and hit <strong>Sync Now / Export CSV</strong> at the end of every session.</li>
            </ul>
            Follow these 4 quick steps before making your first call:
          </div>
          <ol style="margin:8px 0 0;padding-left:18px;font-size:0.84rem;line-height:1.65;color:var(--text-2);">
            <li><strong>Create a dedicated email:</strong> Use a separate, non-personal email (e.g., <code>yourname.outreach@gmail.com</code>) for CertLab, outreach, and follow-ups.</li>
            <li><strong>Get a separate outreach phone number:</strong>
              <ul style="margin:4px 0 4px;padding-left:18px;">
                <li><strong>Free starter (recommended now):</strong> <strong>Google Voice (Free)</strong> — calls, texts &amp; voicemail in the browser/app; keeps your personal cell private.</li>
                <li><strong>With phone menu / directory (~$1/mo):</strong> <strong>VoIP.ms</strong> — built-in Digital Receptionist (<em>"Press 1 for..."</em>) forwarding to your cell, pay-as-you-go pennies/minute.</li>
                <li><strong>Team upgrade (later, once revenue starts):</strong> <strong>Google Voice for Business</strong> (~$10–$20/mo) or <strong>OpenPhone / Quo</strong> (~$15–$23/mo).</li>
              </ul>
            </li>
            <li><strong>Secure your account with 2FA:</strong> Click <strong>Sign In / Sync</strong> (top bar) → create your account → enable <strong>Two-Factor Auth (2FA)</strong> using Microsoft Authenticator, Google Authenticator, 1Password, or Apple Passwords.</li>
            <li><strong>Complete your Profile:</strong> Open the <strong>Profile</strong> tab and add your photo, display name, role, dedicated contact email, and optional business number.</li>
          </ol>
        </div>

        <div class="card" style="padding:16px;margin-bottom:14px;">
          <h3 style="margin:0 0 8px;font-size:1rem;">Who to Target (and Who to Skip)</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;font-size:0.84rem;line-height:1.55;">
            <div style="background:rgba(34,197,94,0.08);border:1px solid rgba(34,197,94,0.3);border-radius:8px;padding:12px;">
              <strong style="color:var(--green);">✓ Best Targets (Call First)</strong>
              <ul style="margin:6px 0 0;padding-left:18px;color:var(--text-2);">
                <li><strong>Cat 2 (8–16 staff):</strong> Multi-provider independent med spas with injectables, lasers, or GLP-1 programs.</li>
                <li><strong>Cat 1 (1–5 staff):</strong> Owner-operated boutiques (fast decisions, often handle everything themselves).</li>
                <li><strong>Ask for:</strong> Practice Manager, Clinic Director, or Owner (not front desk—unless they handle compliance).</li>
                <li><strong>Best call windows:</strong> Tue–Thu, 10–11:30 AM or 2–4 PM local time.</li>
              </ul>
            </div>
            <div style="background:rgba(248,113,113,0.08);border:1px solid rgba(248,113,113,0.3);border-radius:8px;padding:12px;">
              <strong style="color:#f87171;">✕ Skip for Now</strong>
              <ul style="margin:6px 0 0;padding-left:18px;color:var(--text-2);">
                <li>National franchises or corporate chains (already locked into HQ software).</li>
                <li>Hospital-owned cosmetic departments (slow enterprise buying).</li>
                <li>Solo facial-only spas with no medical devices, injectables, or 1099s.</li>
                <li>Anyone who needs full HIPAA/EHR/patient chart software—that's out of scope.</li>
              </ul>
            </div>
          </div>
          <div class="hint" style="margin-top:10px;">
            <strong>How your list saves:</strong> Your Call Tracker starts <strong>blank</strong> for new visitors and auto-saves privately in <em>this browser</em> every time you revisit the link. Click <strong>Export CSV</strong> to back up or switch devices—or use <strong>Import CSV</strong> to load a team list.
          </div>
        </div>

        <div class="card" style="padding:16px;margin-bottom:14px;">
          <h3 style="margin:0 0 8px;font-size:1rem;">How to Use the Call Tracker (30-Second Guide)</h3>
          <ul style="margin:0;padding-left:18px;font-size:0.84rem;line-height:1.65;color:var(--text-2);">
            <li><strong>Step 1 — Pick a lead:</strong> Start with <code>Cat 2 (8-16)</code> multi-provider clinics first—they usually feel the most chasing pain.</li>
            <li><strong>Step 2 — Call &amp; click Edit / Log:</strong> Immediately update <strong>Call Status</strong> (<code>No Answer</code>, <code>Voicemail</code>, <code>Gatekeeper</code>, <code>Spoke - Too Busy</code>, <code>Completed</code>, or <code>Not Interested</code>).</li>
            <li><strong>Step 3 — Record the signals:</strong> Fill in <strong>Current Tracking Method</strong>, approx <strong>Docs Tracked</strong>, <strong>Past Slip/Scramble</strong> (Y/N), and <strong>Pain Score (1–5)</strong>.</li>
            <li><strong>Step 4 — Score honestly:</strong> <code>1–2</code> = fine / low urgency · <code>3</code> = real friction · <code>4</code> = near-miss or strong pain · <code>5</code> = urgent / willing to pay now.</li>
            <li><strong>Step 5 — Back up your work:</strong> Data auto-saves in your browser, so hit <strong>Export CSV</strong> at the end of each calling block to save or share.</li>
          </ul>
        </div>

        <h3 style="margin:18px 0 10px;font-size:1.05rem;">Ready-to-Use Scripts (Currently tuned for ${esc(st.name)} · ${esc(st.abbr)})</h3>
        ${block("15-Second Opener", "Start of Call", opener, "Change the target state inside Training Guide or Quiz Lab and this opener updates automatically.")}
        <div class="card" style="padding:14px 16px;margin-bottom:10px;">
          <div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:var(--accent);">Discovery · Pick 2–4</div>
          <div style="font-size:0.95rem;font-weight:700;margin:2px 0 8px;">Core Validation Questions</div>
          <ol style="margin:0;padding-left:18px;font-size:0.86rem;line-height:1.65;color:var(--text-2);">
            <li>"How are you keeping track of expiring licenses, COIs, and clinic permits right now—spreadsheet, folder, binder, or software?"</li>
            <li>"When a 1099 or provider's renewal is coming up, who has to chase them down—and how annoying is it?"</li>
            <li>"Have you ever had a close call—like an expired COI, cert, or agreement holding up a renewal or inspection?"</li>
            <li>"Roughly how many people, devices, or separate expiration dates are you juggling?"</li>
            <li>"Are you staying around this team size, or planning to bring on more injectors, staff, or devices over the next year?" <span class="hint" style="display:inline;">(If yes, note hiring/1099 growth triggers or new lasers in Notes.)</span></li>
            <li>"If something automatically reminded them with a no-password phone upload link and kept a 1-click audit folder ready, would that be worth a flat monthly fee—or not really a priority?"</li>
          </ol>
        </div>
        ${block('Objection: "We just use a spreadsheet / binder"', "Objection Handling", objSheet, "Validate first, then ask one sharp question—never argue.")}
        ${block('Objection: "I\'m busy right now"', "Objection Handling", objBusy, "Respect their time and move on cleanly.")}
        ${block('Objection: "What about HIPAA / patient data?"', "Trust Builder", objHipaa, "Say this word-for-word—it removes 90% of hesitation.")}
        ${block("15-Second Voicemail", "No Answer", voicemail, "")}
        ${block("Low-Pressure Follow-Up Text / Email", "After Call", followup, "Only send if they actually asked or said sure.")}
        ${block("Clean Exit Line", "End of Call", exitLine, "No begging, no pushing—leaves the door wide open.")}
      `;
    }


    let selectedStateAbbr = localStorage.getItem(STATE_KEY) || "OH";

    function initStateSelector() {
      const sel = document.getElementById("stateSelect");
      if (!sel) return;
      const us = STATES_DB.filter(s => s.abbr !== "AU" && s.abbr !== "NZ");
      const intl = STATES_DB.filter(s => s.abbr === "AU" || s.abbr === "NZ");
      sel.innerHTML =
        `<optgroup label="United States (50 States)">` +
        us.map(s => `<option value="${s.abbr}">${s.name} (${s.abbr})</option>`).join("") +
        `</optgroup><optgroup label="International">` +
        intl.map(s => `<option value="${s.abbr}">${s.name} (${s.abbr})</option>`).join("") +
        `</optgroup>`;
      sel.value = STATES_DB.some(s => s.abbr === selectedStateAbbr) ? selectedStateAbbr : "OH";
    }

    function selectState(abbr) {
      selectedStateAbbr = abbr;
      localStorage.setItem(STATE_KEY, abbr);
      renderStateGuide();
    }

    function tierLabel(tier) {
      if (tier === "fpa") return { cls: "fpa", text: "Full Practice Authority (NP)" };
      if (tier === "reduced") return { cls: "reduced", text: "Reduced / Collaborative (NP)" };
      return { cls: "restricted", text: "Restricted / Supervisory (NP)" };
    }

    function renderStateGuide() {
      const s = STATES_DB.find(x => x.abbr === selectedStateAbbr) || STATES_DB.find(x => x.abbr === "OH");
      if (!s) return;
      const tier = tierLabel(s.npTier);
      const isOH = s.abbr === "OH";
      const isAU = s.abbr === "AU";
      const isNZ = s.abbr === "NZ";
      const isIntl = isAU || isNZ;
      const rxTerm = isOH ? "TDDD renewal" : isAU ? "Ahpra/S4 compliance docs" : isNZ ? "standing order renewals" : "Rx / clinic drug permits";
      const agShort = s.agreement.split("(")[0].trim();
      const privacyLine = isAU
        ? "Zero patient charts, zero clinical records, no EHR integration—strictly staff Ahpra registrations, indemnity insurance, laser licences, and clinic permits."
        : isNZ
        ? "Zero patient charts, zero clinical records, no PMS integration—strictly staff practising certificates, indemnity insurance, standing orders, and laser/LSO certs."
        : "Zero patient charts, zero PHI, no EHR integration, no BAA needed. It’s strictly staff credentials and clinic permits—like a digital credentialing binder.";
      const openerPrivacy = isAU
        ? "Zero patient records or clinical data."
        : isNZ
        ? "Zero patient records or clinical data."
        : "Zero patient data, no PHI, no BAA.";
      const clinicWord = isNZ ? "appearance medicine clinics" : isAU ? "cosmetic clinics" : "med spas";
      const cprLabel = isIntl ? "BLS / Resus / Emergency Certs" : "BLS / ACLS";
      const insLabel = isIntl ? "Indemnity Insurance / COI" : "Malpractice COI";
      const deaLabel = isIntl ? "Prescriber / Poisons Authority" : "DEA Registration";
      const openerClinicPrefix = isIntl ? s.name.split(" ")[0] + (isNZ ? " New Zealand" : "") : s.name;
      const openerRegion = isAU ? "Australian" : isNZ ? "New Zealand" : s.name;

      document.getElementById("stateMeta").innerHTML = `
        <span class="state-badge ${tier.cls}">${isIntl ? "Strict Prescriber Oversight" : tier.text}</span>
        <div style="margin-top:4px;">Oversight: <strong>${esc(s.boards)}</strong></div>
      `;

      document.getElementById("stateManual").innerHTML = `
        <div class="warn" style="margin-top:0;margin-bottom:14px;">
          <strong>Verify live before dialing:</strong> High-level cheat sheet for <strong>${esc(s.name)}</strong>. Cosmetic/med-spa rules shift frequently—spend 3 minutes verifying current regulator guidance before quoting a rule verbatim.
        </div>

        <div class="card guide-card">
          <h3>Ready-to-Say ${esc(s.name)} Opener (Under 15 Seconds)</h3>
          <div class="quote">
            "Hey [Name]—this is [Your Name]. Not calling to sell anything. I’m doing quick 90-second research calls with independent ${esc(openerRegion)} ${clinicWord} to see how you track expiring back-office paperwork—like staff registrations, ${esc(agShort)} docs, ${insLabel.toLowerCase()}, and ${esc(rxTerm)}. ${openerPrivacy} Got a minute?"
          </div>
        </div>

        <div class="card guide-card">
          <h3>1. Who Actually Works in a ${esc(s.name)} Clinic</h3>
          <div class="grid-2">
            <div class="mini"><strong>${isIntl ? "Prescribing Doctor / Medical Director" : "Medical Director / Collaborating MD"}</strong>${isAU ? "Ahpra-registered doctor managing real-time S4 consultations, protocols & clinical governance." : isNZ ? "MCNZ-registered doctor issuing standing orders and holding clinical/legal oversight." : "Physician (MD/DO) backing clinical oversight, Good Faith Exams, and delegation protocols."}</div>
            <div class="mini"><strong>${isIntl ? "Nurse Injector / NP" : "APRN / NP (Nurse Practitioner)"}</strong>${isAU ? "RN/NP must meet Ahpra experience rules (e.g., general post-reg experience) & live consultation rules." : isNZ ? "RNs work under valid written Standing Orders & documented competency (NCNZ)." : `Tier: <em>${tier.text}</em>. Key document: <strong>${esc(s.agreement)}</strong>.`}</div>
            <div class="mini"><strong>${isIntl ? "Dermal / Laser Therapist" : "RN (Registered Nurse) Injector"}</strong>${isAU ? "Check state radiation rules (e.g., QLD/WA/TAS) before assuming a therapist can fire Class 4 lasers/IPL." : isNZ ? "Operates laser/IPL under HSWA duties, AS/NZS 4173 safety standards & LSO protocols." : "Administers injectables under proper delegation/standing orders. Cannot diagnose or do initial Good Faith Exams."}</div>
            <div class="mini"><strong>Contractors / Visiting Injectors</strong>Part-time or visiting providers not on full-time payroll. Owners hate chasing them for renewed ${insLabel.toLowerCase()} and certs.</div>
            <div class="mini"><strong>Beauty Therapists / Support Staff</strong>Facials, skin prep, retail. Keep clear boundaries on who is legally qualified for medical/energy devices.</div>
            <div class="mini"><strong>Practice / Clinic Manager (Your Best Call)</strong>At 8–16 person clinics (Cat 2), this person usually owns renewals, onboarding packets, and chasing docs.</div>
          </div>
        </div>

        <div class="card guide-card">
          <h3>2. Core Compliance Documents (${esc(s.name)} Snapshot)</h3>
          <div class="table-wrap" style="border:none;">
            <table>
              <thead><tr><th>Document</th><th>${esc(s.name)} Specific Note</th></tr></thead>
              <tbody>
                <tr><td><strong>${isIntl ? "Prescriber / Standing Order" : "Medical Director / NP Agreement"}</strong> <span class="pill">${s.abbr}</span></td><td>${esc(s.agreement)}</td></tr>
                <tr><td><strong>${isAU ? "S4 / TGA Compliance" : isNZ ? "Medsafe / Standing Orders" : "Rx / Clinic Drug Permit"}</strong> <span class="pill">${s.abbr}</span></td><td>${esc(s.rxNote)}</td></tr>
                <tr><td><strong>Laser / Device Docs</strong> <span class="pill">${s.abbr}</span></td><td>${esc(s.laserNote)}</td></tr>
                <tr><td><strong>${insLabel}</strong></td><td>Track active coverage & policy expiry dates (plus clinic naming / <em>Additional Insured</em> where required) for staff & contractors.</td></tr>
                <tr><td><strong>${cprLabel}</strong></td><td>Emergency / anaphylaxis & CPR certifications (typically renewed every 1–2 years across clinical staff).</td></tr>
                <tr><td><strong>${deaLabel}</strong></td><td>${isIntl ? "Verify prescribing scope, annual practising certificates & scheduled medicine authorisations." : "Key for clinics offering GLP-1 weight loss, IV therapy, or hormone/HRT programs."}</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="card guide-card">
          <h3>3. Privacy Trust Line & Competitor Gaps</h3>
          <div class="quote">"${privacyLine}"</div>
          <ul>
            <li><strong>${isIntl ? "Cliniko / Timely / Halaxy / Pabau / Aesthetic Record:" : "RepeatMD / Boulevard / Aesthetic Record / Zenoti:"}</strong> Booking, charting, memberships, POS. Ask: <em>"Does it actually chase contractors for renewed ${insLabel.toLowerCase()}, ${esc(agShort)} docs, and ${esc(rxTerm)}—or do those still live in a folder somewhere?"</em></li>
            <li><strong>${isIntl ? "Xero / Employment Hero / Gusto:" : "Gusto / Rippling / BambooHR:"}</strong> Built for payroll/HR—weak on visiting contractor certs, standing orders, and laser/device permits.</li>
            <li><strong>Enterprise Healthcare Credentialing:</strong> Built for hospitals—expensive overkill for a 5–15 person clinic.</li>
            <li><strong>Google Drive + Excel + 3-Ring Binder:</strong> Your #1 real competitor. Doesn’t chase staff for you.</li>
          </ul>
        </div>

        <div class="card guide-card">
          <h3>4. Insider Phrasing & Objections</h3>
          <div class="grid-2">
            <div class="mini"><strong>Say "Provider credentials / staff certs"</strong>Not "employee documents"</div>
            <div class="mini"><strong>Say "${esc(agShort)}"</strong>Not "doctor contract"</div>
            <div class="mini"><strong>Say "${cprLabel}"</strong>Not "CPR card"</div>
            <div class="mini"><strong>Say "${isIntl ? "Regulator audit / insurance renewal" : "State board inspection / malpractice renewal"}"</strong>Not "government audit"</div>
          </div>
          <h4>Objections</h4>
          <ul>
            <li><strong>"I'm busy."</strong> → <em>"Totally fair—bad timing. Better 2-minute window tomorrow, or send a two-line text and leave you alone?"</em></li>
            <li><strong>"We just use a spreadsheet."</strong> → <em>"Most clinics do. Does the spreadsheet actually chase your staff to upload the new cert, or is that part still on you?"</em></li>
            <li><strong>"Not interested."</strong> → <em>"No worries at all—I’m not pitching anything anyway. Appreciate you picking up, have a good one."</em></li>
          </ul>
        </div>

        <div class="card guide-card">
          <h3>5. How to Assess Pain & Read the Business (For Early Reps)</h3>
          <p style="font-size:0.88rem;color:var(--text-2);margin-bottom:10px;">Your job is <strong>not</strong> to convince them it’s a problem. Your job is to find out if the problem is already costing them <strong>Time, Money, or Risk</strong>—and log it honestly.</p>
          <div class="table-wrap" style="border:none;">
            <table>
              <thead><tr><th>Score</th><th>What They Sound Like</th><th>What It Means for Business</th></tr></thead>
              <tbody>
                <tr><td><strong style="color:var(--muted);">1</strong></td><td>"Takes 10 minutes a year, we're totally sorted."</td><td>No buyer. Move on fast—don't pitch.</td></tr>
                <tr><td><strong style="color:var(--muted);">2</strong></td><td>"Yeah, it's a bit annoying when renewals hit."</td><td>Mild annoyance. Won't pull out a card.</td></tr>
                <tr><td><strong style="color:var(--yellow);">3</strong></td><td>"I spend an hour or two chasing contractors for PDFs."</td><td>Real friction. Watch if volume grows (e.g. hiring or 2nd site).</td></tr>
                <tr><td><strong style="color:var(--green);">4</strong></td><td>"We scrambled before our insurance renewal / inspection last year."</td><td>Strong buyer signal. Ask for follow-up demo!</td></tr>
                <tr><td><strong style="color:var(--green);">5</strong></td><td>"Someone just lapsed or we're expanding—what does it cost?"</td><td>Urgent buyer. Book 10-min walkthrough immediately.</td></tr>
              </tbody>
            </table>
          </div>
          <h4>The 4-Part Business Check (Log These Every Call)</h4>
          <ul>
            <li><strong>1. Volume (Can they feel it?):</strong> How many total active docs/certs across staff + contractors + devices? (Under 10 = low pain. 25–60+ = real pain.)</li>
            <li><strong>2. Proof of Pain (Not hypothetical):</strong> Did something actually slip, delay an insurance renewal, or eat real hours in the last 12 months?</li>
            <li><strong>3. Buyer / Owner:</strong> Who actually gets yelled at if a cert lapses—and who holds the company card? (Usually the <strong>Practice Manager</strong> or <strong>Owner</strong>.)</li>
            <li><strong>4. Polite Lie Detector:</strong> Ignore <em>"that sounds cool!"</em> Ask: <em>"Is this a small monthly bill you'd actually pay to make disappear, or is your current setup honestly fine?"</em></li>
          </ul>
        </div>
      `;
    }

