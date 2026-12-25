(function () {
  function initAdminDashboard() {
    const statsEl = document.getElementById("admin-stats-strip");
    if (!statsEl) return;
    const user = window.LinearAuth.requireRole(["admin"]);
    if (!user) return;

    const users = window.LinearAPI.getUsers();
    const topics = window.LinearAPI.getTopics();
    const sims = window.LinearAPI.getSimulations();
    const subs = window.LinearAPI.getSubmissions();

    const pendingCount = users.filter(function (u) { return accountStatus(u) === "pending"; }).length;
    const disabledCount = users.filter(function (u) { return accountStatus(u) === "disabled"; }).length;
    statsEl.innerHTML =
      "<div class=\"stat-box\"><div class=\"stat-value\">" + users.length + "</div><div class=\"stat-label\">Tài khoản • " + pendingCount + " chờ duyệt • " + disabledCount + " vô hiệu hóa</div></div>" +
      "<div class=\"stat-box\"><div class=\"stat-value\">" + topics.length + "</div><div class=\"stat-label\">Chuyên đề (2 tiết/tuần)</div></div>" +
      "<div class=\"stat-box\"><div class=\"stat-value\">" + sims.length + "</div><div class=\"stat-label\">Mô phỏng 3D hoạt động</div></div>" +
      "<div class=\"stat-box\"><div class=\"stat-value\">" + subs.length + "</div><div class=\"stat-label\">Lượt thực hành chấm điểm</div></div>";

    const seasonBox = document.getElementById("admin-season-controls");
    if (seasonBox) {
      window.LinearUI.renderSeasonControls(seasonBox);
    }

    const exportBtn = document.getElementById("admin-export-db");
    if (exportBtn) {
      exportBtn.addEventListener("click", function () {
        window.LinearAPI.exportJson();
        window.LinearUI.toast("Đã tải xuống bản sao lưu db.json");
      });
    }

    const dataStatus = document.getElementById("admin-data-status");
    function setDataStatus(text) {
      if (dataStatus) dataStatus.textContent = text;
    }

    const csvBtn = document.getElementById("admin-export-csv");
    if (csvBtn) {
      csvBtn.addEventListener("click", function () {
        window.LinearAPI.exportSubmissionsCsv(window.LinearAPI.getSubmissions(), "bang-diem-vectorspace.csv");
        setDataStatus("Đã xuất bảng điểm CSV.");
        window.LinearUI.toast("Đã tải xuống bảng điểm CSV");
      });
    }

    const importInput = document.getElementById("admin-import-db");
    if (importInput) {
      importInput.addEventListener("change", function () {
        const file = importInput.files && importInput.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function () {
          const res = window.LinearAPI.importJsonText(String(reader.result || ""));
          importInput.value = "";
          if (!res.ok) {
            setDataStatus(res.error);
            window.LinearUI.toast(res.error);
            return;
          }
          setDataStatus("Đã khôi phục dữ liệu từ tệp JSON. Đang tải lại trang...");
          window.LinearUI.toast("Đã khôi phục dữ liệu từ tệp JSON");
          setTimeout(function () { window.location.reload(); }, 600);
        };
        reader.readAsText(file, "utf-8");
      });
    }

    const resetBtn = document.getElementById("admin-reset-db");
    if (resetBtn) {
      resetBtn.addEventListener("click", async function () {
        if (!window.confirm("Đặt lại toàn bộ dữ liệu trình duyệt về bản gốc? Thao tác này sẽ xóa các thay đổi tài khoản, khóa học, bài giảng và bài nộp đang lưu trên trình duyệt này.")) return;
        await window.LinearAPI.resetToSeed();
        localStorage.removeItem("vectorspace_public_demo_workflows_v1");
        localStorage.removeItem("vectorspace_public_demo_catalog_v1");
        window.location.reload();
      });
    }

    const noticeForm = document.getElementById("admin-notice-form");
    if (noticeForm) {
      noticeForm.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!window.LinearAuth.requireRole(["admin"])) return;
        const title = document.getElementById("an-title").value.trim();
        const message = document.getElementById("an-message").value.trim();
        if (!title || !message) {
          window.LinearUI.toast("Vui lòng nhập tiêu đề và nội dung thông báo.");
          return;
        }
        window.LinearAPI.addNotification({
          id: "noti-" + Date.now(),
          title: title,
          message: message,
          targetRole: document.getElementById("an-target").value,
          date: new Date().toISOString().slice(0, 10),
          read: false
        });
        noticeForm.reset();
        window.LinearUI.toast("Đã gửi thông báo");
      });
    }

    const togglesHost = document.getElementById("admin-feature-toggles");
    if (togglesHost) {
      const flags = window.LinearAPI.getSystemFlags();
      togglesHost.innerHTML =
        "<label class=\"toggle-switch\" style=\"font-size:0.84rem;\"><input type=\"checkbox\" id=\"flag-exams-toggle\" " + (flags.examsEnabled ? "checked" : "") + "><span>Kiểm tra kiến thức</span></label>";

      togglesHost.querySelector("#flag-exams-toggle").addEventListener("change", function (e) {
        window.LinearAPI.saveSystemFlags({ examsEnabled: e.target.checked });
        window.LinearUI.toast(e.target.checked ? "Đã mở cổng Kiểm tra kiến thức cho Sinh viên" : "Đã tạm đóng cổng Kiểm tra kiến thức");
      });
    }

    const reportHost = document.getElementById("admin-system-report");
    if (reportHost) {
      const studentCount = users.filter(function (u) { return u.role === "student"; }).length;
      const teacherCount = users.filter(function (u) { return u.role === "teacher"; }).length;
      const customExamsCount = window.LinearAPI.getExams().length;
      const avgAll = subs.length
        ? (subs.reduce(function (a, s) { return a + Number(s.teacherScore !== null ? s.teacherScore : s.score); }, 0) / subs.length).toFixed(1)
        : "0.0";
      const gradedCount = subs.filter(function (s) { return s.teacherScore !== null; }).length;
      reportHost.innerHTML =
        "<div class=\"glass-card\"><span class=\"badge mb-12\">Cơ cấu người dùng</span><h4>" + studentCount + " Sinh viên • " + teacherCount + " Giảng viên</h4><p class=\"text-soft mt-12\" style=\"font-size:0.82rem;\">Đồng bộ phân quyền 3 vai trò & chế độ Khách.</p></div>" +
        "<div class=\"glass-card\"><span class=\"badge badge-warn mb-12\">Ngân hàng Kiểm tra</span><h4>" + (6 + customExamsCount) + " đề kiểm tra đang mở</h4><p class=\"text-soft mt-12\" style=\"font-size:0.82rem;\">Gồm 6 đề chuẩn toàn khóa và " + customExamsCount + " đề do Giảng viên tạo thêm.</p></div>" +
        "<div class=\"glass-card\"><span class=\"badge badge-success mb-12\">Chất lượng học tập</span><h4>Điểm TB: " + avgAll + " / 10</h4><p class=\"text-soft mt-12\" style=\"font-size:0.82rem;\">" + gradedCount + "/" + subs.length + " bài thực hành đã có điểm chấm Giảng viên.</p></div>";
    }
  }

  const demoLabels = new Map([
    ["demo-student", "SV1"], ["demo-teacher", "SV2"], ["demo-admin", "SV3"],
    ["demo-student-2", "SV4"], ["demo-student-3", "SV5"]
  ]);

  function accountStatus(user) {
    return user.status === undefined ? "active" : user.status;
  }

  function newId(prefix) {
    return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
  }

  function initUserManagement() {
    const tbody = document.getElementById("admin-users-tbody");
    const form = document.getElementById("admin-user-form");
    if (!tbody || !form) return;
    const api = window.LinearAPI;
    const ui = window.LinearUI;
    const admin = window.LinearAuth.requireRole(["admin"]);
    if (!admin) return;

    const nameInput = document.getElementById("au-name");
    const roleInput = document.getElementById("au-role");
    const gradeInput = document.getElementById("au-grade");
    const cancel = document.getElementById("au-cancel");
    const submit = form.querySelector('[type="submit"]');
    const filter = document.getElementById("au-status-filter");
    const search = document.getElementById("au-search");
    const approveAll = document.getElementById("au-approve-all");
    const statuses = {
      pending: ["Chờ duyệt", "badge-warn"],
      active: ["Đang hoạt động", "badge-success"],
      disabled: ["Vô hiệu hóa", ""]
    };
    let editId = null;

    function getUser(id) {
      return api.getUsers().find(function (user) { return user.id === id; });
    }

    function resetForm() {
      form.reset();
      editId = null;
      nameInput.readOnly = false;
      roleInput.disabled = false;
      cancel.hidden = true;
      submit.textContent = "Thêm hồ sơ chờ duyệt";
    }

    function actions(user) {
      const status = accountStatus(user);
      const protectedAdmin = user.id === admin.id || user.id === "demo-admin";
      const buttons = [];
      if (status === "active") buttons.push(["open", "Truy cập tài khoản", "primary"]);
      buttons.push(["edit", "Sửa", "glass"]);
      if (!protectedAdmin) {
        if (status === "pending") buttons.push(["approve", "Duyệt", "primary"]);
        if (status === "disabled") buttons.push(["approve", "Kích hoạt lại", "primary"]);
        if (status === "active" || status === "pending") buttons.push(["disable", "Vô hiệu hóa", "outline"]);
        if (!demoLabels.has(user.id)) buttons.push(["delete", "Xóa", "danger"]);
      }
      return buttons.map(function ([action, label, style]) {
        return `<button type="button" class="btn btn-${style} btn-sm" data-action="${action}" data-user="${ui.escapeHtml(user.id)}">${label}</button>`;
      }).join("");
    }

    function render() {
      const term = search ? search.value.trim().toLowerCase() : "";
      const users = api.getUsers().filter(function (user) {
        if (filter.value && accountStatus(user) !== filter.value) return false;
        if (!term) return true;
        const haystack = [demoLabels.get(user.id) || user.name, user.name, user.grade || "", user.role].join(" ").toLowerCase();
        return haystack.includes(term);
      });
      tbody.innerHTML = users.map(function (user) {
        const state = accountStatus(user);
        const [label, style] = Object.hasOwn(statuses, state) ? statuses[state] : ["Không hợp lệ", "badge-warn"];
        const role = user.role === "admin" ? "Quản trị viên" : user.role === "teacher" ? "Giảng viên" : "Sinh viên";
        return `<tr><td><strong>${ui.escapeHtml(demoLabels.get(user.id) || user.name)}</strong></td>` +
          `<td>${role}</td><td>${ui.escapeHtml(user.grade || "—")}</td><td><span class="badge ${style}">${label}</span></td>` +
          `<td><div class="flex-row">${actions(user)}</div></td></tr>`;
      }).join("") || '<tr><td colspan="5">Không có tài khoản phù hợp.</td></tr>';
    }

    tbody.addEventListener("click", function (event) {
      const button = event.target.closest("button[data-action]");
      if (!button || !window.LinearAuth.requireRole(["admin"])) return;
      const user = getUser(button.dataset.user);
      if (!user) return;
      const status = accountStatus(user);
      const action = button.dataset.action;
      if (action === "open") {
        if (status === "active") window.LinearAuth.impersonateUser(user.id);
        return;
      }
      if (action === "edit") {
        editId = user.id;
        nameInput.value = demoLabels.get(editId) || user.name;
        nameInput.readOnly = demoLabels.has(editId);
        roleInput.disabled = demoLabels.has(editId) || editId === admin.id || user.role === "admin";
        roleInput.value = user.role;
        gradeInput.value = user.grade || "";
        cancel.hidden = false;
        submit.textContent = "Lưu thay đổi";
        nameInput.focus();
        return;
      }
      if (user.id === admin.id || user.id === "demo-admin") return;
      try {
        if (action === "approve" && (status === "pending" || status === "disabled")) {
          api.saveUser(Object.assign({}, user, { status: "active" }));
          ui.toast("Tài khoản đã được kích hoạt");
        } else if (action === "disable" && (status === "active" || status === "pending")) {
          api.saveUser(Object.assign({}, user, { status: "disabled" }));
          ui.toast("Tài khoản đã bị vô hiệu hóa");
        } else if (action === "delete" && !demoLabels.has(user.id) && window.confirm("Xóa hồ sơ mẫu này?")) {
          api.deleteUser(user.id);
          if (editId === user.id) resetForm();
          ui.toast("Đã xóa hồ sơ mẫu");
        } else return;
      } catch (error) {
        ui.toast("Không thể lưu thay đổi trong trình duyệt.");
        return;
      }
      render();
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!window.LinearAuth.requireRole(["admin"])) return;
      const existing = editId ? getUser(editId) : null;
      if (editId && !existing) return;
      const fixedLabel = demoLabels.get(editId);
      const name = fixedLabel || nameInput.value.trim();
      const grade = gradeInput.value.trim();
      if (!name || !grade) {
        ui.toast("Vui lòng nhập tên và lớp mẫu.");
        return;
      }
      const role = existing && (fixedLabel || editId === admin.id || existing.role === "admin")
        ? existing.role : roleInput.value;
      if (role !== "student" && role !== "teacher" && (!existing || existing.role !== role)) return;
      const words = name.split(/\s+/);
      try {
        api.saveUser(Object.assign({}, existing || {
          id: newId("demo"), status: "pending", joinedAt: new Date().toISOString().slice(0, 10),
          bio: "Hồ sơ mẫu được tạo trong VectorSpace."
        }, { name, role, grade, avatar: fixedLabel || (words[0][0] + words[words.length - 1][0]).toUpperCase() }));
      } catch (error) {
        ui.toast("Không thể lưu hồ sơ mẫu trong trình duyệt.");
        return;
      }
      resetForm();
      filter.value = "";
      if (search) search.value = "";
      render();
      ui.toast("Đã lưu hồ sơ mẫu");
    });

    filter.addEventListener("change", render);
    if (search) search.addEventListener("input", render);
    if (approveAll) approveAll.addEventListener("click", function () {
      if (!window.LinearAuth.requireRole(["admin"])) return;
      const pending = api.getUsers().filter(function (user) { return accountStatus(user) === "pending"; });
      if (!pending.length) {
        ui.toast("Không có hồ sơ nào đang chờ duyệt.");
        return;
      }
      if (!window.confirm("Duyệt " + pending.length + " hồ sơ đang chờ?")) return;
      try {
        pending.forEach(function (user) {
          api.saveUser(Object.assign({}, user, { status: "active" }));
        });
      } catch (error) {
        ui.toast("Không thể lưu thay đổi trong trình duyệt.");
        return;
      }
      ui.toast("Đã duyệt " + pending.length + " hồ sơ");
      render();
    });
    cancel.addEventListener("click", resetForm);
    render();
  }

  const CATALOG_KEY = "vectorspace_public_demo_catalog_v1";
  const catalogLevels = ["Khóa học", "Chương", "Bài học"];

  function readCatalog() {
    const raw = localStorage.getItem(CATALOG_KEY);
    if (raw === null) {
      const topics = window.LinearAPI.getTopics().slice().sort(function (a, b) { return a.order - b.order; });
      return [{
        id: "course-linear-algebra", title: "Đại số tuyến tính", description: "Khóa học mẫu VectorSpace.",
        chapters: topics.map(function (topic, index) {
          return {
            id: "chapter-" + (index + 1), title: topic.name, description: topic.description,
            lessons: [topic.session1, topic.session2].map(function (session, lessonIndex) {
              return { id: "lesson-" + (index + 1) + "-" + (lessonIndex + 1), title: session.title, description: session.summary };
            })
          };
        })
      }];
    }
    const courses = JSON.parse(raw);
    function validList(items, level) {
      const ids = new Set();
      return Array.isArray(items) && items.every(function (item) {
        if (!item || typeof item.id !== "string" || !item.id || ids.has(item.id) ||
            typeof item.title !== "string" || typeof item.description !== "string") return false;
        ids.add(item.id);
        if (level === 0) return validList(item.chapters, 1);
        if (level === 1) return validList(item.lessons, 2);
        return true;
      });
    }
    if (!validList(courses, 0)) throw new Error("Invalid demo catalog");
    return courses;
  }

  function initCatalog() {
    const host = document.getElementById("admin-catalog");
    if (!host || !window.LinearAuth.requireRole(["admin"])) return;
    const form = document.getElementById("admin-catalog-form");
    const heading = document.getElementById("admin-catalog-form-heading");
    const title = document.getElementById("admin-catalog-title");
    const description = document.getElementById("admin-catalog-description");
    const message = document.getElementById("admin-catalog-status");
    const esc = window.LinearUI.escapeHtml;
    const selected = [null, null];
    let editing = null;

    function lists(courses) {
      const course = courses.find(function (item) { return item.id === selected[0]; });
      const chapter = course && course.chapters.find(function (item) { return item.id === selected[1]; });
      return [courses, course ? course.chapters : null, chapter ? chapter.lessons : null];
    }

    function closeEditor() {
      form.reset();
      form.hidden = true;
      editing = null;
    }

    function render() {
      let data;
      try {
        data = lists(readCatalog());
      } catch (error) {
        closeEditor();
        host.replaceChildren();
        message.textContent = "Không thể đọc danh mục trong trình duyệt. Dữ liệu hiện có chưa bị ghi đè.";
        return;
      }
      host.innerHTML = data.map(function (items, level) {
        const label = catalogLevels[level];
        function button(action, item, text, style, disabled, extra) {
          return `<button type="button" class="btn btn-${style} btn-sm" data-level="${level}" data-action="${action}" data-id="${esc(item ? item.id : "")}"${disabled ? " disabled" : ""}${extra || ""}>${text}</button>`;
        }
        const rows = items && items.map(function (item, index) {
          const isSelected = selected[level] === item.id;
          const accessibleTitle = esc(item.title);
          return `<li class="glass-card mb-12" style="list-style:none; overflow-wrap:anywhere">` +
            `<strong>${index + 1}. ${accessibleTitle}</strong>` +
            (item.description ? `<p class="text-soft mb-12" style="white-space:pre-wrap">${esc(item.description)}</p>` : "") +
            '<div class="flex-row mt-12" style="flex-wrap:wrap">' +
            (level < 2 ? button("select", item, isSelected ? "Đang chọn" : "Chọn", isSelected ? "primary" : "outline", false, ` aria-pressed="${isSelected}"`) : "") +
            button("edit", item, "Sửa", "glass") +
            button("up", item, "Lên", "glass", index === 0, ` aria-label="Đưa ${accessibleTitle} lên"`) +
            button("down", item, "Xuống", "glass", index === items.length - 1, ` aria-label="Đưa ${accessibleTitle} xuống"`) +
            button("delete", item, "Xóa", "danger") + '</div></li>';
        }).join("");
        const empty = items ? "Chưa có mục nào." : (level === 1 ? "Chọn một khóa học trước." : "Chọn một chương trước.");
        return `<section class="card"><h2 class="mb-12">${label}</h2>` +
          button("add", null, "Thêm " + label.toLowerCase(), "primary", !items) +
          (rows ? `<ol class="mt-12" style="padding:0">${rows}</ol>` : `<p class="text-soft mt-12">${empty}</p>`) + '</section>';
      }).join("");
    }

    function act(callback) {
      if (!window.LinearAuth.requireRole(["admin"])) return;
      try {
        const courses = readCatalog();
        callback(courses, lists(courses));
      } catch (error) {
        message.textContent = "Không thể đọc hoặc lưu danh mục trong trình duyệt.";
      }
    }

    function save(courses, status) {
      localStorage.setItem(CATALOG_KEY, JSON.stringify(courses));
      message.textContent = status;
      render();
    }

    host.addEventListener("click", function (event) {
      const button = event.target.closest("button[data-action]");
      if (!button) return;
      act(function (courses, data) {
        const level = Number(button.dataset.level);
        const items = data[level];
        if (!items) return;
        const action = button.dataset.action;
        const index = items.findIndex(function (item) { return item.id === button.dataset.id; });
        const item = items[index];
        if (action === "add" || (action === "edit" && item)) {
          editing = { level, id: item ? item.id : null, parents: selected.slice(0, level) };
          heading.textContent = (item ? "Sửa " : "Thêm ") + catalogLevels[level].toLowerCase();
          title.value = item ? item.title : "";
          description.value = item ? item.description : "";
          form.hidden = false;
          title.focus();
          return;
        }
        if (!item) return;
        if (action === "select" && level < 2) {
          if (level === 0 && selected[0] !== item.id) selected[1] = null;
          selected[level] = item.id;
          closeEditor();
          render();
          const active = Array.from(host.querySelectorAll('[data-action="select"]')).find(function (entry) {
            return entry.dataset.level === String(level) && entry.dataset.id === item.id;
          });
          if (active) active.focus();
        } else if (action === "delete") {
          const hasChildren = (level === 0 && item.chapters.length) || (level === 1 && item.lessons.length);
          if (hasChildren) {
            message.textContent = "Hãy xóa các mục bên trong trước khi xóa mục này.";
            return;
          }
          if (!window.confirm("Xóa “" + item.title + "” khỏi danh mục?")) return;
          items.splice(index, 1);
          save(courses, "Đã xóa mục khỏi danh mục.");
          if (editing && editing.level === level && editing.id === item.id) closeEditor();
          if (level < 2 && selected[level] === item.id) selected[level] = null;
        } else if (action === "up" || action === "down") {
          const next = index + (action === "up" ? -1 : 1);
          if (next < 0 || next >= items.length) return;
          [items[index], items[next]] = [items[next], items[index]];
          save(courses, "Đã lưu thứ tự mới.");
          const controls = Array.from(host.querySelectorAll('button[data-action]')).filter(function (entry) {
            return entry.dataset.level === String(level) && entry.dataset.id === item.id;
          });
          const focus = controls.find(function (entry) { return entry.dataset.action === action && !entry.disabled; }) ||
            controls.find(function (entry) { return entry.dataset.action === "edit"; });
          if (focus) focus.focus();
        }
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!editing) return;
      act(function (courses, data) {
        const { level, id, parents } = editing;
        const items = data[level];
        const name = title.value.trim();
        if (!name) {
          message.textContent = "Vui lòng nhập tên hiển thị.";
          return;
        }
        if (!items || parents.some(function (parent, index) { return parent !== selected[index]; })) {
          message.textContent = "Mục cha không còn được chọn.";
          return;
        }
        const item = id && items.find(function (entry) { return entry.id === id; });
        if (id && !item) {
          message.textContent = "Mục đang sửa không còn tồn tại.";
          return;
        }
        const fields = { title: name, description: description.value.trim() };
        if (item) Object.assign(item, fields);
        else {
          const created = Object.assign({ id: newId(["course", "chapter", "lesson"][level]) }, fields);
          if (level === 0) created.chapters = [];
          if (level === 1) created.lessons = [];
          items.push(created);
        }
        save(courses, "Đã lưu danh mục trong trình duyệt.");
        closeEditor();
      });
    });
    document.getElementById("admin-catalog-cancel").addEventListener("click", closeEditor);
    window.addEventListener("storage", function (event) {
      if (event.key === CATALOG_KEY || event.key === null) render();
    });
    render();
  }

  function initTopicConfig() {
    const tbody = document.getElementById("admin-topics-tbody");
    const form = document.getElementById("admin-topic-form");
    const previewBox = document.getElementById("admin-lab-map-preview");
    if (!tbody || !form) return;
    const admin = window.LinearAuth.requireRole(["admin"]);
    if (!admin) return;

    let editId = null;

    function buildDraftTopic() {
      const idVal = editId || document.getElementById("at-id").value.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-") || "topic-" + Date.now();
      const existing = window.LinearAPI.getTopicById(idVal);
      const bgStart = document.getElementById("at-bg-start").value || "#064e3b";
      const bgEnd = document.getElementById("at-bg-end").value || "#059669";
      const accent = document.getElementById("at-accent").value || "#34d399";
      const toolsRaw = document.getElementById("at-tools").value.split(",").map(function (s) { return s.trim(); }).filter(Boolean);
      return Object.assign({}, existing || {}, {
        id: idVal,
        order: existing ? existing.order : window.LinearAPI.getTopics().length + 1,
        name: document.getElementById("at-name").value.trim() || "Chuyên đề mới",
        shortName: document.getElementById("at-short").value.trim() || "Chuyên đề",
        lessonsPerWeek: Number(document.getElementById("at-lessons").value) || 2,
        weekLabel: document.getElementById("at-week").value.trim() || "Tuần 15 - 16",
        level: document.getElementById("at-level").value.trim() || "Lớp ĐSTT-03",
        description: document.getElementById("at-desc").value.trim() || "Chuyên đề Đại số tuyến tính tương tác 3D.",
        theme: Object.assign({}, existing ? existing.theme : {}, {
          bgStart: bgStart,
          bgMid: bgStart,
          bgEnd: bgEnd,
          accent: accent,
          accentSoft: "rgba(255,255,255,0.22)",
          sceneBg: bgStart,
          gridColor: accent,
          lightColor: accent
        }),
        labMap: {
          rangeX: [Number(document.getElementById("at-xmin").value) || -5, Number(document.getElementById("at-xmax").value) || 5],
          rangeY: [Number(document.getElementById("at-ymin").value) || -5, Number(document.getElementById("at-ymax").value) || 5],
          rangeZ: [Number(document.getElementById("at-zmin").value) || -5, Number(document.getElementById("at-zmax").value) || 5],
          gridStep: Number(document.getElementById("at-step").value) || 1,
          tools: toolsRaw.length ? toolsRaw : ["Thước đo góc 3D", "Lưới tọa độ"]
        },
        session1: existing && existing.session1 ? existing.session1 : {
          title: "Tiết 1: Phân tích cấu trúc & Mô phỏng 3D",
          summary: "Phân tích mô hình 3D trực quan theo 3 pha biến đổi.",
          concepts: ["Hệ tọa độ R3", "Biến đổi tuyến tính"]
        },
        session2: existing && existing.session2 ? existing.session2 : {
          title: "Tiết 2: Thực hành biến đổi & Chấm điểm",
          summary: "Thực hành nhập ma trận, đối chiếu checklist và chấm điểm thang 10.",
          checklist: ["Thiết lập đầu vào", "Thực hiện biến đổi", "Kiểm chứng bất biến", "Kết luận nghiệm"],
          matrixPrompt: "Thực hành biến đổi ma trận theo chuyên đề."
        }
      });
    }

    function updatePreview() {
      if (!previewBox) return;
      previewBox.innerHTML = window.LinearUI.buildLabMapSvg(buildDraftTopic());
    }

    function render() {
      const topics = window.LinearAPI.getTopics();
      const esc = window.LinearUI.escapeHtml;
      tbody.innerHTML = topics.map(function (t) {
        return "<tr>" +
          "<td><strong>" + esc(t.order) + ". " + esc(t.name) + "</strong><div class=\"text-soft\" style=\"font-size:0.8rem;\">ID: " + esc(t.id) + " • " + esc(t.weekLabel) + "</div></td>" +
          "<td><span class=\"badge\">" + esc(t.lessonsPerWeek) + " tiết/tuần</span></td>" +
          "<td>X[" + esc(t.labMap.rangeX.join("..")) + "], Y[" + esc(t.labMap.rangeY.join("..")) + "], Z[" + esc(t.labMap.rangeZ.join("..")) + "]</td>" +
          "<td><div class=\"flex-row\">" +
            "<button type=\"button\" class=\"btn btn-glass btn-sm\" data-edit-topic=\"" + esc(t.id) + "\">Cấu hình</button>" +
            "<button type=\"button\" class=\"btn btn-danger btn-sm\" data-del-topic=\"" + esc(t.id) + "\">Xóa</button>" +
          "</div></td>" +
        "</tr>";
      }).join("");

      tbody.querySelectorAll("[data-edit-topic]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const t = window.LinearAPI.getTopicById(btn.getAttribute("data-edit-topic"));
          if (!t) return;
          editId = t.id;
          const idInput = document.getElementById("at-id");
          idInput.value = t.id;
          idInput.readOnly = true;
          document.getElementById("at-name").value = t.name;
          document.getElementById("at-short").value = t.shortName;
          document.getElementById("at-lessons").value = t.lessonsPerWeek;
          document.getElementById("at-week").value = t.weekLabel;
          document.getElementById("at-level").value = t.level;
          document.getElementById("at-desc").value = t.description;
          document.getElementById("at-bg-start").value = t.theme.bgStart;
          document.getElementById("at-bg-end").value = t.theme.bgEnd;
          document.getElementById("at-accent").value = t.theme.accent;
          document.getElementById("at-xmin").value = t.labMap.rangeX[0];
          document.getElementById("at-xmax").value = t.labMap.rangeX[1];
          document.getElementById("at-ymin").value = t.labMap.rangeY[0];
          document.getElementById("at-ymax").value = t.labMap.rangeY[1];
          document.getElementById("at-zmin").value = t.labMap.rangeZ[0];
          document.getElementById("at-zmax").value = t.labMap.rangeZ[1];
          document.getElementById("at-step").value = t.labMap.gridStep;
          document.getElementById("at-tools").value = (t.labMap.tools || []).join(", ");
          updatePreview();
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
      });

      tbody.querySelectorAll("[data-del-topic]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const id = btn.getAttribute("data-del-topic");
          const topic = window.LinearAPI.getTopicById(id);
          if (!topic || !window.confirm("Xóa chuyên đề \"" + topic.name + "\" khỏi dữ liệu trình duyệt này?")) return;
          window.LinearAPI.deleteTopic(id);
          if (editId === id) editId = null;
          window.LinearUI.toast("Đã xóa chuyên đề");
          render();
        });
      });
    }

    form.querySelectorAll("input, textarea").forEach(function (el) {
      el.addEventListener("input", updatePreview);
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const draft = buildDraftTopic();
      window.LinearAPI.saveTopic(draft);
      editId = null;
      const idInput = document.getElementById("at-id");
      idInput.readOnly = false;
      idInput.value = draft.id;
      window.LinearUI.toast("Đã lưu cấu hình chuyên đề & đồng bộ Bản đồ Lab SVG sang Sinh viên");
      render();
      updatePreview();
    });

    render();
    updatePreview();
  }

  document.addEventListener("DOMContentLoaded", async function () {
    if (window.LinearAPI) {
      await window.LinearAPI.init();
    }
    initAdminDashboard();
    initUserManagement();
    initTopicConfig();
    initCatalog();
  });
})();
