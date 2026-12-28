    // Quiz Lab logic (Dynamic Startup Quiz for ALL 50 US states + regions)
    let quizStateAbbr = localStorage.getItem(STATE_KEY) || "OH";
    let currentQuiz = QUIZ_BANK[0];
    let lastPayload = null;

    function buildRegionalStartupQuiz(abbr) {
      const s = STATES_DB.find(x => x.abbr === abbr) || STATES_DB.find(x => x.abbr === "OH") || STATES_DB[0];
      const otherTerms = STATES_DB
        .filter(x => x.abbr !== s.abbr && x.agreement !== s.agreement)
        .map(x => x.agreement);
      const uniqueOthers = [...new Set(otherTerms)];
      const distractor1 = uniqueOthers[s.name.length % uniqueOthers.length] || "Standardized Procedures Protocol";
      const distractor2 = uniqueOthers[(s.name.length + 7) % uniqueOthers.length] || "Independent Practice Charter";
      const tierLabel = s.npTier === "fpa"
        ? "Full Practice Authority (FPA)"
        : s.npTier === "reduced"
          ? "Reduced Practice (collaborative agreement required)"
          : "Restricted Practice (physician supervision / delegation required)";
      const wrongTiers = [
        "Full Practice Authority (FPA)",
        "Reduced Practice (collaborative agreement required)",
        "Restricted Practice (physician supervision / delegation required)",
        "No state oversight for APRNs/NPs"
      ].filter(t => t !== tierLabel).slice(0, 3);
      const otherBoards = STATES_DB
        .filter(x => x.abbr !== s.abbr && x.boards !== s.boards)
        .map(x => x.boards);
      const boardD1 = otherBoards[s.name.length % otherBoards.length] || "Federal Clinic Licensing Board";
      const boardD2 = otherBoards[(s.name.length + 11) % otherBoards.length] || "Department of General Commerce Only";

      const makeShuffled = (correctText, wrongs, seed) => {
        const arr = [correctText, ...wrongs];
        const shift = seed % arr.length;
        const rotated = arr.slice(shift).concat(arr.slice(0, shift));
        return { options: rotated, correct: rotated.indexOf(correctText) };
      };
      const seed = s.name.length + s.abbr.charCodeAt(0) + s.abbr.charCodeAt(1);
      const q1 = makeShuffled(s.agreement, [distractor1, distractor2, "HIPAA Business Associate Agreement (BAA)"], seed + 1);
      const q2 = makeShuffled(tierLabel, wrongTiers, seed + 2);
      const q3 = makeShuffled(s.boards, [boardD1, boardD2, "None — aesthetic clinics are self-regulated"], seed + 3);
      const q4 = makeShuffled(s.rxNote, [
        "Any employee may stock and dispense prescription injectables with no clinic permit.",
        "Federal retail business licenses replace all state/national pharmacy rules.",
        "Prescription stock never requires renewal tracking or oversight."
      ], seed + 4);
      const q5 = makeShuffled(s.laserNote, [
        "No training, delegation, or registration applies to medical lasers.",
        "Only equipment manufacturers track clinic laser compliance.",
        "Cosmetic lasers are regulated strictly as consumer hair dryers."
      ], seed + 5);
      const q6 = makeShuffled(
        '"Zero patient charts, zero PHI, no EHR integration, no BAA needed—strictly staff credentials, insurance COIs, and clinic/device permits."',
        [
          '"We store all of your patient medical records right alongside your staff licenses."',
          '"We replace your booking system and EHR."',
          '"Don\'t worry about HIPAA, we\'re just starting out."'
        ],
        seed + 6
      );

      return {
        id: "startup_" + s.abbr.toLowerCase(),
        title: `Startup Quiz — ${s.name} (${s.abbr})`,
        questions: [
          {
            id: "sq1", type: "mc", tag: `${s.name} Terminology`,
            text: `In ${s.name}, which agreement/oversight term should you recognize when speaking with a clinic owner or NP?`,
            options: q1.options,
            correct: q1.correct
          },
          {
            id: "sq2", type: "mc", tag: `${s.name} Practice Tier`,
            text: `How is NP / APRN practice authority classified for ${s.name} in our Training Guide?`,
            options: q2.options,
            correct: q2.correct
          },
          {
            id: "sq3", type: "mc", tag: `${s.name} Regulatory Boards`,
            text: `Which oversight bodies govern licensing and compliance in ${s.name}?`,
            options: q3.options,
            correct: q3.correct
          },
          {
            id: "sq4", type: "mc", tag: `${s.name} Rx / Injectables`,
            text: `Which statement best matches ${s.name}'s note on prescription injectables (Botox / fillers / GLP-1s)?`,
            options: q4.options,
            correct: q4.correct
          },
          {
            id: "sq5", type: "mc", tag: `${s.name} Laser / Devices`,
            text: `Which statement best reflects ${s.name}'s rule on cosmetic medical lasers/devices?`,
            options: q5.options,
            correct: q5.correct
          },
          {
            id: "sq6", type: "mc", tag: "Insider Trust (HIPAA)",
            text: "Which phrase builds the most instant trust about HIPAA when talking to a clinic owner?",
            options: q6.options,
            correct: q6.correct
          },
          {
            id: "sq7", type: "open", tag: `${s.name} Roleplay — Opener`,
            text: `Write your exact 15-second opener for calling an independent clinic in ${s.name} (${s.abbr}). Keep it natural, non-salesy, and peer-to-peer.`,
            hint: `Reference ${s.name}-specific rules (${s.agreement}), mention zero patient data/BAA, and ask for a quick 60 seconds.`
          },
          {
            id: "sq8", type: "open", tag: "Roleplay — Objection",
            text: 'The manager says: "We just track all of that in a Google Sheet and a binder." How do you reply in 1–2 sentences without pushing?',
            hint: "Validate their setup, then ask one sharp question about chasing expiring renewals or 1099s."
          },
          {
            id: "sq9", type: "open", tag: `${s.name} Discovery`,
            text: `You have 60 seconds left with a multi-provider clinic in ${s.name}. Which 2 questions uncover real payable pain?`,
            hint: `Think about ${s.agreement}, chasing 1099 COIs, past audit scrambles, and upcoming renewals.`
          },
          {
            id: "sq10", type: "open", tag: "Self-Check",
            text: `What ${s.name}-specific rule or call moment still makes you hesitate?`,
            hint: "Be honest—this tells us what to drill next."
          }
        ]
      };
    }

    function getQuizListForState() {
      const startup = buildRegionalStartupQuiz(quizStateAbbr);
      return [startup, ...QUIZ_BANK];
    }

    function initQuizStateSelector() {
      const sel = document.getElementById("quizStateSelect");
      if (!sel) return;
      const us = STATES_DB.filter(s => s.abbr !== "AU" && s.abbr !== "NZ");
      const intl = STATES_DB.filter(s => s.abbr === "AU" || s.abbr === "NZ");
      sel.innerHTML =
        `<optgroup label="United States (50 States)">` +
        us.map(s => `<option value="${s.abbr}">${s.name} (${s.abbr})</option>`).join("") +
        `</optgroup><optgroup label="International Regions">` +
        intl.map(s => `<option value="${s.abbr}">${s.name} (${s.abbr})</option>`).join("") +
        `</optgroup>`;
      sel.value = quizStateAbbr;
    }

    function initQuizSelector() {
      initQuizStateSelector();
      const list = getQuizListForState();
      const sel = document.getElementById("quizLevelSelect");
      sel.innerHTML = list.map(q => `<option value="${q.id}">${esc(q.title)}</option>`).join("");
      currentQuiz = list[0];
    }

    function switchQuizState() {
      const sel = document.getElementById("quizStateSelect");
      quizStateAbbr = sel ? sel.value : "OH";
      localStorage.setItem(STATE_KEY, quizStateAbbr);
      const list = getQuizListForState();
      const lvlSel = document.getElementById("quizLevelSelect");
      lvlSel.innerHTML = list.map(q => `<option value="${q.id}">${esc(q.title)}</option>`).join("");
      currentQuiz = list[0];
      document.getElementById("resultBox").classList.remove("open");
      lastPayload = null;
      renderQuiz();
      toast(`Loaded ${currentQuiz.title}`);
    }

    function switchQuizLevel() {
      const id = document.getElementById("quizLevelSelect").value;
      const list = getQuizListForState();
      currentQuiz = list.find(q => q.id === id) || list[0];
      document.getElementById("resultBox").classList.remove("open");
      lastPayload = null;
      renderQuiz();
    }
    function renderQuiz() {
      const form = document.getElementById("quizForm");
      form.innerHTML = currentQuiz.questions.map((q, idx) => q.type === "mc"
        ? `<div class="q-card"><div class="q-head"><span class="q-tag">${esc(q.tag)}</span><span style="font-size:0.74rem;color:var(--muted);">Q${idx + 1} · Auto-graded</span></div><div class="q-text">${esc(q.text)}</div><div class="opts">${q.options.map((o, oi) => `<label class="opt"><input type="radio" name="${q.id}" value="${oi}" onchange="saveQuizDraft()" /><span>${esc(o)}</span></label>`).join("")}</div></div>`
        : `<div class="q-card"><div class="q-head"><span class="q-tag">${esc(q.tag)}</span><span style="font-size:0.74rem;color:var(--muted);">Q${idx + 1} · Graded in Chat</span></div><div class="q-text">${esc(q.text)}</div><textarea id="${q.id}" placeholder="Type how you'd actually say it out loud..." oninput="saveQuizDraft()"></textarea>${q.hint ? `<div class="hint">Tip: ${esc(q.hint)}</div>` : ""}</div>`
      ).join("");
      loadQuizDraft();
    }
    function saveQuizDraft() {
      const data = { student: document.getElementById("studentName").value, confidence: document.getElementById("confidence").value, answers: {} };
      currentQuiz.questions.forEach(q => {
        if (q.type === "mc") { const c = document.querySelector(`input[name="${q.id}"]:checked`); if (c) data.answers[q.id] = c.value; }
        else { data.answers[q.id] = document.getElementById(q.id).value; }
      });
      localStorage.setItem(QUIZ_DRAFT_PREFIX + currentQuiz.id, JSON.stringify(data));
    }
    function loadQuizDraft() {
      try {
        const raw = localStorage.getItem(QUIZ_DRAFT_PREFIX + currentQuiz.id);
        if (!raw) return;
        const data = JSON.parse(raw);
        if (data.student) document.getElementById("studentName").value = data.student;
        if (data.confidence) document.getElementById("confidence").value = data.confidence;
        currentQuiz.questions.forEach(q => {
          const val = data.answers?.[q.id]; if (val === undefined) return;
          if (q.type === "mc") { const r = document.querySelector(`input[name="${q.id}"][value="${val}"]`); if (r) r.checked = true; }
          else { document.getElementById(q.id).value = val; }
        });
      } catch (e) {}
    }
    function generateResults() {
      let mcCorrect = 0, mcTotal = 0;
      const items = currentQuiz.questions.map((q, idx) => {
        if (q.type === "mc") {
          mcTotal++;
          const c = document.querySelector(`input[name="${q.id}"]:checked`);
          const val = c ? Number(c.value) : null;
          const ok = val === q.correct; if (ok) mcCorrect++;
          return { number: idx + 1, tag: q.tag, type: "mc", selectedText: val !== null ? q.options[val] : "(unanswered)", correct: ok };
        }
        return { number: idx + 1, tag: q.tag, type: "open", response: document.getElementById(q.id).value.trim() || "(blank)" };
      });
      lastPayload = {
        quiz: currentQuiz.title,
        student: document.getElementById("studentName").value.trim() || "Anonymous",
        confidenceBefore: Number(document.getElementById("confidence").value),
        completedAt: new Date().toISOString(),
        mcScore: `${mcCorrect}/${mcTotal}`,
        mcPercent: Math.round((mcCorrect / mcTotal) * 100),
        items
      };
      document.getElementById("scorePill").textContent = `MC Score: ${lastPayload.mcScore} (${lastPayload.mcPercent}%) — Ready for Chat Grading`;
      document.getElementById("exportPreview").textContent = formatReport(lastPayload);
      document.getElementById("resultBox").classList.add("open");
      document.getElementById("resultBox").scrollIntoView({ behavior: "smooth" });
    }
    function formatReport(p) {
      const lines = [`=== CERTGUARD QUIZ EXPORT ===`, `Quiz: ${p.quiz}`, `Name: ${p.student} | Confidence: ${p.confidenceBefore}/5`, `Multiple Choice Score: ${p.mcScore} (${p.mcPercent}%)`, `Completed: ${new Date(p.completedAt).toLocaleString()}`, ``];
      p.items.forEach(it => {
        if (it.type === "mc") lines.push(`Q${it.number} [${it.tag}] — ${it.correct ? "CORRECT" : "WRONG"}`, `  Answer: ${it.selectedText}`, ``);
        else lines.push(`Q${it.number} [${it.tag}] (OPEN-ENDED)`, `  ${it.response}`, ``);
      });
      return lines.join("\n");
    }
    async function copyResults() {
      if (!lastPayload) generateResults();
      try { await navigator.clipboard.writeText(formatReport(lastPayload)); toast("Copied for chat grading!"); }
      catch (e) { alert("Select the text below and press Ctrl+C."); }
    }
    function downloadJSON() {
      if (!lastPayload) generateResults();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(lastPayload, null, 2)], { type: "application/json" }));
      a.download = `certguard_${currentQuiz.id}_${new Date().toISOString().slice(0, 10)}.json`;
      a.click(); toast("JSON downloaded!");
    }
    function resetQuiz() {
      if (!confirm("Reset answers for this quiz level?")) return;
      localStorage.removeItem(QUIZ_DRAFT_PREFIX + currentQuiz.id);
      document.getElementById("quizForm").reset();
      document.getElementById("resultBox").classList.remove("open");
      lastPayload = null;
    }

