    // Tracker logic
    let leads = (() => {
      try {
        const raw = localStorage.getItem(LEADS_KEY);
        if (raw) { const p = JSON.parse(raw); if (Array.isArray(p)) return p; }
      } catch (e) {}
      // Start blank for new visitors — each person adds their own businesses (auto-saved in their browser)
      return [];
    })();

    function persistLeads() {
      localStorage.setItem(LEADS_KEY, JSON.stringify(leads));
      scheduleCloudSync();
    }
    function avg(nums) {
      const v = nums.map(Number).filter(n => !isNaN(n) && n > 0);
      return v.length ? (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1) : "—";
    }
    function pct(n, d) { return d ? Math.round((n / d) * 100) + "%" : "—"; }
    function statsFor(list) {
      const dialed = list.filter(l => l.status !== "Not Called").length;
      const completed = list.filter(l => l.status === "Completed");
      return {
        total: list.length, dialed, completed: completed.length,
        connectRate: pct(completed.length, dialed),
        avgPain: avg(completed.map(l => l.painScore)),
        avgDocs: avg(completed.map(l => l.docsCount)),
        avgHrs: avg(completed.map(l => l.hrsMo)),
        slipRate: pct(completed.filter(l => l.slip === "Y").length, completed.length),
        wtpRate: pct(completed.filter(l => l.wtp === "Y").length, completed.length),
        followY: list.filter(l => l.followUp === "Y").length
      };
    }

    function renderTracker() {
      const all = statsFor(leads);
      const goalTarget = 5;
      const goalPct = Math.min(100, Math.round((all.dialed / goalTarget) * 100));
      const gText = document.getElementById("goalText");
      const gBar = document.getElementById("goalBar");
      if (gText) gText.textContent = `${all.dialed} / ${goalTarget} leads contacted${all.dialed >= goalTarget ? " — Goal hit! Keep collecting honest data." : " — aim for honest notes, not perfect scores."}`;
      if (gBar) gBar.style.width = goalPct + "%";
      const c1 = statsFor(leads.filter(l => l.category === "Cat 1 (1-5)"));
      const c2 = statsFor(leads.filter(l => l.category === "Cat 2 (8-16)"));

      document.getElementById("kpiGrid").innerHTML = `
        <div class="card"><div class="kpi-label">Total Leads</div><div class="kpi-value">${all.total}</div><div class="kpi-sub">${all.dialed} dialed</div></div>
        <div class="card"><div class="kpi-label">Completed Calls</div><div class="kpi-value">${all.completed}</div><div class="kpi-sub">${all.connectRate} connect rate</div></div>
        <div class="card"><div class="kpi-label">Avg Pain Score</div><div class="kpi-value">${all.avgPain}</div><div class="kpi-sub">Target: 4.0+</div></div>
        <div class="card"><div class="kpi-label">Past Slip / Audit</div><div class="kpi-value">${all.slipRate}</div><div class="kpi-sub">of completed calls</div></div>
        <div class="card"><div class="kpi-label">Willing to Pay</div><div class="kpi-value">${all.wtpRate}</div><div class="kpi-sub">marked "Y"</div></div>
        <div class="card"><div class="kpi-label">Demo Follow-Ups</div><div class="kpi-value">${all.followY}</div><div class="kpi-sub">consented leads</div></div>
      `;

      const methods = {};
      leads.forEach(l => { if (l.method) methods[l.method] = (methods[l.method] || 0) + 1; });
      const entries = Object.entries(methods).sort((a, b) => b[1] - a[1]);
      const maxM = entries.length ? entries[0][1] : 1;
      const bars = entries.length
        ? entries.map(([m, cnt]) => `<div class="bar-item"><div class="bar-label" title="${esc(m)}">${esc(m)}</div><div class="bar-track"><div class="bar-fill" style="width:${(cnt / maxM) * 100}%"></div></div><div>${cnt}</div></div>`).join("")
        : `<div style="color:var(--muted);font-size:0.8rem;">Log completed calls to see tracking method breakdown.</div>`;

      document.getElementById("compareGrid").innerHTML = `
        <div class="card compare-card"><h3><span>Cat 1: Small Boutiques (1–5)</span><span class="badge cat-1">${c1.total} leads</span></h3>
          <div class="stat-row"><span>Completed / Dialed</span><strong>${c1.completed} / ${c1.dialed} (${c1.connectRate})</strong></div>
          <div class="stat-row"><span>Avg Pain Score (1–5)</span><strong>${c1.avgPain}</strong></div>
          <div class="stat-row"><span>Avg Docs/Certs Tracked</span><strong>${c1.avgDocs}</strong></div>
          <div class="stat-row"><span>Avg Chasing Hrs/Mo</span><strong>${c1.avgHrs}</strong></div>
          <div class="stat-row"><span>Slip Rate / WTP Rate</span><strong>${c1.slipRate} / ${c1.wtpRate}</strong></div>
        </div>
        <div class="card compare-card"><h3><span>Cat 2: Multi-Provider (8–16)</span><span class="badge cat-2">${c2.total} leads</span></h3>
          <div class="stat-row"><span>Completed / Dialed</span><strong>${c2.completed} / ${c2.dialed} (${c2.connectRate})</strong></div>
          <div class="stat-row"><span>Avg Pain Score (1–5)</span><strong>${c2.avgPain}</strong></div>
          <div class="stat-row"><span>Avg Docs/Certs Tracked</span><strong>${c2.avgDocs}</strong></div>
          <div class="stat-row"><span>Avg Chasing Hrs/Mo</span><strong>${c2.avgHrs}</strong></div>
          <div class="stat-row"><span>Slip Rate / WTP Rate</span><strong>${c2.slipRate} / ${c2.wtpRate}</strong></div>
        </div>
        <div class="card compare-card"><h3><span>Current Tracking Methods</span><span style="color:var(--muted);font-size:0.75rem;">All logged</span></h3>${bars}</div>
      `;

      const q = document.getElementById("searchInput").value.trim().toLowerCase();
      const cat = document.getElementById("catFilter").value;
      const st = document.getElementById("statusFilter").value;
      const filtered = leads.filter(l => {
        if (cat !== "ALL" && l.category !== cat) return false;
        if (st !== "ALL" && l.status !== st) return false;
        if (q) {
          const hay = [l.name, l.area, l.contacts, l.notes, l.painStory, l.software, l.method].join(" ").toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      const tbody = document.getElementById("tableBody");
      if (!filtered.length) {
        tbody.innerHTML = leads.length === 0
          ? `<tr><td colspan="11" class="empty" style="padding:32px;">
              <div style="font-size:0.95rem;color:var(--text);font-weight:600;margin-bottom:6px;">Your personal Call Tracker is blank &amp; ready</div>
              <div style="font-size:0.82rem;margin-bottom:14px;">Add your own businesses below—your list auto-saves privately in this browser every time you visit.<br/>Use <strong>Export CSV</strong> / <strong>Import CSV</strong> to back up or move between devices.</div>
              <button type="button" class="btn-primary" onclick="openModal()" style="margin-right:6px;">+ Add Your First Lead</button>
              <button type="button" onclick="loadSample()">Load Cincy Sample</button>
            </td></tr>`
          : `<tr><td colspan="11" class="empty">No leads match your filters.</td></tr>`;
        return;
      }
      tbody.innerHTML = filtered.map(l => {
        const pn = Number(l.painScore);
        const pc = pn >= 4 ? "pain-hi" : pn === 3 ? "pain-mid" : "pain-lo";
        const sc = l.status === "Completed" ? "st-completed" : l.status === "Not Called" ? "st-not-called" : l.status === "Not Interested" ? "st-dead" : "st-progress";
        return `
          <tr>
            <td><strong>${esc(l.name)}</strong><div class="clinic-sub">${esc(l.area)}${l.phone ? " · " + esc(l.phone) : ""}</div>${l.website ? `<a class="link" href="${esc(l.website)}" target="_blank" rel="noopener">Website ↗</a>` : ""}</td>
            <td><span class="badge ${l.category === "Cat 2 (8-16)" ? "cat-2" : "cat-1"}">${esc(l.category)}</span></td>
            <td><span class="badge ${sc}">${esc(l.status)}</span></td>
            <td>${esc(l.method || "—")}</td>
            <td>${esc(l.docsCount || "—")}</td>
            <td>${esc(l.hrsMo || "—")}</td>
            <td>${esc(l.slip || "—")}</td>
            <td><span class="${pc}">${esc(l.painScore || "—")}</span></td>
            <td>${esc(l.wtp || "—")}${l.price ? ` ($${esc(l.price)})` : ""}</td>
            <td>${l.followUp === "Y" ? `<span style="color:var(--green)">Yes</span>` : esc(l.followUp || "—")}${l.nextDate ? `<div class="clinic-sub">${esc(l.nextDate)}</div>` : ""}</td>
            <td><div class="row-actions"><button onclick="openModal('${esc(l.id)}')">Edit / Log</button><button class="btn-danger" onclick="deleteLead('${esc(l.id)}')">Del</button></div></td>
          </tr>`;
      }).join("");
    }

    function openModal(id = null) {
      document.getElementById("leadForm").reset();
      document.getElementById("f_id").value = "";
      if (id) {
        const l = leads.find(x => x.id === id);
        if (!l) return;
        document.getElementById("modalTitle").textContent = "Log / Edit: " + l.name;
        document.getElementById("f_id").value = l.id;
        CSV_FIELDS.forEach(k => { const el = document.getElementById("f_" + k); if (el) el.value = l[k] ?? ""; });
      } else {
        document.getElementById("modalTitle").textContent = "Add New Lead";
      }
      document.getElementById("modalBg").classList.add("open");
    }
    function closeModal() { document.getElementById("modalBg").classList.remove("open"); }
    function saveLead(e) {
      e.preventDefault();
      const id = document.getElementById("f_id").value || ("lead_" + Date.now());
      const obj = { id };
      CSV_FIELDS.forEach(k => { const el = document.getElementById("f_" + k); obj[k] = el ? el.value.trim() : ""; });
      const idx = leads.findIndex(x => x.id === id);
      if (idx >= 0) leads[idx] = obj; else leads.unshift(obj);
      persistLeads(); closeModal(); renderTracker(); toast("Lead saved!");
    }
    function deleteLead(id) {
      if (!confirm("Delete this lead?")) return;
      leads = leads.filter(x => x.id !== id); persistLeads(); renderTracker(); toast("Deleted");
    }
    function loadSample() {
      if (leads.length && !confirm("Replace current list with the 10 Cincinnati sample med spas?")) return;
      leads = structuredClone(SAMPLE_LEADS); persistLeads(); renderTracker(); toast("Loaded Cincinnati sample");
    }
    function clearAll() {
      if (!confirm("Clear all leads to start a fresh batch?")) return;
      leads = []; persistLeads(); renderTracker(); toast("Cleared");
    }
    function csvEscape(v) {
      const s = String(v ?? "");
      return (s.includes(",") || s.includes('"') || s.includes("\n")) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }
    function exportCSV() {
      const rows = [CSV_FIELDS.join(","), ...leads.map(l => CSV_FIELDS.map(k => csvEscape(l[k])).join(","))];
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" }));
      a.download = "certguard_leads_" + new Date().toISOString().slice(0, 10) + ".csv";
      a.click(); toast("CSV exported!");
    }
    function parseCSV(text) {
      const rows = []; let row = [], val = "", inQ = false;
      for (let i = 0; i < text.length; i++) {
        const c = text[i], n = text[i + 1];
        if (inQ) { if (c === '"' && n === '"') { val += '"'; i++; } else if (c === '"') inQ = false; else val += c; }
        else {
          if (c === '"') inQ = true;
          else if (c === ",") { row.push(val); val = ""; }
          else if (c === "\n" || (c === "\r" && n === "\n")) { row.push(val); rows.push(row); row = []; val = ""; if (c === "\r") i++; }
          else val += c;
        }
      }
      if (val.length || row.length) { row.push(val); rows.push(row); }
      return rows;
    }
    function importCSV(ev) {
      const file = ev.target.files[0]; if (!file) return;
      const r = new FileReader();
      r.onload = () => {
        const rows = parseCSV(r.result); if (rows.length < 2) return toast("CSV is empty");
        const headers = rows[0].map(h => h.trim());
        leads = rows.slice(1).filter(x => x.some(y => y.trim())).map((row, i) => {
          const obj = { id: "imp_" + Date.now() + "_" + i };
          CSV_FIELDS.forEach(k => { const idx = headers.indexOf(k); obj[k] = idx >= 0 ? (row[idx] || "").trim() : ""; });
          if (!obj.name && row[0]) obj.name = row[0].trim();
          if (!obj.status) obj.status = "Not Called";
          if (!obj.category) obj.category = "Cat 1 (1-5)";
          return obj;
        });
        persistLeads(); renderTracker(); toast(`Imported ${leads.length} leads`);
      };
      r.readAsText(file); ev.target.value = "";
    }

