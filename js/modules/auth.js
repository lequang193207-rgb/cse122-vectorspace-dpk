(function () {
  const SESSION_KEY = "vectorspace_public_demo_session_v1";

  function getCurrentUser() {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    try {
      const userId = JSON.parse(raw);
      if (window.LinearAPI) {
        const fresh = window.LinearAPI.getUsers().find(function (u) { return u.id === userId; });
        if (fresh && (!fresh.status || fresh.status === "active")) return fresh;
        logout();
        return null;
      }
      return null;
    } catch (err) {
      return null;
    }
  }

  function setCurrentUser(user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user.id));
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
  }

  function getSafePrefix() {
    if (window.LinearUI && typeof window.LinearUI.getPrefix === "function") {
      return window.LinearUI.getPrefix();
    }
    const path = window.location.pathname.replace(/\\/g, "/");
    return path.includes("/pages/") ? "../" : "";
  }

  function getRoleHome(role) {
    const prefix = getSafePrefix();
    if (role === "teacher") return prefix + "pages/teacher-dashboard.html";
    if (role === "admin") return prefix + "pages/admin-dashboard.html";
    return prefix + "pages/student-dashboard.html";
  }

  function loginAsDemoRole(role) {
    const users = window.LinearAPI.getUsers();
    const found = users.find(function (u) { return u.role === role && (!u.status || u.status === "active"); });
    if (!found) {
      return { ok: false, error: "Không tìm thấy hồ sơ mẫu cho vai trò này." };
    }
    setCurrentUser(found);
    window.location.href = getRoleHome(found.role);
    return { ok: true, user: found };
  }

  function impersonateUser(userId) {
    const user = window.LinearAPI.getUsers().find(function (u) { return u.id === userId; });
    if (!user || (user.status && user.status !== "active")) return false;
    setCurrentUser(user);
    window.location.href = getRoleHome(user.role);
    return true;
  }

  function requireRole(allowedRoles) {
    const user = getCurrentUser();
    const prefix = getSafePrefix();
    if (!user) {
      window.location.href = prefix + "pages/login.html";
      return null;
    }
    if (allowedRoles && allowedRoles.length && allowedRoles.indexOf(user.role) === -1) {
      window.location.href = getRoleHome(user.role);
      return null;
    }
    return user;
  }

  function initLoginPage() {
    document.querySelectorAll("[data-demo-role]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const result = loginAsDemoRole(btn.getAttribute("data-demo-role"));
        if (!result.ok) window.LinearUI.toast(result.error + " Hãy đặt lại dữ liệu mẫu trong Cài đặt.");
      });
    });
  }

  function initRegisterPage() {
    const form = document.getElementById("register-form");
    if (!form) return;
    const errBox = document.getElementById("register-error");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const name = document.getElementById("reg-name").value.trim();
      const grade = document.getElementById("reg-grade").value.trim();
      if (!name) {
        errBox.textContent = "Vui lòng nhập tên hiển thị.";
        return;
      }
      const parts = name.split(/\s+/);
      const avatar = ((parts[0] ? parts[0][0] : "H") + (parts[parts.length - 1] ? parts[parts.length - 1][0] : "V")).toUpperCase();
      const newUser = {
        id: "demo-" + Date.now(),
        name: name,
        role: "student",
        status: "pending",
        grade: grade || "Lớp K20-CNTT1",
        avatar: avatar,
        bio: "Hồ sơ trải nghiệm cục bộ trên phòng lab Đại số tuyến tính VectorSpace.",
        joinedAt: new Date().toISOString().slice(0, 10)
      };
      window.LinearAPI.saveUser(newUser);
      form.reset();
      errBox.setAttribute("role", "status");
      errBox.textContent = "Đã gửi yêu cầu. Hồ sơ đang chờ Quản trị viên duyệt.";
    });
  }

  function initProfilePage() {
    const form = document.getElementById("profile-form");
    if (!form) return;
    const user = requireRole(["student", "teacher", "admin"]);
    if (!user) return;
    document.getElementById("profile-avatar").textContent = user.avatar || "VS";
    document.getElementById("profile-role-badge").textContent =
      user.role === "admin" ? "Quản trị viên" : user.role === "teacher" ? "Giảng viên" : "Sinh viên";
    const nameInput = document.getElementById("profile-name");
    nameInput.value = user.name || "";
    nameInput.readOnly = /^SV\d+$/.test(user.name) && ["demo-student", "demo-teacher", "demo-admin", "demo-student-2", "demo-student-3"].includes(user.id);
    document.getElementById("profile-email").value = (user.id || "").replace(/^demo-/, "");
    document.getElementById("profile-grade").value = user.grade || "";
    document.getElementById("profile-bio").value = user.bio || "";

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const updated = Object.assign({}, user, {
        name: document.getElementById("profile-name").value.trim() || user.name,
        grade: document.getElementById("profile-grade").value.trim() || user.grade,
        bio: document.getElementById("profile-bio").value.trim(),
        role: user.role
      });
      window.LinearAPI.saveUser(updated);
      setCurrentUser(updated);
      window.LinearUI.toast("Đã lưu thông tin hồ sơ cá nhân");
    });
  }

  function initSettingsPage() {
    const seasonBox = document.getElementById("settings-season-controls");
    if (seasonBox && window.LinearUI) {
      window.LinearUI.renderSeasonControls(seasonBox);
    }
    const exportBtn = document.getElementById("export-db-btn");
    if (exportBtn) {
      exportBtn.addEventListener("click", function () {
        window.LinearAPI.exportJson();
        window.LinearUI.toast("Đã xuất tệp db.json mới nhất");
      });
    }
    const importInput = document.getElementById("import-db-input");
    if (importInput) {
      importInput.addEventListener("change", function () {
        const file = importInput.files && importInput.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function () {
          const res = window.LinearAPI.importJsonText(String(reader.result || ""));
          if (!res.ok) {
            window.LinearUI.toast(res.error);
            return;
          }
          window.LinearUI.toast("Đã khôi phục dữ liệu thành công từ tệp JSON!");
          setTimeout(function () { window.location.reload(); }, 600);
        };
        reader.readAsText(file, "utf-8");
      });
    }
    const resetBtn = document.getElementById("reset-db-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", async function () {
        await window.LinearAPI.resetToSeed();
        window.LinearUI.toast("Đã đồng bộ lại dữ liệu chuẩn từ db.json");
        setTimeout(function () { window.location.reload(); }, 600);
      });
    }
  }

  function initNotificationsPage() {
    const listEl = document.getElementById("notifications-list");
    if (!listEl) return;
    const user = getCurrentUser();
    const role = user ? user.role : "all";
    function render() {
      const items = window.LinearAPI.getNotifications(role);
      if (!items.length) {
        listEl.innerHTML = "<div class=\"card\"><p class=\"text-soft\">Chưa có thông báo mới nào.</p></div>";
        return;
      }
      const esc = window.LinearUI && window.LinearUI.escapeHtml
        ? window.LinearUI.escapeHtml
        : function (v) { return String(v == null ? "" : v); };
      listEl.innerHTML = items.map(function (n) {
        return "<div class=\"card mb-16\" style=\"border-color:" + (n.read ? "var(--border-subtle)" : "rgba(52,211,153,0.45)") + ";\">" +
          "<div class=\"flex-between mb-12\">" +
            "<h3>" + esc(n.title) + "</h3>" +
            "<span class=\"badge " + (n.read ? "" : "badge-success") + "\">" + (n.read ? "Đã đọc" : "Mới") + " • " + esc(n.date) + "</span>" +
          "</div>" +
          "<p class=\"text-muted\">" + esc(n.message) + "</p>" +
          (!n.read ? "<div class=\"mt-12\"><button type=\"button\" class=\"btn btn-glass btn-sm\" data-mark-read=\"" + esc(n.id) + "\">Đánh dấu đã đọc</button></div>" : "") +
        "</div>";
      }).join("");

      listEl.querySelectorAll("[data-mark-read]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          window.LinearAPI.markNotificationRead(btn.getAttribute("data-mark-read"));
          render();
        });
      });
    }
    render();
    initForumSection(user);
  }

  function initForumSection(user) {
    const listEl = document.getElementById("forum-posts-list");
    const formEl = document.getElementById("forum-post-form");
    const topicSel = document.getElementById("forum-topic-select");
    const filterSel = document.getElementById("forum-filter-topic");
    const searchEl = document.getElementById("forum-search-input");
    if (!listEl || !formEl || !topicSel || !filterSel) return;

    const topics = window.LinearAPI.getTopics();
    topicSel.innerHTML = topics.map(function (t) {
      return "<option value=\"" + t.id + "\">" + t.name + "</option>";
    }).join("");
    filterSel.innerHTML = "<option value=\"all\">Tất cả chuyên đề</option>" +
      topics.map(function (t) { return "<option value=\"" + t.id + "\">" + t.name + "</option>"; }).join("");

    let editPostId = null;

    if (!user) {
      formEl.innerHTML = "<p class=\"text-soft\">Vui lòng <a href=\"login.html\" style=\"color:#34d399;font-weight:600;\">đăng nhập</a> để đặt câu hỏi hoặc trả lời trên diễn đàn.</p>";
    }

    function renderPosts() {
      const q = String(searchEl ? searchEl.value : "").trim().toLowerCase();
      const topicFilter = filterSel.value;
      const posts = window.LinearAPI.getForumPosts().filter(function (p) {
        const matchTopic = topicFilter === "all" || p.topicId === topicFilter;
        const matchQ = !q || (p.title + " " + p.body).toLowerCase().indexOf(q) !== -1;
        return matchTopic && matchQ;
      });

      if (!posts.length) {
        listEl.innerHTML = "<div class=\"card\"><p class=\"text-soft\">Chưa có chủ đề thảo luận nào khớp bộ lọc.</p></div>";
        return;
      }

      listEl.innerHTML = posts.map(function (p) {
        const topic = window.LinearAPI.getTopicById(p.topicId);
        const isAuthor = user && user.id === p.authorId;
        const isMod = user && (user.role === "teacher" || user.role === "admin");
        const esc = window.LinearUI && window.LinearUI.escapeHtml ? window.LinearUI.escapeHtml : function (v) { return String(v || ""); };
        const repliesHtml = (p.replies || []).map(function (r) {
          return "<div class=\"hint-step-item\" style=\"margin-top:8px;\"><strong>" + esc(r.authorName) + "</strong> <span class=\"text-soft\" style=\"font-size:0.76rem;\">(" + esc(r.createdAt) + ")</span><div style=\"margin-top:4px;\">" + esc(r.body) + "</div></div>";
        }).join("");

        return "<article class=\"card mb-16\">" +
          "<div class=\"flex-between mb-12\">" +
            "<div class=\"flex-row\">" +
              "<span class=\"badge\">" + esc(topic ? topic.shortName : p.topicId) + "</span>" +
              "<span class=\"text-soft\" style=\"font-size:0.8rem;\">" + esc(p.authorName) + " • " + esc(p.createdAt) + "</span>" +
              (p.reported ? "<span class=\"badge badge-warn\">Đã báo cáo kiểm duyệt</span>" : "") +
            "</div>" +
            "<div class=\"flex-row\">" +
              (isAuthor ? "<button type=\"button\" class=\"btn btn-glass btn-sm\" data-edit-post=\"" + p.id + "\">Sửa</button>" : "") +
              ((isAuthor || isMod) ? "<button type=\"button\" class=\"btn btn-danger btn-sm\" data-del-post=\"" + p.id + "\">Xóa</button>" : "") +
              (user && !isAuthor && !p.reported ? "<button type=\"button\" class=\"btn btn-outline btn-sm\" data-report-post=\"" + p.id + "\">Báo cáo</button>" : "") +
            "</div>" +
          "</div>" +
          "<h4 class=\"mb-12\">" + esc(p.title) + "</h4>" +
          "<p class=\"text-muted\" style=\"font-size:0.9rem;\">" + esc(p.body) + "</p>" +
          "<div class=\"mt-12\">" + repliesHtml + "</div>" +
          (user ? "<form class=\"flex-row mt-12\" data-reply-form=\"" + p.id + "\"><input type=\"text\" class=\"form-input\" style=\"flex:1;padding:8px 12px;\" placeholder=\"Viết câu trả lời hoặc gợi ý giải...\" required><button type=\"submit\" class=\"btn btn-primary btn-sm\">Trả lời</button></form>" : "") +
        "</article>";
      }).join("");

      listEl.querySelectorAll("[data-edit-post]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const post = window.LinearAPI.getForumPosts().find(function (x) { return x.id === btn.getAttribute("data-edit-post"); });
          if (!post) return;
          editPostId = post.id;
          document.getElementById("forum-title-input").value = post.title;
          document.getElementById("forum-body-input").value = post.body;
          topicSel.value = post.topicId;
          formEl.scrollIntoView({ behavior: "smooth" });
        });
      });

      listEl.querySelectorAll("[data-del-post]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          window.LinearAPI.deleteForumPost(btn.getAttribute("data-del-post"));
          window.LinearUI.toast("Đã xóa bài viết diễn đàn");
          renderPosts();
        });
      });

      listEl.querySelectorAll("[data-report-post]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          window.LinearAPI.reportForumPost(btn.getAttribute("data-report-post"));
          window.LinearUI.toast("Đã gửi báo cáo kiểm duyệt tới Giảng viên / Quản trị viên");
          renderPosts();
        });
      });

      listEl.querySelectorAll("[data-reply-form]").forEach(function (rForm) {
        rForm.addEventListener("submit", function (e) {
          e.preventDefault();
          const input = rForm.querySelector("input");
          const text = input.value.trim();
          if (!text || !user) return;
          window.LinearAPI.addForumReply(rForm.getAttribute("data-reply-form"), {
            id: "fr-" + Date.now(),
            authorId: user.id,
            authorName: user.name,
            authorRole: user.role,
            body: text,
            createdAt: new Date().toISOString().slice(0, 10)
          });
          window.LinearUI.toast("Đã gửi câu trả lời");
          renderPosts();
        });
      });
    }

    if (user) {
      formEl.addEventListener("submit", function (e) {
        e.preventDefault();
        const title = document.getElementById("forum-title-input").value.trim();
        const body = document.getElementById("forum-body-input").value.trim();
        if (!title || !body) return;
        const existing = editPostId ? window.LinearAPI.getForumPosts().find(function (x) { return x.id === editPostId; }) : null;
        window.LinearAPI.saveForumPost({
          id: editPostId || "fp-" + Date.now(),
          topicId: topicSel.value,
          title: title,
          body: body,
          authorId: existing ? existing.authorId : user.id,
          authorName: existing ? existing.authorName : user.name,
          authorRole: existing ? existing.authorRole : user.role,
          createdAt: existing ? existing.createdAt : new Date().toISOString().slice(0, 10),
          reported: existing ? existing.reported : false,
          replies: existing ? existing.replies : []
        });
        editPostId = null;
        formEl.reset();
        window.LinearUI.toast("Đã đăng bài lên Diễn đàn Hỏi đáp");
        renderPosts();
      });
    }

    filterSel.addEventListener("change", renderPosts);
    if (searchEl) searchEl.addEventListener("input", renderPosts);
    renderPosts();
  }

  window.LinearAuth = {
    getCurrentUser: getCurrentUser,
    setCurrentUser: setCurrentUser,
    logout: logout,
    loginAsDemoRole: loginAsDemoRole,
    impersonateUser: impersonateUser,
    requireRole: requireRole,
    getRoleHome: getRoleHome
  };

  document.addEventListener("DOMContentLoaded", async function () {
    if (window.LinearAPI) {
      await window.LinearAPI.init();
    }
    initLoginPage();
    initRegisterPage();
    initProfilePage();
    initSettingsPage();
    initNotificationsPage();
  });
})();
