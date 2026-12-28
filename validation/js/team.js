    function updateTeamUnreadBadge() {
      const b = document.getElementById("teamUnreadBadge");
      if (!b) return;
      if (teamUnreadCount > 0) {
        b.textContent = teamUnreadCount;
        b.style.display = "inline-block";
      } else {
        b.style.display = "none";
      }
    }
    function clearTeamUnread() {
      teamUnreadCount = 0;
      updateTeamUnreadBadge();
    }


    // Shared Team Log (Single moderated live room — no P2P DMs, no personal emails exposed)
    let teamMessages = [];
    let teamComments = [];
    let openReplyThreads = new Set();
    let teamRealtimeChannel = null;

    function subscribeTeamRealtime() {
      if (!sb || !currentUser || teamRealtimeChannel) return;
      const badge = document.getElementById("teamLiveBadge");
      teamRealtimeChannel = sb
        .channel("team_feed_live")
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "team_feed" }, (payload) => {
          const row = payload?.new;
          if (!row || teamMessages.some(m => m.id === row.id)) return;
          teamMessages.unshift(row);
          renderTeamFeed();
          const onTeam = document.getElementById("view-team")?.classList.contains("active");
          if (!onTeam && currentUser && row.user_id !== currentUser.id) {
            teamUnreadCount++;
            updateTeamUnreadBadge();
            toast(`New ${row.tag || "Team"} note from ${row.author_name || "teammate"}`);
          }
        })
        .on("postgres_changes", { event: "DELETE", schema: "public", table: "team_feed" }, (payload) => {
          const id = payload?.old?.id;
          if (!id) return;
          teamMessages = teamMessages.filter(m => m.id !== id);
          teamComments = teamComments.filter(c => c.post_id !== id);
          renderTeamFeed();
        })
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "team_comments" }, (payload) => {
          const row = payload?.new;
          if (!row || teamComments.some(c => c.id === row.id)) return;
          teamComments.push(row);
          renderTeamFeed();
          const onTeam = document.getElementById("view-team")?.classList.contains("active");
          if (!onTeam && currentUser && row.user_id !== currentUser.id) {
            teamUnreadCount++;
            updateTeamUnreadBadge();
            toast(`New reply from ${row.author_name || "teammate"}`);
          }
        })
        .on("postgres_changes", { event: "DELETE", schema: "public", table: "team_comments" }, (payload) => {
          const id = payload?.old?.id;
          if (!id) return;
          teamComments = teamComments.filter(c => c.id !== id);
          renderTeamFeed();
        })
        .subscribe((status) => {
          if (!badge) return;
          if (status === "SUBSCRIBED") {
            badge.textContent = "● Live";
            badge.className = "badge st-completed";
          } else {
            badge.textContent = "Manual Refresh";
            badge.className = "badge st-not-called";
          }
        });
    }
    const TEAM_TAG_META = {
      "Call Note": {
        color: "var(--accent)", bg: "var(--accent-soft)",
        desc: "Quick factual summary of what happened on a call (no personal info or full scripts).",
        example: 'e.g. "Clinic B (Cat 2, OH) — spoke with office manager, tracks 9 staff COIs in a Google Sheet, asked to circle back next month."'
      },
      "Objection": {
        color: "var(--yellow)", bg: "var(--yellow-soft)",
        desc: "Exact pushback or wording heard so we can improve responses across the whole team.",
        example: 'e.g. "Exact quote: \'We already use Boulevard so we thought it handled licenses too.\' Need to clarify booking vs. compliance."'
      },
      "DNC / Opt-Out": {
        color: "var(--red)", bg: "var(--red-soft)",
        desc: "Log any business that asked not to be called again so the whole team respects the opt-out (do NOT post personal emails/numbers).",
        example: 'e.g. "Maple Aesthetics (Cat 1, KY) — politely asked to be removed from outreach. Marked Not Interested / DNC."'
      },
      "Lead Insight": {
        color: "var(--purple)", bg: "var(--purple-soft)",
        desc: "Patterns about tools spotted, staffing setups, best call windows, or who actually manages compliance.",
        example: 'e.g. "Most Cat 2 clinics we checked run RepeatMD + Zenoti, and the Practice Manager—not the MD—handles renewals."'
      },
      "Bug / Fix": {
        color: "#ea580c", bg: "rgba(234,88,12,0.14)",
        desc: "Broken buttons, typos, mobile display glitches, or confusing steps in the Validation Hub or prototype app.",
        example: 'e.g. "iPhone Safari: Quiz Lab export box scrolls slightly tight when keyboard is open."'
      },
      "SOP / Rule": {
        color: "var(--text-2)", bg: "var(--panel-2)",
        desc: "Process questions, wording clarifications, or updates for leadership before changing how we operate.",
        example: 'e.g. "Should we log unanswered voicemails separately from Gatekeeper pickups in the tracker?"'
      },
      "Shout-Out / Help": {
        color: "#0891b2", bg: "rgba(8,145,178,0.14)",
        desc: "Give a teammate quick credit or ask the team for a hand with a call question or setup step.",
        example: 'e.g. "Need a hand: how should I answer if a clinic asks about TDDD vs. DEA? Also shout-out to Josh for the crisp notes!"'
      },
      "Win": {
        color: "var(--green)", bg: "var(--green-soft)",
        desc: "Completed honest validation calls, clear pain stories, or team milestones (accuracy counts as a win too!).",
        example: 'e.g. "Completed 4 full research calls today—2 clinics scored Pain 4/5 and agreed to a follow-up look later."'
      }
    };

    function teamTagBadge(tag) {
      const m = TEAM_TAG_META[tag] || TEAM_TAG_META["Call Note"];
      return `<span class="pill" style="color:${m.color};background:${m.bg};border-color:${m.color};">${esc(tag || "Call Note")}</span>`;
    }

    function updateTeamTagHint() {
      const sel = document.getElementById("teamTag");
      const hint = document.getElementById("teamTagHint");
      const inp = document.getElementById("teamMsgInput");
      if (!sel || !hint) return;
      const meta = TEAM_TAG_META[sel.value] || TEAM_TAG_META["Call Note"];
      hint.style.borderLeft = `3px solid ${meta.color}`;
      hint.innerHTML = `${teamTagBadge(sel.value)} <span style="margin-left:6px;">${esc(meta.desc)}</span><div class="clinic-sub" style="margin-top:4px;font-style:italic;">${esc(meta.example)}</div>`;
      if (inp) inp.placeholder = meta.example;
    }

    function renderTeamTagGuide() {
      const box = document.getElementById("teamTagGuide");
      if (!box) return;
      box.innerHTML = Object.entries(TEAM_TAG_META).map(([tag, meta]) => `
        <div style="background:var(--panel-2);border:1px solid var(--border);border-left:3px solid ${meta.color};border-radius:7px;padding:8px 10px;">
          ${teamTagBadge(tag)}
          <span style="color:var(--text-2);margin-left:6px;">${esc(meta.desc)}</span>
          <div class="clinic-sub" style="margin-top:3px;font-style:italic;">${esc(meta.example)}</div>
        </div>
      `).join("");
    }

    async function loadTeamFeed(showMsg) {
      updateTeamTagHint();
      renderTeamTagGuide();
      const asEl = document.getElementById("teamPostingAs");
      if (asEl) {
        asEl.textContent = currentUser
          ? `Posting as: ${profileData.name || currentUser.email.split("@")[0]} (email hidden)`
          : "Sign in (top bar) to view & post to the shared team log.";
      }
      const badge = document.getElementById("teamLiveBadge");
      if (!sb || !currentUser) {
        if (badge) {
          badge.textContent = "Sign in to view";
          badge.className = "badge st-not-called";
        }
        renderTeamFeed();
        return;
      }
      if (badge && !teamRealtimeChannel) {
        badge.textContent = "Connecting...";
        badge.className = "badge st-not-called";
      }
      try {
        const { data, error } = await sb
          .from("team_feed")
          .select("id, user_id, author_name, tag, message, created_at")
          .order("created_at", { ascending: false })
          .limit(200);
        if (error) throw error;
        teamMessages = Array.isArray(data) ? data : [];
        // Load comments (gracefully skipped if team_comments table hasn't been created yet)
        try {
          const cRes = await sb
            .from("team_comments")
            .select("id, post_id, user_id, author_name, message, created_at")
            .order("created_at", { ascending: true })
            .limit(500);
          if (!cRes.error && Array.isArray(cRes.data)) teamComments = cRes.data;
        } catch (e) {}
        renderTeamFeed();
        subscribeTeamRealtime();
        if (showMsg) toast("Team log refreshed");
      } catch (err) {
        console.warn("Team log load error:", err);
        const list = document.getElementById("teamFeedList");
        if (list) list.innerHTML = `<div class="card empty">Team log table isn't created in Supabase yet—run the short SQL snippet to activate it.</div>`;
      }
    }

    function renderTeamFeed() {
      const list = document.getElementById("teamFeedList");
      if (!list) return;
      if (!currentUser) {
        list.innerHTML = `<div class="card empty">Click <strong>Sign In / Sync</strong> in the top bar to view and post to the shared team log.</div>`;
        return;
      }
      const q = (document.getElementById("teamSearch")?.value || "").trim().toLowerCase();
      const tagF = document.getElementById("teamFilter")?.value || "ALL";
      const sortF = document.getElementById("teamSort")?.value || "newest";
      const rows = teamMessages.filter(m => {
        if (tagF !== "ALL" && m.tag !== tagF) return false;
        if (q && !(m.message + " " + m.author_name + " " + m.tag).toLowerCase().includes(q)) return false;
        return true;
      }).slice().sort((a, b) => {
        if (sortF === "oldest") return new Date(a.created_at) - new Date(b.created_at);
        if (sortF === "category") return String(a.tag || "").localeCompare(String(b.tag || "")) || (new Date(b.created_at) - new Date(a.created_at));
        if (sortF === "author") return String(a.author_name || "").localeCompare(String(b.author_name || "")) || (new Date(b.created_at) - new Date(a.created_at));
        return new Date(b.created_at) - new Date(a.created_at);
      });
      if (!rows.length) {
        list.innerHTML = `<div class="card empty">No team log entries yet. Post a quick call note or objection above!</div>`;
        return;
      }
      list.innerHTML = rows.map(m => {
        const mine = currentUser && m.user_id === currentUser.id;
        const meta = TEAM_TAG_META[m.tag] || TEAM_TAG_META["Call Note"];
        const replies = teamComments.filter(c => c.post_id === m.id);
        const isOpen = openReplyThreads.has(m.id);
        const repliesHtml = isOpen ? `
          <div style="margin-top:10px;padding-top:9px;border-top:1px solid var(--border);display:grid;gap:6px;">
            ${replies.map(c => {
              const cMine = currentUser && c.user_id === currentUser.id;
              return `<div style="background:var(--panel-2);border:1px solid var(--border);border-radius:7px;padding:7px 10px;font-size:0.8rem;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                  <div><strong>${esc(c.author_name || "Team Member")}</strong> <span class="clinic-sub" style="margin-left:4px;">${new Date(c.created_at).toLocaleString()}</span></div>
                  ${cMine ? `<button type="button" class="btn-danger" style="padding:1px 6px;font-size:0.68rem;min-height:22px;" onclick="deleteTeamComment('${esc(c.id)}')">Del</button>` : ""}
                </div>
                <div style="color:var(--text-2);margin-top:2px;white-space:pre-wrap;">${esc(c.message)}</div>
              </div>`;
            }).join("")}
            <form onsubmit="postTeamComment(event, '${esc(m.id)}')" style="display:flex;gap:6px;margin-top:2px;">
              <input id="replyInput_${esc(m.id)}" placeholder="Write a quick reply..." style="flex:1;padding:6px 9px;font-size:0.8rem;min-height:34px;" required />
              <button type="submit" class="btn-primary" style="padding:6px 11px;font-size:0.78rem;min-height:34px;">Reply</button>
            </form>
          </div>` : "";
        return `<div class="card" style="padding:12px 14px;border-left:3px solid ${meta.color};">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap;">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <strong style="font-size:0.86rem;">${esc(m.author_name || "Team Member")}</strong>
              ${teamTagBadge(m.tag)}
              <span class="clinic-sub" style="margin:0;">${new Date(m.created_at).toLocaleString()}</span>
            </div>
            <div style="display:flex;align-items:center;gap:6px;">
              <button type="button" style="padding:2px 8px;font-size:0.72rem;min-height:26px;" onclick="toggleReplyThread('${esc(m.id)}')">${isOpen ? "Hide" : "Reply"}${replies.length ? ` (${replies.length})` : ""}</button>
              ${mine ? `<button type="button" class="btn-danger" style="padding:2px 8px;font-size:0.72rem;min-height:26px;" onclick="deleteTeamMessage('${esc(m.id)}')">Delete</button>` : ""}
            </div>
          </div>
          <div style="font-size:0.86rem;color:var(--text-2);line-height:1.45;white-space:pre-wrap;">${esc(m.message)}</div>
          ${repliesHtml}
        </div>`;
      }).join("");
    }

    function toggleReplyThread(postId) {
      if (openReplyThreads.has(postId)) openReplyThreads.delete(postId);
      else openReplyThreads.add(postId);
      renderTeamFeed();
    }

    async function postTeamComment(e, postId) {
      e.preventDefault();
      if (!sb || !currentUser) return openAuthModal();
      const inp = document.getElementById("replyInput_" + postId);
      const message = inp ? inp.value.trim() : "";
      if (!message) return;
      const author_name = (profileData.name || "").trim() || currentUser.email.split("@")[0];
      try {
        const { error } = await sb.from("team_comments").insert({
          post_id: postId,
          user_id: currentUser.id,
          author_name,
          message,
        });
        if (error) throw error;
        if (inp) inp.value = "";
        await loadTeamFeed(false);
        toast("Reply posted!");
      } catch (err) {
        toast("Could not reply: " + (err?.message || "run the team_comments SQL in Supabase"));
      }
    }

    async function deleteTeamComment(id) {
      if (!sb || !currentUser) return;
      try {
        const { error } = await sb.from("team_comments").delete().eq("id", id);
        if (error) throw error;
        teamComments = teamComments.filter(c => c.id !== id);
        renderTeamFeed();
      } catch (err) {
        toast("Could not delete reply");
      }
    }

    async function postTeamMessage(e) {
      e.preventDefault();
      if (!sb || !currentUser) return openAuthModal();
      const inp = document.getElementById("teamMsgInput");
      const tag = document.getElementById("teamTag").value;
      const message = inp.value.trim();
      if (!message) return;
      const author_name = (profileData.name || "").trim() || currentUser.email.split("@")[0];
      try {
        const { error } = await sb.from("team_feed").insert({
          user_id: currentUser.id,
          author_name,
          tag,
          message,
        });
        if (error) throw error;
        inp.value = "";
        await loadTeamFeed(false);
        toast("Posted to Team Log!");
      } catch (err) {
        toast("Could not post: " + (err?.message || "check Supabase setup"));
      }
    }

    async function deleteTeamMessage(id) {
      if (!sb || !currentUser) return;
      if (!confirm("Delete this log entry?")) return;
      try {
        const { error } = await sb.from("team_feed").delete().eq("id", id);
        if (error) throw error;
        await loadTeamFeed(false);
        toast("Deleted");
      } catch (err) {
        toast("Could not delete: " + (err?.message || "error"));
      }
    }

    function exportTeamFeedCSV() {
      if (!teamMessages.length) return toast("Nothing to export yet");
      const rows = [["Date", "Author", "Tag", "Message"], ...teamMessages.map(m => [m.created_at, m.author_name, m.tag, m.message])];
      const csv = rows.map(r => r.map(csvEscape).join(",")).join("\n");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
      a.download = "certlab_team_log_" + new Date().toISOString().slice(0, 10) + ".csv";
      a.click();
      toast("Team log CSV exported!");
    }

