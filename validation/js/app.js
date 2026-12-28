    // Tabs
    function switchTab(tab) {
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
      document.querySelectorAll(".view").forEach(v => v.classList.toggle("active", v.id === "view-" + tab));
      localStorage.setItem(TAB_KEY, tab);
      if (tab === "tracker") renderTracker();
      if (tab === "scripts") renderScriptsIndex();
      if (tab === "guide") renderStateGuide();
      if (tab === "ui") renderUITutorial();
      if (tab === "team") {
        clearTeamUnread();
        loadTeamFeed(false);
      }
      if (tab === "profile") renderProfileForm();
    }

    let teamUnreadCount = 0;

    // Corporate Theme & Color-Blind Modes (matches main CertGuard app)
    const LAB_THEME_KEY = "certguard_theme";
    const LAB_CB_KEY = "certguard_colorblind";
    function applyLabAppearance() {
      const theme = localStorage.getItem(LAB_THEME_KEY) === "dark" ? "dark" : "light";
      const cb = localStorage.getItem(LAB_CB_KEY) || "none";
      document.documentElement.setAttribute("data-theme", theme);
      document.documentElement.setAttribute("data-colorblind", cb);
      const tBtn = document.getElementById("labThemeBtn");
      if (tBtn) tBtn.textContent = theme === "dark" ? "Light" : "Dark";
      const cbSel = document.getElementById("labCbSelect");
      if (cbSel) cbSel.value = cb;
    }
    function toggleLabTheme() {
      const cur = localStorage.getItem(LAB_THEME_KEY) === "dark" ? "dark" : "light";
      localStorage.setItem(LAB_THEME_KEY, cur === "dark" ? "light" : "dark");
      applyLabAppearance();
    }
    function setLabColorBlind(val) {
      localStorage.setItem(LAB_CB_KEY, val);
      applyLabAppearance();
    }

    // Boot
    applyLabAppearance();
    initStateSelector();
    renderStateGuide();
    renderScriptsIndex();
    renderUITutorial();
    renderProfileForm();
    initQuizSelector();
    renderQuiz();
    initSupabase();
    const savedTab = localStorage.getItem(TAB_KEY);
    switchTab(["scripts","guide","ui","quiz","tracker","team","profile"].includes(savedTab) ? savedTab : "scripts");
