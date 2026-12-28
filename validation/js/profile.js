    // Profile Setup & Contact Info (persists locally + syncs to Supabase)
    const PROFILE_KEY = "certguard_profile_v1";
    let profileData = (() => {
      try { return JSON.parse(localStorage.getItem(PROFILE_KEY) || "{}"); } catch { return {}; }
    })();

    function getProfileInitials(name) {
      const p = String(name || "").trim().split(/\s+/).filter(Boolean);
      if (!p.length) return "?";
      return p.length === 1 ? p[0].slice(0, 2).toUpperCase() : (p[0][0] + p[p.length - 1][0]).toUpperCase();
    }

    function renderProfileForm() {
      const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v || ""; };
      setVal("prof_name", profileData.name);
      setVal("prof_role", profileData.role);
      setVal("prof_contactEmail", profileData.contactEmail);
      setVal("prof_bizPhone", profileData.bizPhone);
      setVal("prof_bio", profileData.bio);
      const av = document.getElementById("profileAvatarPreview");
      if (av) {
        if (profileData.photo) {
          av.innerHTML = `<img src="${profileData.photo}" alt="Profile photo" style="width:100%;height:100%;object-fit:cover;display:block;" />`;
        } else {
          av.textContent = getProfileInitials(profileData.name || (currentUser?.email || ""));
        }
      }
      const note = document.getElementById("profileSavedNote");
      if (note && profileData.updatedAt) {
        note.textContent = "Saved " + new Date(profileData.updatedAt).toLocaleString();
      }
    }

    function handleProfilePhotoUpload(ev) {
      const file = ev.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const size = 200;
          const canvas = document.createElement("canvas");
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext("2d");
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
          profileData.photo = canvas.toDataURL("image/jpeg", 0.82);
          profileData.updatedAt = new Date().toISOString();
          localStorage.setItem(PROFILE_KEY, JSON.stringify(profileData));
          renderProfileForm();
          scheduleCloudSync();
          toast("Profile photo updated!");
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
      ev.target.value = "";
    }

    function removeProfilePhoto() {
      delete profileData.photo;
      profileData.updatedAt = new Date().toISOString();
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profileData));
      renderProfileForm();
      scheduleCloudSync();
      toast("Photo removed");
    }

    function saveProfileForm(e) {
      e.preventDefault();
      profileData = {
        ...profileData,
        name: document.getElementById("prof_name").value.trim(),
        role: document.getElementById("prof_role").value.trim(),
        contactEmail: document.getElementById("prof_contactEmail").value.trim(),
        bizPhone: document.getElementById("prof_bizPhone").value.trim(),
        bio: document.getElementById("prof_bio").value.trim(),
        updatedAt: new Date().toISOString(),
      };
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profileData));
      renderProfileForm();
      scheduleCloudSync();
      toast(currentUser ? "Profile saved & synced!" : "Profile saved locally!");
    }

