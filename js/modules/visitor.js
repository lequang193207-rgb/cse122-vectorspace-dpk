(function () {
  function renderTopicCards(containerId, targetPage, filters) {
    const container = document.getElementById(containerId);
    if (!container || !window.LinearAPI) return;
    let topics = window.LinearAPI.getTopics();
    const prefix = window.LinearUI.getPrefix();
    const user = window.LinearAuth ? window.LinearAuth.getCurrentUser() : null;
    const dest = targetPage || (user && user.role === "student" ? prefix + "pages/student-lesson.html" : prefix + "pages/visitor-moves.html");

    if (filters) {
      const q = String(filters.query || "").trim().toLowerCase();
      const sem = filters.semester || "all";
      topics = topics.filter(function (t) {
        const topicSem = t.order <= 4 ? "HKI" : "HKII";
        const matchSem = sem === "all" || topicSem === sem;
        const matchText = !q || (t.name + " " + t.description + " " + t.shortName).toLowerCase().indexOf(q) !== -1;
        return matchSem && matchText;
      });
    }

    if (!topics.length) {
      container.innerHTML = "<div class=\"card\" style=\"grid-column:1/-1;\"><p class=\"text-soft\">Không tìm thấy khóa chuyên đề phù hợp với từ khóa đã nhập.</p></div>";
      return;
    }

    container.innerHTML = topics.map(function (t) {
      const bg = "linear-gradient(145deg, " + t.theme.bgStart + " 0%, " + t.theme.bgMid + " 52%, " + t.theme.bgEnd + " 100%)";
      const sims = window.LinearAPI.getSimulations(t.id);
      const semLabel = t.order <= 4 ? "HKI" : "HKII";
      return "<a class=\"topic-portal-card\" data-topic=\"" + encodeURIComponent(t.id) + "\" href=\"" + dest + "?topic=" + encodeURIComponent(t.id) + "\" style=\"background:" + bg + ";\">" +
        window.LinearUI.buildTopicSvg(t.id).replace("world-panorama-svg", "topic-card-svg") +
        "<div class=\"topic-portal-content\">" +
          "<div class=\"flex-between mb-12\">" +
            "<span class=\"badge\">Chương 0" + t.order + " • " + semLabel + "</span>" +
            "<span class=\"badge\">" + t.lessonsPerWeek + " tiết / tuần</span>" +
          "</div>" +
          "<h3 style=\"font-size:1.25rem;margin-bottom:8px;\">" + t.name + "</h3>" +
          "<p style=\"font-size:0.88rem;color:rgba(255,255,255,0.88);\">" + t.description + "</p>" +
        "</div>" +
        "<div class=\"topic-portal-footer\">" +
          "<span style=\"font-size:0.8rem;font-weight:600;\">" + sims.length + " mô phỏng 3D • " + t.weekLabel + "</span>" +
          "<span class=\"btn btn-glass btn-sm\">Khám phá ↗</span>" +
        "</div>" +
      "</a>";
    }).join("");
  }

  function initCourseFilters() {
    const searchEl = document.getElementById("course-search-input");
    const semEl = document.getElementById("course-semester-select");
    if (!searchEl || !semEl) return;
    function apply() {
      renderTopicCards("visitor-topics-grid", null, {
        query: searchEl.value,
        semester: semEl.value
      });
    }
    searchEl.addEventListener("input", apply);
    semEl.addEventListener("change", apply);
  }

  function initHomeStats() {
    const statHost = document.getElementById("home-stats-strip");
    if (!statHost || !window.LinearAPI) return;
    const topics = window.LinearAPI.getTopics();
    const sims = window.LinearAPI.getSimulations();
    const plans = window.LinearAPI.getLessonPlans();
    const tours = window.LinearAPI.getTournaments();
    statHost.innerHTML =
      "<div class=\"stat-box\"><div class=\"stat-value\">" + topics.length + "</div><div class=\"stat-label\">Chuyên đề Đại số tuyến tính</div></div>" +
      "<div class=\"stat-box\"><div class=\"stat-value\">" + sims.length + "</div><div class=\"stat-label\">Kịch bản mô phỏng 3D chuẩn</div></div>" +
      "<div class=\"stat-box\"><div class=\"stat-value\">2 tiết</div><div class=\"stat-label\">Định mức chuẩn mỗi tuần</div></div>" +
      "<div class=\"stat-box\"><div class=\"stat-value\">" + (plans.length + tours.length) + "</div><div class=\"stat-label\">Giáo án & Đợt luyện tập</div></div>";
  }

  function mountMathWorld(options) {
    const shell = document.getElementById(options.shellId);
    if (!shell || !window.LinearAPI) return null;
    const topics = window.LinearAPI.getTopics();
    let currentTopic = window.LinearAPI.getTopicById(window.LinearUI.getQueryParam("topic") || topics[0].id);
    let currentSims = window.LinearAPI.getSimulations(currentTopic.id);
    let currentSim = currentSims[0];
    let player = null;

    function applyShellTheme(topic) {
      shell.setAttribute("data-topic", topic.id);
      shell.style.setProperty("--world-bg-start", topic.theme.bgStart);
      shell.style.setProperty("--world-bg-mid", topic.theme.bgMid);
      shell.style.setProperty("--world-bg-end", topic.theme.bgEnd);
      shell.style.setProperty("--world-accent", topic.theme.accent);
      shell.style.setProperty("--world-accent-soft", topic.theme.accentSoft || "rgba(255,255,255,0.2)");
      const svgSlot = shell.querySelector("[data-world-svg]");
      if (svgSlot) {
        svgSlot.innerHTML = window.LinearUI.buildTopicSvg(topic.id);
      }
    }

    function updatePhaseUi(progress, phaseIdx, angleDeg) {
      const playhead = shell.querySelector("#sim-playhead");
      const range = shell.querySelector("#sim-scrubber");
      if (playhead) playhead.style.left = (progress * 100).toFixed(2) + "%";
      if (range && document.activeElement !== range) range.value = Math.round(progress * 1000);

      const angleBadge = shell.querySelector("#sim-angle-badge");
      if (angleBadge) {
        angleBadge.textContent = "Góc đo 3D: " + angleDeg + "°";
      }

      if (!currentSim || !currentSim.phases) return;
      const phase = currentSim.phases[phaseIdx] || currentSim.phases[0];
      const tagEl = shell.querySelector("#sim-sub-phase");
      const textEl = shell.querySelector("#sim-sub-text");
      const formulaEl = shell.querySelector("#sim-sub-formula");
      if (tagEl) tagEl.textContent = phase.name;
      if (textEl) textEl.textContent = phase.subtitle;
      if (formulaEl) formulaEl.textContent = phase.formulaNote || currentSim.formula;

      shell.querySelectorAll("[data-phase-card]").forEach(function (card, idx) {
        card.classList.toggle("active", idx === phaseIdx);
      });
    }

    function renderTopicContent() {
      currentSims = window.LinearAPI.getSimulations(currentTopic.id);
      currentSim = currentSims[0];
      applyShellTheme(currentTopic);

      const switcher = shell.querySelector("#topic-switcher-bar");
      if (switcher) {
        switcher.innerHTML = topics.map(function (t) {
          const cls = t.id === currentTopic.id ? "topic-pill active" : "topic-pill";
          return "<button type=\"button\" class=\"" + cls + "\" data-switch-topic=\"" + t.id + "\">" + t.order + ". " + t.shortName + "</button>";
        }).join("");
        switcher.querySelectorAll("[data-switch-topic]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            currentTopic = window.LinearAPI.getTopicById(btn.getAttribute("data-switch-topic"));
            const url = new URL(window.location.href);
            url.searchParams.set("topic", currentTopic.id);
            window.history.replaceState({}, "", url.toString());
            renderTopicContent();
            if (typeof options.onTopicChange === "function") {
              options.onTopicChange(currentTopic, currentSim);
            }
          });
        });
      }

      const titleEl = shell.querySelector("#world-topic-title");
      const descEl = shell.querySelector("#world-topic-desc");
      const metaEl = shell.querySelector("#world-topic-meta");
      if (titleEl) titleEl.textContent = currentTopic.name;
      if (descEl) descEl.textContent = currentTopic.description;
      if (metaEl) {
        const semLabel = currentTopic.order <= 4 ? "Học kỳ I" : "Học kỳ II";
        metaEl.innerHTML =
          "<span class=\"badge badge-accent\">Chuyên đề " + currentTopic.order + " / " + topics.length + "</span>" +
          "<span class=\"badge\">Định mức: " + currentTopic.lessonsPerWeek + " tiết / tuần</span>" +
          "<span class=\"badge\">" + currentTopic.weekLabel + " • " + semLabel + "</span>";
      }

      const simTabs = shell.querySelector("#sim-selector-tabs");
      if (simTabs) {
        simTabs.innerHTML = currentSims.map(function (s, idx) {
          return "<button type=\"button\" class=\"sim-tab-btn " + (idx === 0 ? "active" : "") + "\" data-sim-id=\"" + s.id + "\">" +
            "<strong>Mô phỏng " + (idx + 1) + ": " + s.title + "</strong>" +
            "<span>" + s.formula + " • " + s.difficulty + "</span>" +
          "</button>";
        }).join("");

        simTabs.querySelectorAll("[data-sim-id]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            const simId = btn.getAttribute("data-sim-id");
            currentSim = window.LinearAPI.getSimulationById(simId);
            simTabs.querySelectorAll("[data-sim-id]").forEach(function (b) {
              b.classList.toggle("active", b === btn);
            });
            renderPhaseCards();
            if (player) {
              player.setScenario(currentSim.scenarioKey);
              player.setPlaying(true);
              const playBtn = shell.querySelector("#sim-play-btn");
              if (playBtn) playBtn.textContent = "Tạm dừng";
            }
            if (typeof options.onSimChange === "function") {
              options.onSimChange(currentTopic, currentSim);
            }
          });
        });
      }

      const s1Title = shell.querySelector("#session1-title");
      const s1Summary = shell.querySelector("#session1-summary");
      const s1Concepts = shell.querySelector("#session1-concepts");
      const s2Title = shell.querySelector("#session2-title");
      const s2Summary = shell.querySelector("#session2-summary");
      if (s1Title && currentTopic.session1) s1Title.textContent = currentTopic.session1.title;
      if (s1Summary && currentTopic.session1) s1Summary.textContent = currentTopic.session1.summary;
      if (s1Concepts && currentTopic.session1) {
        s1Concepts.innerHTML = (currentTopic.session1.concepts || []).map(function (c) {
          return "<span class=\"badge\">" + c + "</span>";
        }).join("");
      }
      if (s2Title && currentTopic.session2) s2Title.textContent = currentTopic.session2.title;
      if (s2Summary && currentTopic.session2) s2Summary.textContent = currentTopic.session2.summary;

      renderPhaseCards();

      const canvasHost = shell.querySelector("#viewport-3d-canvas");
      if (canvasHost && window.LinearMotionPlayer && window.THREE) {
        try {
          if (!player) {
            player = new window.LinearMotionPlayer(canvasHost, {
              onProgress: updatePhaseUi
            });
          }
          player.applyTheme(currentTopic.theme);
          if (currentSim) {
            player.setScenario(currentSim.scenarioKey);
          }
        } catch (err) {
          canvasHost.innerHTML = "<div style=\"display:grid;place-items:center;height:100%;padding:24px;text-align:center;color:#e2e8f0;\"><div><strong>Trình duyệt chưa bật WebGL 3D</strong><p style=\"font-size:0.85rem;margin-top:8px;opacity:0.85;\">Bạn vẫn có thể xem đầy đủ phân tích 3 pha, chỉnh ma trận, giải Solver và làm bài tập Tiết 2 bên dưới.</p></div></div>";
        }
      }

      if (typeof options.onTopicChange === "function") {
        options.onTopicChange(currentTopic, currentSim);
      }
    }

    function renderPhaseCards() {
      const host = shell.querySelector("#phase-analysis-list");
      if (!host || !currentSim) return;
      host.innerHTML = currentSim.phases.map(function (ph, idx) {
        return "<div class=\"phase-card " + (idx === 0 ? "active" : "") + "\" data-phase-card=\"" + idx + "\">" +
          "<div class=\"phase-card-head\">" +
            "<strong><span class=\"phase-dot phase-dot-" + (idx + 1) + "\"></span>" + ph.name + "</strong>" +
            "<span class=\"badge\">" + Math.round(ph.start * 100) + "% - " + Math.round(ph.end * 100) + "%</span>" +
          "</div>" +
          "<p style=\"font-size:0.86rem;color:rgba(255,255,255,0.88);\">" + ph.subtitle + "</p>" +
          "<div class=\"mt-12\" style=\"font-family:Lexend,sans-serif;font-size:0.8rem;color:var(--world-accent);\">" + (ph.formulaNote || "") + "</div>" +
        "</div>";
      }).join("");

      host.querySelectorAll("[data-phase-card]").forEach(function (card) {
        card.addEventListener("click", function () {
          const idx = Number(card.getAttribute("data-phase-card"));
          const ph = currentSim.phases[idx];
          if (player && ph) {
            player.setProgress(ph.start + 0.05);
          }
        });
      });
    }

    function bindPlayerToolbar() {
      const playBtn = shell.querySelector("#sim-play-btn");
      if (playBtn) {
        playBtn.addEventListener("click", function () {
          if (!player) return;
          const next = !player.isPlaying;
          player.setPlaying(next);
          playBtn.textContent = next ? "Tạm dừng" : "Phát tiếp";
        });
      }

      const scrubber = shell.querySelector("#sim-scrubber");
      if (scrubber) {
        scrubber.addEventListener("input", function () {
          if (!player) return;
          player.setProgress(Number(scrubber.value) / 1000);
        });
      }

      shell.querySelectorAll("[data-speed]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          if (!player) return;
          const spd = Number(btn.getAttribute("data-speed"));
          player.setSpeed(spd);
          shell.querySelectorAll("[data-speed]").forEach(function (b) {
            b.classList.toggle("active", b === btn);
          });
        });
      });

      shell.querySelectorAll("[data-cam-preset]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          if (!player) return;
          player.setCameraPreset(btn.getAttribute("data-cam-preset"));
          shell.querySelectorAll("[data-cam-preset]").forEach(function (b) {
            b.classList.toggle("active", b === btn);
          });
        });
      });

      const arcBtn = shell.querySelector("#sim-angle-toggle");
      if (arcBtn) {
        arcBtn.addEventListener("click", function () {
          if (!player) return;
          const next = !player.showAngleArc;
          player.setAngleArcVisible(next);
          arcBtn.textContent = next ? "Vòng cung đo góc: Bật" : "Vòng cung đo góc: Tắt";
        });
      }
    }

    function bindLive3dEditor() {
      const editorHost = shell.querySelector("#live-3d-editor");
      if (!editorHost) return;
      const PRESETS = {
        identity: [1, 0, 0, 0, 1, 0, 0, 0, 1],
        rot45: [0.71, -0.71, 0, 0.71, 0.71, 0, 0, 0, 1],
        rot90: [0, -1, 0, 1, 0, 0, 0, 0, 1],
        shear: [1, 0.8, 0, 0, 1, 0.4, 0, 0, 1],
        reflect: [-1, 0, 0, 0, 1, 0, 0, 0, 1],
        scale: [1.5, 0, 0, 0, 1.5, 0, 0, 0, 1.5],
        project: [1, 0, 0, 0, 0, 0, 0, 0, 1],
        singular: [1, 1, 0, 0.5, 0.5, 0, 0.3, 0.3, 0]
      };

      editorHost.innerHTML =
        "<div class=\"flex-between mb-12\">" +
          "<strong style=\"font-size:0.9rem;\">Chỉnh Vector & Ma trận A trực tiếp</strong>" +
          "<button type=\"button\" id=\"live-3d-reset\" class=\"btn btn-glass btn-sm\">Mặc định</button>" +
        "</div>" +
        "<div class=\"live-editor-grid\">" +
          "<div>" +
            "<div style=\"font-size:0.78rem;opacity:0.85;\">Vector u = (x, y, z)</div>" +
            "<div class=\"vec-input-row mb-12\">" +
              "<input class=\"mini-num-input\" id=\"live-ux\" type=\"number\" step=\"0.2\" value=\"2.0\" aria-label=\"u x\">" +
              "<input class=\"mini-num-input\" id=\"live-uy\" type=\"number\" step=\"0.2\" value=\"1.0\" aria-label=\"u y\">" +
              "<input class=\"mini-num-input\" id=\"live-uz\" type=\"number\" step=\"0.2\" value=\"0.6\" aria-label=\"u z\">" +
            "</div>" +
            "<div style=\"font-size:0.78rem;opacity:0.85;\">Vector v = (x, y, z)</div>" +
            "<div class=\"vec-input-row\">" +
              "<input class=\"mini-num-input\" id=\"live-vx\" type=\"number\" step=\"0.2\" value=\"0.7\" aria-label=\"v x\">" +
              "<input class=\"mini-num-input\" id=\"live-vy\" type=\"number\" step=\"0.2\" value=\"2.0\" aria-label=\"v y\">" +
              "<input class=\"mini-num-input\" id=\"live-vz\" type=\"number\" step=\"0.2\" value=\"1.0\" aria-label=\"v z\">" +
            "</div>" +
          "</div>" +
          "<div>" +
            "<div style=\"font-size:0.78rem;opacity:0.85;\">Ma trận A (3×3) & Preset nhanh</div>" +
            "<div class=\"preset-chip-row\" style=\"justify-content:flex-start;margin:6px 0;\">" +
              "<button type=\"button\" class=\"preset-chip\" data-live-preset=\"identity\">I₃</button>" +
              "<button type=\"button\" class=\"preset-chip\" data-live-preset=\"rot45\">Xoay 45°</button>" +
              "<button type=\"button\" class=\"preset-chip\" data-live-preset=\"rot90\">Xoay 90°</button>" +
              "<button type=\"button\" class=\"preset-chip\" data-live-preset=\"shear\">Shear</button>" +
              "<button type=\"button\" class=\"preset-chip\" data-live-preset=\"reflect\">Phản xạ</button>" +
              "<button type=\"button\" class=\"preset-chip\" data-live-preset=\"scale\">1.5×</button>" +
              "<button type=\"button\" class=\"preset-chip\" data-live-preset=\"project\">Chiếu Oxz</button>" +
              "<button type=\"button\" class=\"preset-chip\" data-live-preset=\"singular\">det=0</button>" +
            "</div>" +
            "<div class=\"live-mat3-grid\">" +
              "<input class=\"mini-num-input live-m-cell\" type=\"number\" step=\"0.1\" value=\"1.5\">" +
              "<input class=\"mini-num-input live-m-cell\" type=\"number\" step=\"0.1\" value=\"0.4\">" +
              "<input class=\"mini-num-input live-m-cell\" type=\"number\" step=\"0.1\" value=\"0\">" +
              "<input class=\"mini-num-input live-m-cell\" type=\"number\" step=\"0.1\" value=\"0.2\">" +
              "<input class=\"mini-num-input live-m-cell\" type=\"number\" step=\"0.1\" value=\"1.3\">" +
              "<input class=\"mini-num-input live-m-cell\" type=\"number\" step=\"0.1\" value=\"0.2\">" +
              "<input class=\"mini-num-input live-m-cell\" type=\"number\" step=\"0.1\" value=\"0\">" +
              "<input class=\"mini-num-input live-m-cell\" type=\"number\" step=\"0.1\" value=\"0.1\">" +
              "<input class=\"mini-num-input live-m-cell\" type=\"number\" step=\"0.1\" value=\"1.1\">" +
            "</div>" +
          "</div>" +
          "<div class=\"live-readout-box\" id=\"live-3d-readout\"></div>" +
        "</div>";

      shell.querySelectorAll("[data-aside-tab]").forEach(function (tabBtn) {
        tabBtn.addEventListener("click", function () {
          const target = tabBtn.getAttribute("data-aside-tab");
          shell.querySelectorAll("[data-aside-tab]").forEach(function (b) {
            b.classList.toggle("active", b === tabBtn);
          });
          shell.querySelectorAll("[data-aside-pane]").forEach(function (pane) {
            pane.style.display = pane.getAttribute("data-aside-pane") === target ? "block" : "none";
          });
        });
      });

      function readAndApply(pushToPlayer) {
        const u = {
          x: Number(editorHost.querySelector("#live-ux").value) || 0,
          y: Number(editorHost.querySelector("#live-uy").value) || 0,
          z: Number(editorHost.querySelector("#live-uz").value) || 0
        };
        const v = {
          x: Number(editorHost.querySelector("#live-vx").value) || 0,
          y: Number(editorHost.querySelector("#live-vy").value) || 0,
          z: Number(editorHost.querySelector("#live-vz").value) || 0
        };
        const m = Array.from(editorHost.querySelectorAll(".live-m-cell")).map(function (el) {
          return Number(el.value) || 0;
        });
        const auX = m[0] * u.x + m[1] * u.y + m[2] * u.z;
        const auY = m[3] * u.x + m[4] * u.y + m[5] * u.z;
        const auZ = m[6] * u.x + m[7] * u.y + m[8] * u.z;
        const det = m[0] * (m[4] * m[8] - m[5] * m[7]) - m[1] * (m[3] * m[8] - m[5] * m[6]) + m[2] * (m[3] * m[7] - m[4] * m[6]);
        const orient = Math.abs(det) < 0.01 ? "Suy biến (det = 0): xẹp phẳng" : det > 0 ? "Định thức dương: giữ hướng" : "Định thức âm: đảo hướng";

        const readout = editorHost.querySelector("#live-3d-readout");
        if (readout) {
          readout.innerHTML =
            "<strong style=\"color:var(--world-accent);\">Kết quả tính toán tức thời</strong>" +
            "<div><strong>A·u</strong> = (" + auX.toFixed(2) + "; " + auY.toFixed(2) + "; " + auZ.toFixed(2) + ")</div>" +
            "<div><strong>u + v</strong> = (" + (u.x + v.x).toFixed(2) + "; " + (u.y + v.y).toFixed(2) + "; " + (u.z + v.z).toFixed(2) + ")</div>" +
            "<div><strong>det(A)</strong> = " + det.toFixed(2) + " • Thể tích: " + Math.abs(det).toFixed(2) + "</div>" +
            "<div style=\"font-size:0.8rem;opacity:0.88;\">" + orient + "</div>";
        }

        if (pushToPlayer && player) {
          player.setCustomParams({ u: u, v: v, matrix: m });
        }
      }

      editorHost.querySelectorAll("input").forEach(function (inp) {
        inp.addEventListener("input", function () {
          readAndApply(true);
        });
      });

      editorHost.querySelectorAll("[data-live-preset]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const vals = PRESETS[btn.getAttribute("data-live-preset")];
          if (!vals) return;
          const cells = editorHost.querySelectorAll(".live-m-cell");
          vals.forEach(function (val, idx) {
            if (cells[idx]) cells[idx].value = val;
          });
          readAndApply(true);
          window.LinearUI.toast("Đã áp dụng biến đổi 3D: " + btn.textContent);
        });
      });

      editorHost.querySelector("#live-3d-reset").addEventListener("click", function () {
        if (player) player.resetCustomParams();
        window.LinearUI.toast("Đã quay về kịch bản mô phỏng 3D mặc định");
      });

      readAndApply(false);
    }

    bindPlayerToolbar();
    bindLive3dEditor();
    renderTopicContent();

    return {
      getTopic: function () { return currentTopic; },
      getSim: function () { return currentSim; }
    };
  }

  window.LinearVisitor = {
    renderTopicCards: renderTopicCards,
    mountMathWorld: mountMathWorld
  };

  function renderLecturesSection() {
    const host = document.getElementById("dstt-lectures-section");
    if (!host || !window.LinearAPI || typeof window.LinearAPI.getLectures !== "function") return;
    const lectures = window.LinearAPI.getLectures();
    if (!lectures.length) return;

    const esc = window.LinearUI ? window.LinearUI.escapeHtml : function (s) { return String(s || ""); };
    const cardsHtml = lectures.map(function (lec) {
      const sectionsHtml = (lec.sections || []).map(function (sec) {
        const pts = (sec.points || []).map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("");
        const fms = (sec.formulas || []).map(function (f) { return "<code class=\"badge\" style=\"display:inline-block;margin:4px 6px 0 0;\">" + esc(f) + "</code>"; }).join("");
        const exs = (sec.examples || []).map(function (ex) { return "<p class=\"text-soft\" style=\"font-size:0.86rem;margin-top:6px;\"><strong>Ví dụ:</strong> " + esc(ex) + "</p>"; }).join("");
        return "<div class=\"mt-12\"><strong>" + esc(sec.heading) + "</strong>" +
          (pts ? "<ul style=\"margin:6px 0 0 18px;font-size:0.9rem;\">" + pts + "</ul>" : "") +
          (fms ? "<div class=\"mt-8\">" + fms + "</div>" : "") +
          exs + "</div>";
      }).join("");

      return "<details class=\"card mb-12\">" +
        "<summary style=\"cursor:pointer;list-style:none;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;\">" +
          "<div><span class=\"badge badge-accent\">Bài " + lec.order + "</span> <strong style=\"margin-left:8px;\">" + esc(lec.title) + "</strong></div>" +
          "<span class=\"text-soft\" style=\"font-size:0.85rem;\">" + esc(lec.hours || "") + "</span>" +
        "</summary>" +
        "<p class=\"text-soft mt-12\">" + esc(lec.summary) + "</p>" +
        sectionsHtml +
        "<div class=\"flex-row mt-12\">" +
          "<a class=\"btn btn-primary btn-sm\" href=\"vector-visual.html?topic=" + encodeURIComponent(lec.topicId || "vectors") + "\">Mở mô phỏng liên quan</a>" +
          "<a class=\"btn btn-glass btn-sm\" href=\"lesson-view.html?lecture=" + encodeURIComponent(lec.id) + "\">Mở trong trang Bài học</a>" +
        "</div>" +
      "</details>";
    }).join("");

    host.innerHTML =
      "<div class=\"section-head\">" +
        "<div>" +
          "<span class=\"badge mb-12\">Giáo trình đầy đủ • 45 tiết</span>" +
          "<h2 id=\"dstt-lectures-heading\" class=\"section-title\">13 Bài giảng Đại số tuyến tính</h2>" +
          "<p class=\"text-soft\">Bấm vào từng bài để xem tóm tắt lý thuyết, công thức trọng tâm và ví dụ minh họa.</p>" +
        "</div>" +
      "</div>" +
      cardsHtml;
  }

  document.addEventListener("DOMContentLoaded", async function () {
    if (window.LinearAPI) {
      await window.LinearAPI.init();
    }
    initHomeStats();
    renderTopicCards("home-topics-grid");
    renderTopicCards("visitor-topics-grid");
    renderLecturesSection();
    initCourseFilters();
    if (document.getElementById("visitor-world-shell")) {
      mountMathWorld({ shellId: "visitor-world-shell" });
    }
  });
})();
