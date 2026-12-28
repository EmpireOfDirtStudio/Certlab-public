    let sb = null;
    let currentUser = null;
    let authMode = "signin";
    let syncTimer = null;

    function initSupabase() {
      try {
        if (!window.supabase || !window.supabase.createClient) return;
        sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        sb.auth.getSession().then(({ data }) => {
          handleSessionChange(data?.session?.user || null, true);
        });
        sb.auth.onAuthStateChange((_event, session) => {
          handleSessionChange(session?.user || null, false);
        });
      } catch (e) {
        console.warn("Supabase init skipped:", e);
      }
    }

    let enrollingFactorId = null;
    let challengeFactorId = null;
    let activeMfaFactorId = null;

    function updateAuthUI() {
      const btn = document.getElementById("authStatusBtn");
      const outView = document.getElementById("authSignedOutView");
      const mfaView = document.getElementById("authMfaChallengeView");
      const inView = document.getElementById("authSignedInView");
      const emailEl = document.getElementById("authUserEmail");
      if (!btn) return;
      if (mfaView) mfaView.style.display = "none";
      if (currentUser) {
        const short = currentUser.email.split("@")[0];
        btn.textContent = "☁ " + short;
        btn.style.borderColor = "rgba(52,211,153,0.5)";
        btn.style.color = "var(--green)";
        if (outView) outView.style.display = "none";
        if (inView) inView.style.display = "block";
        if (emailEl) emailEl.textContent = currentUser.email;
        refreshMfaStatus();
      } else {
        btn.textContent = "Sign In / Sync";
        btn.style.borderColor = "rgba(56,189,248,0.45)";
        btn.style.color = "var(--accent)";
        if (outView) outView.style.display = "block";
        if (inView) inView.style.display = "none";
      }
    }

    async function refreshMfaStatus() {
      if (!sb || !currentUser) return;
      try {
        const { data } = await sb.auth.mfa.listFactors();
        const verified = (data?.totp || []).find(f => f.status === "verified");
        activeMfaFactorId = verified ? verified.id : null;
        const badge = document.getElementById("mfaStatusBadge");
        const offBox = document.getElementById("mfaOffControls");
        const onBox = document.getElementById("mfaOnControls");
        const enrollBox = document.getElementById("mfaEnrollBox");
        if (!badge) return;
        if (verified) {
          badge.textContent = "Active";
          badge.className = "badge st-completed";
          offBox.style.display = "none";
          enrollBox.style.display = "none";
          onBox.style.display = "block";
        } else {
          badge.textContent = "Off";
          badge.className = "badge st-not-called";
          offBox.style.display = "block";
          onBox.style.display = "none";
        }
      } catch (e) {}
    }

    async function startMfaEnroll() {
      if (!sb) return;
      const errBox = document.getElementById("mfaEnrollErr");
      errBox.style.display = "none";
      try {
        const { data, error } = await sb.auth.mfa.enroll({ factorType: "totp", friendlyName: "Authenticator App" });
        if (error) throw error;
        enrollingFactorId = data.id;
        document.getElementById("mfaQrImg").src = data.totp.qr_code;
        document.getElementById("mfaSecretText").textContent = data.totp.secret;
        document.getElementById("mfaOffControls").style.display = "none";
        document.getElementById("mfaEnrollBox").style.display = "block";
        document.getElementById("mfaEnrollCode").value = "";
      } catch (err) {
        toast(err?.message || "Could not start 2FA setup");
      }
    }

    function cancelMfaEnroll() {
      if (enrollingFactorId && sb) {
        sb.auth.mfa.unenroll({ factorId: enrollingFactorId }).catch(() => {});
      }
      enrollingFactorId = null;
      document.getElementById("mfaEnrollBox").style.display = "none";
      document.getElementById("mfaOffControls").style.display = "block";
    }

    async function verifyMfaEnroll(e) {
      e.preventDefault();
      if (!sb || !enrollingFactorId) return;
      const code = document.getElementById("mfaEnrollCode").value.trim();
      const errBox = document.getElementById("mfaEnrollErr");
      errBox.style.display = "none";
      try {
        const { error } = await sb.auth.mfa.challengeAndVerify({ factorId: enrollingFactorId, code });
        if (error) throw error;
        enrollingFactorId = null;
        await refreshMfaStatus();
        toast("2FA enabled!");
      } catch (err) {
        errBox.textContent = err?.message || "Invalid 6-digit code. Try again.";
        errBox.style.display = "block";
      }
    }

    async function disableMfa() {
      if (!sb || !activeMfaFactorId) return;
      if (!confirm("Disable 2FA on your account?")) return;
      try {
        const { error } = await sb.auth.mfa.unenroll({ factorId: activeMfaFactorId });
        if (error) throw error;
        activeMfaFactorId = null;
        await refreshMfaStatus();
        toast("2FA disabled");
      } catch (err) {
        toast(err?.message || "Could not disable 2FA");
      }
    }

    async function submitMfaChallenge(e) {
      e.preventDefault();
      if (!sb || !challengeFactorId) return;
      const code = document.getElementById("mfaChallengeCode").value.trim();
      const errBox = document.getElementById("mfaChallengeErr");
      errBox.style.display = "none";
      try {
        const { error } = await sb.auth.mfa.challengeAndVerify({ factorId: challengeFactorId, code });
        if (error) throw error;
        challengeFactorId = null;
        updateAuthUI();
        await pullCloudState();
        toast("Verified & synced!");
        closeAuthModal();
      } catch (err) {
        errBox.textContent = err?.message || "Invalid 6-digit code.";
        errBox.style.display = "block";
      }
    }

    async function handleSessionChange(user, isBoot) {
      const changed = (user?.id || null) !== (currentUser?.id || null);
      currentUser = user;
      updateAuthUI();
      if (user && (changed || isBoot)) {
        await pullCloudState();
        if (document.getElementById("view-team")?.classList.contains("active")) {
          await loadTeamFeed(false);
        }
      }
    }

    function openAuthModal() {
      document.getElementById("authErrorMsg").style.display = "none";
      document.getElementById("authInfoMsg").style.display = "none";
      updateAuthUI();
      document.getElementById("authModalBg").classList.add("open");
    }
    function closeAuthModal() {
      document.getElementById("authModalBg").classList.remove("open");
    }
    function setAuthMode(mode) {
      authMode = mode;
      const isUp = mode === "signup";
      document.getElementById("authTabSignIn").classList.toggle("active", !isUp);
      document.getElementById("authTabSignUp").classList.toggle("active", isUp);
      document.getElementById("signupTipBox").style.display = isUp ? "block" : "none";
      document.getElementById("authConfirmWrap").style.display = isUp ? "flex" : "none";
      document.getElementById("authPasswordConfirm").required = isUp;
      document.getElementById("authSubmitBtn").textContent = isUp ? "Create Free Account & Send Verify Email" : "Sign In";
      document.getElementById("authErrorMsg").style.display = "none";
      document.getElementById("authInfoMsg").style.display = "none";
    }

    async function submitAuthForm(e) {
      e.preventDefault();
      if (!sb) return toast("Cloud service unavailable offline.");
      const email = document.getElementById("authEmail").value.trim();
      const password = document.getElementById("authPassword").value;
      const passwordConfirm = document.getElementById("authPasswordConfirm").value;
      const errBox = document.getElementById("authErrorMsg");
      const infoBox = document.getElementById("authInfoMsg");
      const btn = document.getElementById("authSubmitBtn");
      errBox.style.display = "none";
      infoBox.style.display = "none";
      if (authMode === "signup" && password !== passwordConfirm) {
        errBox.textContent = "Passwords do not match. Please re-enter them.";
        errBox.style.display = "block";
        return;
      }
      btn.disabled = true;
      btn.textContent = authMode === "signin" ? "Signing in..." : "Creating account...";
      try {
        if (authMode === "signup") {
          const { data, error } = await sb.auth.signUp({
            email,
            password,
            options: {
              emailRedirectTo: "https://empireofdirtstudio.github.io/Certlab-public/validation/",
            },
          });
          if (error) throw error;
          if (!data.session) {
            document.getElementById("authPassword").value = "";
            document.getElementById("authPasswordConfirm").value = "";
            setAuthMode("signin");
            infoBox.textContent = "Verification email sent! Click the link in your inbox (check Spam/Promotions too), then sign in below.";
            infoBox.style.display = "block";
            return;
          } else {
            toast("Account created & synced!");
            closeAuthModal();
          }
        } else {
          const { error } = await sb.auth.signInWithPassword({ email, password });
          if (error) throw error;
          const { data: aal } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
          if (aal && aal.nextLevel === "aal2" && aal.currentLevel !== "aal2") {
            const { data: factors } = await sb.auth.mfa.listFactors();
            const totp = (factors?.totp || []).find(f => f.status === "verified");
            if (totp) {
              challengeFactorId = totp.id;
              document.getElementById("authSignedOutView").style.display = "none";
              document.getElementById("authSignedInView").style.display = "none";
              document.getElementById("authMfaChallengeView").style.display = "block";
              document.getElementById("mfaChallengeCode").value = "";
              document.getElementById("mfaChallengeErr").style.display = "none";
              return;
            }
          }
          toast("Signed in — syncing your list!");
          closeAuthModal();
        }
      } catch (err) {
        errBox.textContent = err?.message || "Could not sign in. Please check your details.";
        errBox.style.display = "block";
      } finally {
        btn.disabled = false;
        btn.textContent = authMode === "signin" ? "Sign In" : "Create Free Account & Send Verify Email";
      }
    }

    async function signOutSupabase() {
      if (!sb) return;
      if (teamRealtimeChannel) {
        sb.removeChannel(teamRealtimeChannel).catch(() => {});
        teamRealtimeChannel = null;
      }
      await sb.auth.signOut();
      currentUser = null;
      updateAuthUI();
      closeAuthModal();
      toast("Signed out (local copy kept in this browser)");
    }

    async function pullCloudState() {
      if (!sb || !currentUser) return;
      try {
        const { data, error } = await sb
          .from("validation_profiles")
          .select("*")
          .eq("user_id", currentUser.id)
          .maybeSingle();
        if (error) throw error;
        if (!data) {
          // First login for this user — upload whatever local leads they already started with
          await pushCloudState(false);
          return;
        }
        const cloudLeads = Array.isArray(data.leads) ? data.leads : [];
        if (cloudLeads.length === 0 && leads.length > 0) {
          await pushCloudState(false);
        } else {
          leads = cloudLeads;
          localStorage.setItem(LEADS_KEY, JSON.stringify(leads));
        }
        if (Array.isArray(data.ui_done)) {
          localStorage.setItem(UI_TUT_KEY, JSON.stringify(data.ui_done));
        }
        if (data.profile && typeof data.profile === "object" && Object.keys(data.profile).length > 0) {
          profileData = data.profile;
          localStorage.setItem(PROFILE_KEY, JSON.stringify(profileData));
          renderProfileForm();
        }
        if (data.selected_state) {
          selectedStateAbbr = data.selected_state;
          quizStateAbbr = data.selected_state;
          localStorage.setItem(STATE_KEY, data.selected_state);
          const s1 = document.getElementById("stateSelect");
          const s2 = document.getElementById("quizStateSelect");
          if (s1) s1.value = data.selected_state;
          if (s2) s2.value = data.selected_state;
          renderStateGuide();
        }
        renderTracker();
        renderUITutorial();
        const syncEl = document.getElementById("authLastSync");
        if (syncEl && data.updated_at) {
          syncEl.textContent = "Last synced: " + new Date(data.updated_at).toLocaleString();
        }
      } catch (err) {
        console.warn("Cloud pull error:", err);
      }
    }

    function scheduleCloudSync() {
      if (!sb || !currentUser) return;
      clearTimeout(syncTimer);
      syncTimer = setTimeout(() => pushCloudState(false), 600);
    }

    async function pushCloudState(showToast) {
      if (!sb || !currentUser) return;
      try {
        const nowIso = new Date().toISOString();
        const payload = {
          user_id: currentUser.id,
          leads,
          ui_done: getUIDone(),
          profile: profileData,
          selected_state: localStorage.getItem(STATE_KEY) || "OH",
          updated_at: nowIso,
        };
        let { error } = await sb.from("validation_profiles").upsert(payload, { onConflict: "user_id" });
        if (error && String(error.message || "").includes("profile")) {
          // Graceful fallback if SQL column hasn't been added yet
          delete payload.profile;
          const retry = await sb.from("validation_profiles").upsert(payload, { onConflict: "user_id" });
          error = retry.error;
        }
        if (error) throw error;
        const syncEl = document.getElementById("authLastSync");
        if (syncEl) syncEl.textContent = "Last synced: " + new Date(nowIso).toLocaleTimeString();
        if (showToast) toast("Synced to cloud!");
      } catch (err) {
        console.warn("Cloud push error:", err);
        if (showToast) toast("Sync error: " + (err?.message || "check connection"));
      }
    }

