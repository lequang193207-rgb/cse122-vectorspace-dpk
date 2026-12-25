(function () {
  function initTeacherDashboard() {
    const statsEl = document.getElementById("teacher-stats-strip");
    if (!statsEl) return;
    const user = window.LinearAuth.requireRole(["teacher", "admin"]);
    if (!user) return;

    const plans = window.LinearAPI.getLessonPlans();
    const sims = window.LinearAPI.getSimulations();
    const subs = window.LinearAPI.getSubmissions();
    const pending = subs.filter(function (s) { return s.teacherScore === null; }).length;
    const tours = window.LinearAPI.getTournaments();

    const greet = document.getElementById("teacher-greeting");
    if (greet) greet.textContent = "Xin chào, " + user.name;

    statsEl.innerHTML =
      "<div class=\"stat-box\"><div class=\"stat-value\">" + plans.length + "</div><div class=\"stat-label\">Giáo án tuần (2 tiết/tuần)</div></div>" +
      "<div class=\"stat-box\"><div class=\"stat-value\">" + sims.length + "</div><div class=\"stat-label\">Kịch bản mô phỏng 3D</div></div>" +
      "<div class=\"stat-box\"><div class=\"stat-value\">" + pending + "</div><div class=\"stat-label\">Bài thực hành chờ chấm</div></div>" +
      "<div class=\"stat-box\"><div class=\"stat-value\">" + tours.length + "</div><div class=\"stat-label\">Đợt luyện tập / Đấu trường</div></div>";

    const recentHost = document.getElementById("teacher-recent-subs");
    if (recentHost) {
      recentHost.innerHTML = subs.slice(0, 5).map(function (s) {
        return "<tr>" +
          "<td><strong>" + s.studentName + "</strong><div class=\"text-soft\" style=\"font-size:0.8rem;\">" + s.grade + "</div></td>" +
          "<td>" + s.topicName + "</td>" +
          "<td>" + s.score + "/10</td>" +
          "<td>" + (s.teacherScore !== null ? "<span class=\"badge badge-success\">" + s.teacherScore + "/10</span>" : "<span class=\"badge badge-warn\">Chờ chấm</span>") + "</td>" +
        "</tr>";
      }).join("");
    }

    const supportHost = document.getElementById("class-support-list");
    if (supportHost) {
      const list = document.createElement("ul");
      window.LinearAPI.getUsers().filter(account => account.role === "student").forEach(account => {
        const scores = subs.filter(entry => entry.studentId === account.id).map(entry => Number(entry.teacherScore ?? entry.score)).filter(Number.isFinite);
        const average = scores.length ? scores.reduce((sum, score) => sum + score, 0) / scores.length : null;
        if (average !== null && average >= 5) return;
        const item = document.createElement("li");
        item.textContent = account.name + " — " + (average === null ? "chưa có bài thực hành" : "điểm trung bình " + average.toFixed(1) + "/10");
        list.append(item);
      });
      if (list.childElementCount) supportHost.replaceChildren(list);
      else supportHost.textContent = "Không có hồ sơ cần hỗ trợ theo các bài thực hành hiện tại.";
    }

    const difficultyHost = document.getElementById("class-question-difficulty");
    if (difficultyHost) {
      const questions = new Map();
      subs.forEach(entry => {
        if (!Array.isArray(entry.questionResults)) return;
        entry.questionResults.forEach(result => {
          if (!result.prompt) return;
          const key = JSON.stringify([entry.examId, result.index, result.prompt]);
          const item = questions.get(key) || { prompt: result.prompt, title: entry.topicName, correct: 0, total: 0 };
          item.total++;
          if (result.correct) item.correct++;
          questions.set(key, item);
        });
      });
      const list = document.createElement("ul");
      [...questions.values()].sort((a, b) => a.correct / a.total - b.correct / b.total).forEach(item => {
        const row = document.createElement("li");
        row.textContent = item.title + " — " + item.prompt + ": " + item.correct + "/" + item.total + " lượt đúng (" + Math.round(100 * item.correct / item.total) + "%)";
        list.append(row);
      });
      if (list.childElementCount) difficultyHost.replaceChildren(list);
      else difficultyHost.textContent = "Chưa có kết quả theo từng câu. Nộp một bài kiểm tra mẫu để xem số liệu.";
    }

    const statsGrid = document.getElementById("teacher-class-stats");
    if (statsGrid) {
      const topics = window.LinearAPI.getTopics();
      statsGrid.innerHTML = topics.map(function (t) {
        const tSubs = subs.filter(function (s) { return s.topicId === t.id; });
        const avg = tSubs.length
          ? (tSubs.reduce(function (a, s) { return a + Number(s.teacherScore !== null ? s.teacherScore : s.score); }, 0) / tSubs.length)
          : 0;
        const pct = Math.round((avg / 10) * 100);
        const statusText = !tSubs.length ? "Chưa có bài nộp" : avg >= 8 ? "Lớp nắm tốt" : "Cần ôn tập thêm";
        return "<div class=\"glass-card\">" +
          "<div class=\"flex-between mb-12\"><strong style=\"font-size:0.9rem;\">" + t.shortName + "</strong><span class=\"badge\">" + avg.toFixed(1) + "/10</span></div>" +
          "<div class=\"progress-track\"><div class=\"progress-fill\" style=\"width:" + pct + "%;background:" + t.theme.accent + ";\"></div></div>" +
          "<div class=\"flex-between mt-12 text-soft\" style=\"font-size:0.78rem;\"><span>" + tSubs.length + " lượt nộp</span><span>" + statusText + "</span></div>" +
        "</div>";
      }).join("");
    }
  }

  function initLessonPlanPage() {
    const listEl = document.getElementById("lesson-plan-list");
    const form = document.getElementById("lesson-plan-form");
    if (!listEl || !form) return;
    const user = window.LinearAuth.requireRole(["teacher", "admin"]);
    if (!user) return;

    const topicSel = document.getElementById("lp-topic");
    const topics = window.LinearAPI.getTopics();
    topicSel.innerHTML = topics.map(function (t) {
      return "<option value=\"" + t.id + "\">" + t.name + "</option>";
    }).join("");

    let editId = null;

    function render() {
      const plans = window.LinearAPI.getLessonPlans().slice().sort(function (a, b) { return a.week - b.week; });
      listEl.innerHTML = plans.map(function (p) {
        const topic = window.LinearAPI.getTopicById(p.topicId);
        return "<div class=\"card mb-16\">" +
          "<div class=\"flex-between mb-12\">" +
            "<div><span class=\"badge\">Tuần " + p.week + " • " + p.grade + " • " + p.lessonsPerWeek + " tiết/tuần</span><h3 class=\"mt-12\">" + p.title + "</h3><div class=\"text-soft\" style=\"font-size:0.84rem;\">Chuyên đề: " + (topic ? topic.name : p.topicId) + "</div></div>" +
            "<div class=\"flex-row\">" +
              "<button type=\"button\" class=\"btn btn-glass btn-sm\" data-edit-lp=\"" + p.id + "\">Sửa</button>" +
              "<button type=\"button\" class=\"btn btn-danger btn-sm\" data-del-lp=\"" + p.id + "\">Xóa</button>" +
            "</div>" +
          "</div>" +
          "<div class=\"session-split-grid\">" +
            "<div class=\"glass-card\"><strong>" + p.session1Title + "</strong><p class=\"text-muted mt-12\" style=\"font-size:0.86rem;\">" + p.session1Content + "</p></div>" +
            "<div class=\"glass-card\"><strong>" + p.session2Title + "</strong><p class=\"text-muted mt-12\" style=\"font-size:0.86rem;\">" + p.session2Content + "</p></div>" +
          "</div>" +
        "</div>";
      }).join("");

      listEl.querySelectorAll("[data-edit-lp]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const item = window.LinearAPI.getLessonPlans().find(function (x) { return x.id === btn.getAttribute("data-edit-lp"); });
          if (!item) return;
          editId = item.id;
          document.getElementById("lp-title").value = item.title;
          document.getElementById("lp-topic").value = item.topicId;
          document.getElementById("lp-week").value = item.week;
          document.getElementById("lp-grade").value = item.grade;
          document.getElementById("lp-s1-title").value = item.session1Title;
          document.getElementById("lp-s1-content").value = item.session1Content;
          document.getElementById("lp-s2-title").value = item.session2Title;
          document.getElementById("lp-s2-content").value = item.session2Content;
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
      });

      listEl.querySelectorAll("[data-del-lp]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          window.LinearAPI.deleteLessonPlan(btn.getAttribute("data-del-lp"));
          window.LinearUI.toast("Đã xóa giáo án tuần");
          render();
        });
      });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const payload = {
        id: editId || "lp-" + Date.now(),
        topicId: topicSel.value,
        week: Number(document.getElementById("lp-week").value) || 1,
        grade: document.getElementById("lp-grade").value,
        lessonsPerWeek: 2,
        title: document.getElementById("lp-title").value.trim(),
        session1Title: document.getElementById("lp-s1-title").value.trim(),
        session1Content: document.getElementById("lp-s1-content").value.trim(),
        session2Title: document.getElementById("lp-s2-title").value.trim(),
        session2Content: document.getElementById("lp-s2-content").value.trim(),
        teacherName: user.name
      };
      window.LinearAPI.saveLessonPlan(payload);
      editId = null;
      form.reset();
      window.LinearUI.toast("Đã lưu giáo án 2 tiết/tuần");
      render();
    });

    render();
  }

  function initSimManagerPage() {
    const listEl = document.getElementById("sim-manager-list");
    const form = document.getElementById("sim-manager-form");
    if (!listEl || !form) return;
    const user = window.LinearAuth.requireRole(["teacher", "admin"]);
    if (!user) return;

    const topicSel = document.getElementById("sim-topic");
    topicSel.innerHTML = window.LinearAPI.getTopics().map(function (t) {
      return "<option value=\"" + t.id + "\">" + t.name + "</option>";
    }).join("");

    let editId = null;

    function render() {
      const sims = window.LinearAPI.getSimulations();
      listEl.innerHTML = sims.map(function (s) {
        const topic = window.LinearAPI.getTopicById(s.topicId);
        return "<tr>" +
          "<td><strong>" + s.title + "</strong><div class=\"text-soft\" style=\"font-size:0.8rem;\">" + s.formula + "</div></td>" +
          "<td>" + (topic ? topic.shortName : s.topicId) + "</td>" +
          "<td><code>" + s.scenarioKey + "</code></td>" +
          "<td>" + s.difficulty + "</td>" +
          "<td><div class=\"flex-row\">" +
            "<a class=\"btn btn-glass btn-sm\" href=\"visitor-moves.html?topic=" + s.topicId + "\">Xem 3D</a>" +
            "<button type=\"button\" class=\"btn btn-outline btn-sm\" data-edit-sim=\"" + s.id + "\">Sửa</button>" +
            "<button type=\"button\" class=\"btn btn-danger btn-sm\" data-del-sim=\"" + s.id + "\">Xóa</button>" +
          "</div></td>" +
        "</tr>";
      }).join("");

      listEl.querySelectorAll("[data-edit-sim]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const item = window.LinearAPI.getSimulationById(btn.getAttribute("data-edit-sim"));
          if (!item) return;
          editId = item.id;
          document.getElementById("sim-title").value = item.title;
          document.getElementById("sim-topic").value = item.topicId;
          document.getElementById("sim-key").value = item.scenarioKey;
          document.getElementById("sim-formula").value = item.formula;
          document.getElementById("sim-diff").value = item.difficulty;
          document.getElementById("sim-p1").value = item.phases[0] ? item.phases[0].subtitle : "";
          document.getElementById("sim-p2").value = item.phases[1] ? item.phases[1].subtitle : "";
          document.getElementById("sim-p3").value = item.phases[2] ? item.phases[2].subtitle : "";
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
      });

      listEl.querySelectorAll("[data-del-sim]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          window.LinearAPI.deleteSimulation(btn.getAttribute("data-del-sim"));
          window.LinearUI.toast("Đã xóa kịch bản mô phỏng 3D");
          render();
        });
      });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const payload = {
        id: editId || "sim-" + Date.now(),
        topicId: topicSel.value,
        scenarioKey: document.getElementById("sim-key").value,
        title: document.getElementById("sim-title").value.trim(),
        subtitle: "Kịch bản mô phỏng 3D tùy chỉnh bởi giảng viên",
        difficulty: document.getElementById("sim-diff").value,
        duration: 12,
        formula: document.getElementById("sim-formula").value.trim() || "T(x) = A · x",
        phases: [
          { name: "Pha 1: Thiết lập đầu vào", start: 0, end: 0.33, subtitle: document.getElementById("sim-p1").value.trim(), formulaNote: "Thiết lập hệ quy chiếu" },
          { name: "Pha 2: Biến đổi & Phát sinh", start: 0.33, end: 0.68, subtitle: document.getElementById("sim-p2").value.trim(), formulaNote: "Biến đổi tuyến tính" },
          { name: "Pha 3: Kết luận & Bất biến", start: 0.68, end: 1, subtitle: document.getElementById("sim-p3").value.trim(), formulaNote: "Bất biến hình học" }
        ]
      };
      window.LinearAPI.saveSimulation(payload);
      editId = null;
      form.reset();
      window.LinearUI.toast("Đã lưu kịch bản mô phỏng 3D");
      render();
    });

    render();
  }

  function initGradingPage() {
    const tbody = document.getElementById("grading-table-body");
    if (!tbody) return;
    const user = window.LinearAuth.requireRole(["teacher", "admin"]);
    if (!user) return;

    function render() {
      const subs = window.LinearAPI.getSubmissions();
      tbody.innerHTML = subs.map(function (s) {
        return "<tr>" +
          "<td><strong>" + s.studentName + "</strong><div class=\"text-soft\" style=\"font-size:0.8rem;\">" + s.grade + " • " + s.date + "</div></td>" +
          "<td>" + window.LinearUI.escapeHtml(s.topicName) + "<div class=\"text-soft\" style=\"font-size:0.8rem;\">" + window.LinearUI.escapeHtml(s.mode) + " (" + s.checklistDone + "/" + s.checklistTotal + ")</div>" +
            (Array.isArray(s.matrixAnswer) && s.matrixAnswer.length === 9 ? "<div class=\"text-soft\">Ma trận đã nộp: " + [0, 3, 6].map(i => "[" + s.matrixAnswer.slice(i, i + 3).map(value => Number.isFinite(value) ? value : "—").join(", ") + "]").join(" ") + "</div>" : "") + "</td>" +
          "<td><span class=\"badge\">" + s.score + "/10</span></td>" +
          "<td><input type=\"number\" step=\"0.1\" min=\"0\" max=\"10\" class=\"form-input\" style=\"width:90px;padding:7px 10px;\" data-grade-score=\"" + s.id + "\" value=\"" + (s.teacherScore !== null ? s.teacherScore : s.score) + "\"></td>" +
          "<td><input type=\"text\" class=\"form-input\" style=\"min-width:200px;padding:7px 10px;\" data-grade-note=\"" + s.id + "\" value=\"" + (s.teacherNote || "") + "\" placeholder=\"Nhập nhận xét kỹ thuật...\"></td>" +
          "<td><button type=\"button\" class=\"btn btn-primary btn-sm\" data-save-grade=\"" + s.id + "\">Lưu điểm</button></td>" +
        "</tr>";
      }).join("");

      tbody.querySelectorAll("[data-save-grade]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const id = btn.getAttribute("data-save-grade");
          const scoreVal = Number(tbody.querySelector("[data-grade-score=\"" + id + "\"]").value);
          const noteVal = tbody.querySelector("[data-grade-note=\"" + id + "\"]").value.trim();
          const updated = window.LinearAPI.gradeSubmission(id, scoreVal, noteVal);
          if (updated) {
            window.LinearAPI.addNotification({
              id: "noti-" + Date.now(),
              title: user.name + " đã chấm điểm bài " + updated.topicName,
              message: "Điểm chính thức: " + scoreVal + "/10. Nhận xét: " + (noteVal || "Hoàn thành tốt buổi thực hành."),
              targetRole: "student",
              date: new Date().toISOString().slice(0, 10),
              read: false
            });
          }
          window.LinearUI.toast("Đã lưu điểm chấm và gửi thông báo tới sinh viên");
          render();
        });
      });
    }

    const csvBtn = document.getElementById("teacher-export-csv");
    if (csvBtn) {
      csvBtn.addEventListener("click", function () {
        window.LinearAPI.exportSubmissionsCsv(window.LinearAPI.getSubmissions(), "bang-diem-lop-vectorspace.csv");
        window.LinearUI.toast("Đã xuất bảng điểm toàn lớp (.csv)");
      });
    }

    initAi3Assistant(user, render);
    render();
  }

  function parseMatrixString(raw) {
    const rows = String(raw || "").trim().split(";").map(function (r) { return r.trim(); }).filter(Boolean);
    if (!rows.length) return null;
    const mat = [];
    let colCount = -1;
    for (let i = 0; i < rows.length; i += 1) {
      const nums = rows[i].split(/[\s,]+/).filter(Boolean).map(Number);
      if (!nums.length || nums.some(function (n) { return Number.isNaN(n); })) return null;
      if (colCount === -1) colCount = nums.length;
      if (nums.length !== colCount) return null;
      mat.push(nums);
    }
    return mat;
  }

  function calcDet3(m) {
    if (!m || m.length !== 3 || m[0].length !== 3) return null;
    return m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
      m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
      m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  }

  function initAi3Assistant(user, onSavedRefresh) {
    const form = document.getElementById("ai3-form");
    const subSelect = document.getElementById("ai3-submission-select");
    const outputSlot = document.getElementById("ai3-output-slot");
    const sampleBtn = document.getElementById("ai3-fill-sample");
    if (!form || !subSelect || !outputSlot) return;

    const stepsOrder = ["input", "validation", "processing", "result", "explanation", "decision", "save"];

    function setPipelineStage(stage, isError) {
      const targetIdx = stepsOrder.indexOf(stage);
      document.querySelectorAll("[data-ai-step]").forEach(function (pill) {
        const idx = stepsOrder.indexOf(pill.getAttribute("data-ai-step"));
        pill.classList.remove("is-active", "is-done", "is-error");
        if (idx < targetIdx) pill.classList.add("is-done");
        else if (idx === targetIdx) pill.classList.add(isError ? "is-error" : "is-active");
      });
    }

    function refreshSubmissionSelect() {
      const subs = window.LinearAPI.getSubmissions();
      subSelect.innerHTML = subs.map(function (s) {
        return "<option value=\"" + s.id + "\">" + s.studentName + " — " + s.topicName + " (" + s.date + ")</option>";
      }).join("");
    }
    refreshSubmissionSelect();

    if (sampleBtn) {
      sampleBtn.addEventListener("click", function () {
        document.getElementById("ai3-expected-matrix").value = "2 1 0; 0 1.5 1; 0 0 1";
        document.getElementById("ai3-student-matrix").value = "2 1 0; 0 1.5 1; 0 0 1";
        document.getElementById("ai3-student-essay").value = "Áp dụng phép khử Gauss đưa ma trận về dạng bậc thang, tính định thức det(A) = 3 khác 0 nên ma trận khả nghịch và có hạng bằng 3.";
        document.getElementById("ai3-simulate-fail").checked = false;
        setPipelineStage("input", false);
        window.LinearUI.toast("Đã nạp dữ liệu mẫu tự luận ma trận");
      });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const subId = subSelect.value;
      const expectedRaw = document.getElementById("ai3-expected-matrix").value;
      const studentRaw = document.getElementById("ai3-student-matrix").value;
      const essayRaw = document.getElementById("ai3-student-essay").value.trim();
      const forceFail = document.getElementById("ai3-simulate-fail").checked;

      setPipelineStage("validation", false);
      const expMat = parseMatrixString(expectedRaw);
      const stuMat = parseMatrixString(studentRaw);

      if (!expMat || !stuMat || expMat.length !== stuMat.length || expMat[0].length !== stuMat[0].length || essayRaw.length < 10) {
        setPipelineStage("validation", true);
        outputSlot.innerHTML =
          "<div class=\"ai-result-card is-warning\">" +
            "<div class=\"flex-between mb-12\"><strong>Trạng thái AI: Thiếu dữ liệu hoặc sai định dạng ma trận</strong><span class=\"badge badge-warn\">Cần kiểm tra lại</span></div>" +
            "<p class=\"text-muted\" style=\"font-size:0.88rem;\">Vui lòng nhập đủ ma trận sinh viên cùng kích thước với đáp án chuẩn (cách hàng bằng dấu ;) và ít nhất 10 ký tự lập luận tự luận.</p>" +
            "<div class=\"flex-row mt-16\">" +
              "<button type=\"button\" class=\"btn btn-glass btn-sm\" id=\"ai3-fix-input\">Chỉnh sửa đầu vào</button>" +
              "<button type=\"button\" class=\"btn btn-outline btn-sm\" id=\"ai3-manual-fallback\">Dùng chấm thủ công</button>" +
            "</div>" +
          "</div>";
        outputSlot.querySelector("#ai3-fix-input").addEventListener("click", function () {
          document.getElementById("ai3-student-matrix").focus();
        });
        outputSlot.querySelector("#ai3-manual-fallback").addEventListener("click", function () {
          outputSlot.innerHTML = "";
          const manualInput = document.querySelector("[data-grade-score=\"" + subId + "\"]");
          if (manualInput) manualInput.focus();
        });
        return;
      }

      setPipelineStage("processing", false);
      outputSlot.innerHTML = "<div class=\"ai-result-card\"><p class=\"text-muted\">Đang chạy phân tích AI-3: so khớp từng phần tử ma trận, định thức và mức độ hiểu tự luận...</p></div>";

      setTimeout(function () {
        if (forceFail) {
          setPipelineStage("result", true);
          outputSlot.innerHTML =
            "<div class=\"ai-result-card is-warning\">" +
              "<div class=\"flex-between mb-12\"><strong>AI-3 không chắc chắn (Độ tin cậy thấp: 42%)</strong><span class=\"badge badge-warn\">Lỗi mô phỏng</span></div>" +
              "<p class=\"text-muted\" style=\"font-size:0.88rem;\">Lập luận tự luận có biểu thức chưa rõ ràng hoặc kết nối LLM tạm gián đoạn. Giảng viên có thể thử lại hoặc chuyển sang chấm thủ công.</p>" +
              "<div class=\"flex-row mt-16\">" +
                "<button type=\"button\" class=\"btn btn-primary btn-sm\" id=\"ai3-retry-btn\">Thử lại phân tích</button>" +
                "<button type=\"button\" class=\"btn btn-glass btn-sm\" id=\"ai3-manual-btn\">Chấm thủ công</button>" +
              "</div>" +
            "</div>";
          outputSlot.querySelector("#ai3-retry-btn").addEventListener("click", function () {
            document.getElementById("ai3-simulate-fail").checked = false;
            form.dispatchEvent(new Event("submit"));
          });
          outputSlot.querySelector("#ai3-manual-btn").addEventListener("click", function () {
            outputSlot.innerHTML = "";
            const manualInput = document.querySelector("[data-grade-score=\"" + subId + "\"]");
            if (manualInput) manualInput.focus();
          });
          return;
        }

        let totalCells = 0;
        let matchCells = 0;
        for (let r = 0; r < expMat.length; r += 1) {
          for (let c = 0; c < expMat[0].length; c += 1) {
            totalCells += 1;
            if (Math.abs(expMat[r][c] - stuMat[r][c]) <= 0.05) matchCells += 1;
          }
        }
        const cellAcc = matchCells / totalCells;
        const detExp = calcDet3(expMat);
        const detStu = calcDet3(stuMat);
        const detMatch = detExp !== null && detStu !== null && Math.abs(detExp - detStu) <= 0.1;

        const keywords = ["gauss", "định thức", "det", "hạng", "rank", "khả nghịch", "bậc thang", "trị riêng", "vector", "trực giao", "cơ sở"];
        const lowerEssay = essayRaw.toLowerCase();
        const hitKeywords = keywords.filter(function (k) { return lowerEssay.indexOf(k) !== -1; });
        const reasoningRatio = Math.min(1, hitKeywords.length / 3);

        const aiScore = Number(Math.min(10, Math.max(2, cellAcc * 6.5 + (detMatch ? 1.5 : 0.4) + reasoningRatio * 2.0)).toFixed(1));
        const mastery = aiScore >= 8.5 ? "Nắm vững bản chất & biến đổi chính xác" : aiScore >= 6.5 ? "Hiểu cơ bản, cần rèn độ chính xác phép tính" : "Chưa nắm chắc quy tắc biến đổi ma trận";
        const confidence = Math.round(78 + cellAcc * 18);
        const suggestedNote = "Mức độ hiểu: " + mastery + ". Khớp " + matchCells + "/" + totalCells + " phần tử ma trận" + (detMatch ? ", định thức chính xác." : ", cần kiểm tra lại định thức.");

        setPipelineStage("decision", false);
        outputSlot.innerHTML =
          "<div class=\"ai-result-card\">" +
            "<div class=\"flex-between mb-12\">" +
              "<div><span class=\"badge badge-success\">Kết quả AI-3 • Độ tin cậy " + confidence + "%</span><h4 class=\"mt-12\">Điểm đề xuất: " + aiScore + " / 10 — " + mastery + "</h4></div>" +
            "</div>" +
            "<ul class=\"ai-explain-list\">" +
              "<li><strong>So khớp phần tử ma trận:</strong> Đúng " + matchCells + "/" + totalCells + " ô (" + Math.round(cellAcc * 100) + "%).</li>" +
              "<li><strong>Kiểm tra bất biến định thức:</strong> " + (detExp !== null ? "det(đáp án) = " + detExp.toFixed(2) + " | det(bài làm) = " + detStu.toFixed(2) + (detMatch ? " (Khớp)" : " (Chênh lệch)") : "Ma trận không vuông 3×3, bỏ qua kiểm định det.") + "</li>" +
              "<li><strong>Đánh giá lập luận tự luận:</strong> Nhận diện " + hitKeywords.length + " khái niệm trọng tâm (" + (hitKeywords.join(", ") || "chưa nêu rõ thuật ngữ") + ").</li>" +
            "</ul>" +
            "<div class=\"grid-2 mb-16\" id=\"ai3-edit-fields\">" +
              "<div class=\"form-group\" style=\"margin-bottom:0;\"><label class=\"form-label\" for=\"ai3-final-score\">Điểm chốt (có thể chỉnh sửa)</label><input class=\"form-input\" id=\"ai3-final-score\" type=\"number\" step=\"0.1\" min=\"0\" max=\"10\" value=\"" + aiScore + "\"></div>" +
              "<div class=\"form-group\" style=\"margin-bottom:0;\"><label class=\"form-label\" for=\"ai3-final-note\">Nhận xét phản hồi (có thể chỉnh sửa)</label><input class=\"form-input\" id=\"ai3-final-note\" type=\"text\" value=\"" + suggestedNote + "\"></div>" +
            "</div>" +
            "<div class=\"flex-row\">" +
              "<button type=\"button\" class=\"btn btn-primary btn-sm\" id=\"ai3-accept-save\">Chấp nhận & Lưu điểm</button>" +
              "<button type=\"button\" class=\"btn btn-glass btn-sm\" id=\"ai3-edit-focus\">Chỉnh sửa trước khi lưu</button>" +
              "<button type=\"button\" class=\"btn btn-danger btn-sm\" id=\"ai3-reject-btn\">Từ chối gợi ý AI</button>" +
            "</div>" +
          "</div>";

        outputSlot.querySelector("#ai3-edit-focus").addEventListener("click", function () {
          document.getElementById("ai3-final-note").focus();
          window.LinearUI.toast("Giảng viên có thể chỉnh điểm và nhận xét rồi bấm Chấp nhận & Lưu điểm");
        });

        outputSlot.querySelector("#ai3-reject-btn").addEventListener("click", function () {
          setPipelineStage("input", false);
          outputSlot.innerHTML = "";
          window.LinearUI.toast("Đã từ chối gợi ý AI — chuyển sang chấm thủ công bên dưới");
          const manualInput = document.querySelector("[data-grade-score=\"" + subId + "\"]");
          if (manualInput) manualInput.focus();
        });

        outputSlot.querySelector("#ai3-accept-save").addEventListener("click", function () {
          const finalScore = Number(document.getElementById("ai3-final-score").value);
          const finalNote = document.getElementById("ai3-final-note").value.trim();
          const updated = window.LinearAPI.gradeSubmission(subId, finalScore, finalNote);
          if (updated) {
            window.LinearAPI.addNotification({
              id: "noti-" + Date.now(),
              title: user.name + " đã chấm bài tự luận " + updated.topicName,
              message: "Điểm chính thức: " + finalScore + "/10. Nhận xét: " + finalNote,
              targetRole: "student",
              date: new Date().toISOString().slice(0, 10),
              read: false
            });
          }
          setPipelineStage("save", false);
          window.LinearUI.toast("Đã lưu điểm AI-3 (" + finalScore + "/10) và gửi phản hồi cho sinh viên");
          if (typeof onSavedRefresh === "function") onSavedRefresh();
        });
      }, 420);
    });
  }

  function initTournamentPage() {
    const listEl = document.getElementById("tournament-list");
    const tourForm = document.getElementById("tournament-form");
    const notiForm = document.getElementById("broadcast-noti-form");
    if (!listEl || !tourForm) return;
    const user = window.LinearAuth.requireRole(["teacher", "admin"]);
    if (!user) return;

    const topicSel = document.getElementById("tour-topic");
    topicSel.innerHTML = window.LinearAPI.getTopics().map(function (t) {
      return "<option value=\"" + t.id + "\">" + t.name + "</option>";
    }).join("");

    function render() {
      const list = window.LinearAPI.getTournaments();
      listEl.innerHTML = list.map(function (t) {
        return "<div class=\"card mb-16\">" +
          "<div class=\"flex-between mb-12\">" +
            "<div><span class=\"badge badge-warn\">" + t.status + "</span><h3 class=\"mt-12\">" + t.title + "</h3></div>" +
            "<button type=\"button\" class=\"btn btn-danger btn-sm\" data-del-tour=\"" + t.id + "\">Xóa</button>" +
          "</div>" +
          "<p class=\"text-muted mb-12\">" + t.description + "</p>" +
          "<div class=\"text-soft\" style=\"font-size:0.84rem;\">" + t.grade + " • " + t.startDate + " đến " + t.endDate + " • " + t.participants + " sinh viên tham gia</div>" +
        "</div>";
      }).join("");

      listEl.querySelectorAll("[data-del-tour]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          window.LinearAPI.deleteTournament(btn.getAttribute("data-del-tour"));
          window.LinearUI.toast("Đã xóa đợt luyện tập");
          render();
        });
      });
    }

    tourForm.addEventListener("submit", function (e) {
      e.preventDefault();
      window.LinearAPI.saveTournament({
        id: "tour-" + Date.now(),
        title: document.getElementById("tour-title").value.trim(),
        topicId: topicSel.value,
        grade: document.getElementById("tour-grade").value.trim(),
        startDate: document.getElementById("tour-start").value,
        endDate: document.getElementById("tour-end").value,
        status: document.getElementById("tour-status").value,
        participants: 1,
        description: document.getElementById("tour-desc").value.trim()
      });
      tourForm.reset();
      window.LinearUI.toast("Đã tạo đợt luyện tập / đấu trường mới");
      render();
    });

    if (notiForm) {
      notiForm.addEventListener("submit", function (e) {
        e.preventDefault();
        window.LinearAPI.addNotification({
          id: "noti-" + Date.now(),
          title: document.getElementById("noti-title").value.trim(),
          message: document.getElementById("noti-body").value.trim(),
          targetRole: document.getElementById("noti-role").value,
          date: new Date().toISOString().slice(0, 10),
          read: false
        });
        notiForm.reset();
        window.LinearUI.toast("Đã phát thông báo tới lớp học");
      });
    }

    const examForm = document.getElementById("teacher-exam-form");
    const examListEl = document.getElementById("teacher-exam-list");
    const examTopicSel = document.getElementById("tex-topic");
    if (examForm && examListEl && examTopicSel) {
      examTopicSel.innerHTML = window.LinearAPI.getTopics().map(function (t) {
        return "<option value=\"" + t.id + "\">" + t.name + "</option>";
      }).join("");

      function renderCustomExams() {
        const customExams = window.LinearAPI.getExams();
        if (!customExams.length) {
          examListEl.innerHTML = "<p class=\"text-soft\" style=\"font-size:0.84rem;\">Hệ thống đã có sẵn 6 đề kiểm tra chuẩn. Đề mới do Giảng viên tạo sẽ xuất hiện tại đây và đồng bộ sang trang Kiểm tra của Sinh viên.</p>";
          return;
        }
        examListEl.innerHTML = customExams.map(function (ex) {
          return "<div class=\"glass-card mb-12 flex-between\">" +
            "<div><strong>" + ex.title + "</strong><div class=\"text-soft\" style=\"font-size:0.8rem;\">" + ex.level + " • " + ex.minutes + " phút • " + ex.questions.length + " câu hỏi</div></div>" +
            "<button type=\"button\" class=\"btn btn-danger btn-sm\" data-del-exam=\"" + ex.id + "\">Xóa đề</button>" +
          "</div>";
        }).join("");
        examListEl.querySelectorAll("[data-del-exam]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            window.LinearAPI.deleteExam(btn.getAttribute("data-del-exam"));
            window.LinearUI.toast("Đã xóa đề kiểm tra tùy chỉnh");
            renderCustomExams();
          });
        });
      }

      examForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const rawOpts = document.getElementById("tex-opts1").value.split(";").map(function (s) { return s.trim(); }).filter(Boolean);
        if (rawOpts.length < 2) {
          window.LinearUI.toast("Cần nhập ít nhất 2 phương án cách nhau bằng dấu chấm phẩy (;)");
          return;
        }
        const topic = window.LinearAPI.getTopicById(examTopicSel.value);
        window.LinearAPI.saveExam({
          id: "exam-custom-" + Date.now(),
          title: document.getElementById("tex-title").value.trim(),
          level: document.getElementById("tex-level").value,
          chapter: topic ? "Chương 0" + topic.order : "Tùy chỉnh",
          topicId: examTopicSel.value,
          minutes: Number(document.getElementById("tex-mins").value) || 10,
          questions: [
            {
              q: document.getElementById("tex-q1").value.trim(),
              opts: rawOpts,
              ans: 0,
              exp: document.getElementById("tex-exp1").value.trim()
            }
          ]
        });
        examForm.reset();
        window.LinearUI.toast("Đã xuất bản đề kiểm tra mới sang trang Sinh viên");
        renderCustomExams();
      });

      renderCustomExams();
    }

    render();
  }

  document.addEventListener("DOMContentLoaded", async function () {
    if (window.LinearAPI) {
      await window.LinearAPI.init();
    }
    initTeacherDashboard();
    initLessonPlanPage();
    initSimManagerPage();
    initGradingPage();
    initTournamentPage();
  });
})();
