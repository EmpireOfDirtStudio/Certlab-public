    function esc(str) {
      return String(str ?? "").replace(/[&<>"']/g, m => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[m]));
    }
    function toast(msg) {
      const el = document.getElementById("toast");
      el.textContent = msg;
      el.classList.add("show");
      setTimeout(() => el.classList.remove("show"), 2000);
    }


    function copyText(txt, label) {
      navigator.clipboard.writeText(txt).then(() => toast(label || "Copied!")).catch(() => toast("Select text and press Ctrl+C"));
    }

