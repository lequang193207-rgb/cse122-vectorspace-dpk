(function () {
  const SEASON_THEME_KEY = "sportcoach_season_theme";
  const SEASON_ENABLED_KEY = "sportcoach_season_enabled";

  const SEASON_META = {
    spring: {
      id: "spring",
      label: "Mùa Xuân",
      short: "Xuân",
      desc: "Cánh hoa đào hồng phớt 5 cánh xen hoa mai vàng xoay lật 3D."
    },
    summer: {
      id: "summer",
      label: "Mùa Hạ",
      short: "Hạ",
      desc: "Chùm tia nắng xuyên kèm đốm bokeh lấp lánh và lá xanh tươi mát."
    },
    autumn: {
      id: "autumn",
      label: "Mùa Thu",
      short: "Thu",
      desc: "Lá phong đỏ cam và lá vàng chao lượn rơi chậm rãi."
    },
    winter: {
      id: "winter",
      label: "Mùa Đông",
      short: "Đông",
      desc: "Bông tuyết tinh thể 6 cạnh chi tiết trong làn sương xanh băng giá."
    }
  };

  function getPrefix() {
    const path = window.location.pathname.replace(/\\/g, "/");
    return path.includes("/pages/") ? "../" : "";
  }

  function getSeasonTheme() {
    const saved = localStorage.getItem(SEASON_THEME_KEY);
    return SEASON_META[saved] ? saved : "winter";
  }

  function isSeasonEnabled() {
    const raw = localStorage.getItem(SEASON_ENABLED_KEY);
    return raw === null ? true : raw === "true";
  }

  function setSeasonTheme(theme) {
    if (!SEASON_META[theme]) return;
    localStorage.setItem(SEASON_THEME_KEY, theme);
    applySeasonBodyClass();
    SeasonEngine.rebuild();
    updateSeasonQuickButtons();
    window.dispatchEvent(new CustomEvent("vectorspace:seasonchange"));
  }

  function setSeasonEnabled(enabled) {
    localStorage.setItem(SEASON_ENABLED_KEY, enabled ? "true" : "false");
    applySeasonBodyClass();
    SeasonEngine.setEnabled(enabled);
    updateSeasonQuickButtons();
    window.dispatchEvent(new CustomEvent("vectorspace:seasonchange"));
  }

  function toggleSeasonEnabled() {
    setSeasonEnabled(!isSeasonEnabled());
  }

  function applySeasonBodyClass() {
    document.body.classList.remove("season-spring", "season-summer", "season-autumn", "season-winter");
    if (isSeasonEnabled()) {
      document.body.classList.add("season-" + getSeasonTheme());
    }
  }

  function updateSeasonQuickButtons() {
    const enabled = isSeasonEnabled();
    const meta = SEASON_META[getSeasonTheme()];
    document.querySelectorAll("[data-season-quick-toggle]").forEach(function (btn) {
      btn.classList.toggle("is-off", !enabled);
      btn.innerHTML =
        "<span>" + (enabled ? "✦" : "○") + "</span>" +
        "<span class=\"season-quick-label\">" + meta.label + ": " + (enabled ? "Bật" : "Tắt") + "</span>";
    });
  }

  const SeasonEngine = (function () {
    let canvas = null;
    let ctx = null;
    let particles = [];
    let rafId = null;
    let width = 0;
    let height = 0;
    let tick = 0;

    function ensureCanvas() {
      canvas = document.getElementById("season-particle-canvas");
      if (!canvas) {
        canvas = document.createElement("canvas");
        canvas.id = "season-particle-canvas";
        document.body.appendChild(canvas);
      }
      ctx = canvas.getContext("2d");
      resize();
    }

    function resize() {
      if (!canvas) return;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    }

    function createParticle(theme, randomY) {
      const depth = 0.45 + Math.random() * 0.95;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -30 - Math.random() * 80,
        depth: depth,
        size: (theme === "winter" ? 7 : 10) * depth + Math.random() * 5,
        vx: (Math.random() - 0.5) * 0.8 * depth,
        vy: (theme === "summer" ? 0.5 : 0.75 + Math.random() * 0.85) * depth,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.035,
        flip: Math.random() * Math.PI * 2,
        flipSpeed: 0.02 + Math.random() * 0.04,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 0.4 + Math.random() * 1.1,
        variant: Math.random() > 0.48 ? 1 : 0,
        alpha: 0.38 + depth * 0.42
      };
    }

    function rebuild() {
      ensureCanvas();
      const theme = getSeasonTheme();
      const count = theme === "winter" ? 58 : theme === "summer" ? 38 : 44;
      particles = [];
      for (let i = 0; i < count; i += 1) {
        particles.push(createParticle(theme, true));
      }
      if (isSeasonEnabled()) {
        start();
      } else {
        stop();
      }
    }

    function drawBlossom(p) {
      const isApricot = p.variant === 1;
      const petalColor = isApricot ? "#fde047" : "#f9a8d4";
      const edgeColor = isApricot ? "#f59e0b" : "#ec4899";
      const r = p.size * 0.55;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(Math.cos(p.flip), 0.75 + Math.sin(p.flip) * 0.25);
      ctx.globalAlpha = p.alpha;
      for (let i = 0; i < 5; i += 1) {
        ctx.save();
        ctx.rotate((Math.PI * 2 * i) / 5);
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.75, r * 0.42, r * 0.72, 0, 0, Math.PI * 2);
        ctx.fillStyle = petalColor;
        ctx.fill();
        ctx.strokeStyle = edgeColor;
        ctx.lineWidth = 0.6;
        ctx.stroke();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
      ctx.fillStyle = isApricot ? "#b45309" : "#fef08a";
      ctx.fill();
      ctx.restore();
    }

    function drawSummerBackdrop() {
      ctx.save();
      const grad = ctx.createRadialGradient(width * 0.88, -40, 20, width * 0.82, height * 0.25, width * 0.75);
      grad.addColorStop(0, "rgba(254, 240, 138, 0.22)");
      grad.addColorStop(0.5, "rgba(250, 204, 21, 0.06)");
      grad.addColorStop(1, "rgba(250, 204, 21, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
      for (let i = 0; i < 4; i += 1) {
        const sway = Math.sin(tick * 0.008 + i) * 35;
        ctx.beginPath();
        ctx.moveTo(width - 40 - i * 90, 0);
        ctx.lineTo(width - 130 - i * 90, 0);
        ctx.lineTo(width * 0.2 + i * 110 + sway, height);
        ctx.lineTo(width * 0.34 + i * 110 + sway, height);
        ctx.closePath();
        const beamGrad = ctx.createLinearGradient(width, 0, width * 0.3, height);
        beamGrad.addColorStop(0, "rgba(254, 249, 195, 0.09)");
        beamGrad.addColorStop(1, "rgba(254, 249, 195, 0)");
        ctx.fillStyle = beamGrad;
        ctx.fill();
      }
      ctx.restore();
    }

    function drawSummerParticle(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.globalAlpha = p.alpha;
      if (p.variant === 0) {
        const g = ctx.createRadialGradient(0, 0, 1, 0, 0, p.size * 1.4);
        g.addColorStop(0, "rgba(254, 249, 195, 0.85)");
        g.addColorStop(0.5, "rgba(250, 204, 21, 0.28)");
        g.addColorStop(1, "rgba(250, 204, 21, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 1.4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.rotate(p.rot);
        ctx.scale(Math.cos(p.flip), 1);
        ctx.beginPath();
        ctx.moveTo(0, -p.size * 0.85);
        ctx.quadraticCurveTo(p.size * 0.65, 0, 0, p.size * 0.85);
        ctx.quadraticCurveTo(-p.size * 0.65, 0, 0, -p.size * 0.85);
        ctx.fillStyle = "#4ade80";
        ctx.fill();
        ctx.strokeStyle = "#15803d";
        ctx.lineWidth = 0.7;
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawAutumnLeaf(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(Math.cos(p.flip), 0.78 + Math.sin(p.flip) * 0.22);
      ctx.globalAlpha = p.alpha;
      const s = p.size * 0.7;
      if (p.variant === 1) {
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(s * 0.28, -s * 0.35);
        ctx.lineTo(s * 0.95, -s * 0.45);
        ctx.lineTo(s * 0.5, s * 0.1);
        ctx.lineTo(s * 0.78, s * 0.68);
        ctx.lineTo(0, s * 0.42);
        ctx.lineTo(-s * 0.78, s * 0.68);
        ctx.lineTo(-s * 0.5, s * 0.1);
        ctx.lineTo(-s * 0.95, -s * 0.45);
        ctx.lineTo(-s * 0.28, -s * 0.35);
        ctx.closePath();
        ctx.fillStyle = "#ea580c";
        ctx.fill();
        ctx.strokeStyle = "#9a3412";
        ctx.lineWidth = 0.6;
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.quadraticCurveTo(s * 0.75, -s * 0.1, 0, s);
        ctx.quadraticCurveTo(-s * 0.75, -s * 0.1, 0, -s);
        ctx.fillStyle = "#eab308";
        ctx.fill();
        ctx.strokeStyle = "#a16207";
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawWinterMist() {
      const grad = ctx.createLinearGradient(0, height * 0.72, 0, height);
      grad.addColorStop(0, "rgba(186, 230, 253, 0)");
      grad.addColorStop(1, "rgba(186, 230, 253, 0.11)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, height * 0.72, width, height * 0.28);
    }

    function drawSnowflake(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.globalAlpha = p.alpha;
      if (p.variant === 0) {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.28, 0, Math.PI * 2);
        ctx.fillStyle = "#e0f2fe";
        ctx.fill();
      } else {
        ctx.rotate(p.rot);
        ctx.scale(0.85 + Math.cos(p.flip) * 0.15, 1);
        ctx.strokeStyle = "#e0f2fe";
        ctx.lineWidth = Math.max(1, p.depth * 1.1);
        const r = p.size * 0.68;
        for (let i = 0; i < 6; i += 1) {
          ctx.save();
          ctx.rotate((Math.PI * i) / 3);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, -r);
          ctx.moveTo(0, -r * 0.55);
          ctx.lineTo(r * 0.25, -r * 0.78);
          ctx.moveTo(0, -r * 0.55);
          ctx.lineTo(-r * 0.25, -r * 0.78);
          ctx.stroke();
          ctx.restore();
        }
      }
      ctx.restore();
    }

    function frame() {
      if (!isSeasonEnabled()) {
        ctx.clearRect(0, 0, width, height);
        rafId = null;
        return;
      }
      tick += 1;
      ctx.clearRect(0, 0, width, height);
      const theme = getSeasonTheme();
      if (theme === "summer") drawSummerBackdrop();
      if (theme === "winter") drawWinterMist();

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.x += p.vx + Math.sin(tick * 0.015 + p.swayPhase) * p.swayAmp * 0.45;
        p.y += p.vy;
        p.rot += p.rotSpeed;
        p.flip += p.flipSpeed;

        if (p.y > height + 40) {
          particles[i] = createParticle(theme, false);
        } else if (p.x < -50) {
          p.x = width + 40;
        } else if (p.x > width + 50) {
          p.x = -40;
        }

        if (theme === "spring") drawBlossom(p);
        else if (theme === "summer") drawSummerParticle(p);
        else if (theme === "autumn") drawAutumnLeaf(p);
        else drawSnowflake(p);
      }

      rafId = window.requestAnimationFrame(frame);
    }

    function start() {
      ensureCanvas();
      if (!rafId) {
        rafId = window.requestAnimationFrame(frame);
      }
    }

    function stop() {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (ctx) {
        ctx.clearRect(0, 0, width, height);
      }
    }

    function setEnabled(enabled) {
      if (enabled) start();
      else stop();
    }

    window.addEventListener("resize", resize);

    return {
      rebuild: rebuild,
      setEnabled: setEnabled
    };
  })();

  function buildTopicSvg(topicId) {
    if (topicId === "vectors") {
      return "<svg class=\"world-panorama-svg\" viewBox=\"0 0 1200 520\" preserveAspectRatio=\"none\" xmlns=\"http://www.w3.org/2000/svg\">" +
        "<defs><pattern id=\"vecGrid\" width=\"48\" height=\"48\" patternUnits=\"userSpaceOnUse\"><path d=\"M 48 0 L 0 0 0 48\" fill=\"none\" stroke=\"#a7f3d0\" stroke-width=\"0.7\"/></pattern></defs>" +
        "<rect width=\"1200\" height=\"520\" fill=\"url(#vecGrid)\" opacity=\"0.35\"/>" +
        "<line x1=\"100\" y1=\"420\" x2=\"1080\" y2=\"420\" stroke=\"#6ee7b7\" stroke-width=\"2\"/>" +
        "<line x1=\"220\" y1=\"480\" x2=\"220\" y2=\"40\" stroke=\"#6ee7b7\" stroke-width=\"2\"/>" +
        "<polygon points=\"220,420 520,320 680,150 380,250\" fill=\"rgba(52,211,153,0.16)\" stroke=\"#34d399\" stroke-width=\"2\" stroke-dasharray=\"8 6\"/>" +
        "<line x1=\"220\" y1=\"420\" x2=\"520\" y2=\"320\" stroke=\"#ffffff\" stroke-width=\"3.5\"/>" +
        "<line x1=\"220\" y1=\"420\" x2=\"380\" y2=\"250\" stroke=\"#6ee7b7\" stroke-width=\"3.5\"/>" +
        "<line x1=\"220\" y1=\"420\" x2=\"680\" y2=\"150\" stroke=\"#fde047\" stroke-width=\"4\"/>" +
        "<circle cx=\"680\" cy=\"150\" r=\"7\" fill=\"#fde047\"/>" +
        "</svg>";
    }
    if (topicId === "matrices") {
      return "<svg class=\"world-panorama-svg\" viewBox=\"0 0 1200 520\" preserveAspectRatio=\"none\" xmlns=\"http://www.w3.org/2000/svg\">" +
        "<g stroke=\"#86efac\" stroke-width=\"1.2\" fill=\"none\" opacity=\"0.55\">" +
        "<rect x=\"120\" y=\"80\" width=\"220\" height=\"220\" rx=\"16\"/>" +
        "<line x1=\"193\" y1=\"80\" x2=\"193\" y2=\"300\"/><line x1=\"266\" y1=\"80\" x2=\"266\" y2=\"300\"/>" +
        "<line x1=\"120\" y1=\"153\" x2=\"340\" y2=\"153\"/><line x1=\"120\" y1=\"226\" x2=\"340\" y2=\"226\"/>" +
        "<rect x=\"840\" y=\"120\" width=\"240\" height=\"240\" rx=\"16\"/>" +
        "<line x1=\"920\" y1=\"120\" x2=\"920\" y2=\"360\"/><line x1=\"1000\" y1=\"120\" x2=\"1000\" y2=\"360\"/>" +
        "<line x1=\"840\" y1=\"200\" x2=\"1080\" y2=\"200\"/><line x1=\"840\" y1=\"280\" x2=\"1080\" y2=\"280\"/>" +
        "<path d=\"M340 153 C 520 153, 640 200, 840 200\" stroke=\"#4ade80\" stroke-width=\"2.6\" stroke-dasharray=\"7 5\"/>" +
        "<path d=\"M340 226 C 540 260, 680 280, 840 280\" stroke=\"#bbf7d0\" stroke-width=\"2\"/>" +
        "</g></svg>";
    }
    if (topicId === "determinants") {
      return "<svg class=\"world-panorama-svg\" viewBox=\"0 0 1200 520\" preserveAspectRatio=\"none\" xmlns=\"http://www.w3.org/2000/svg\">" +
        "<g fill=\"none\" stroke=\"#fdba74\" stroke-width=\"2\">" +
        "<polygon points=\"220,380 420,340 520,210 320,250\" fill=\"rgba(251,146,60,0.14)\"/>" +
        "<polygon points=\"320,250 520,210 520,90 320,130\" fill=\"rgba(251,146,60,0.22)\"/>" +
        "<polygon points=\"220,380 320,250 320,130 220,260\" fill=\"rgba(234,88,12,0.24)\"/>" +
        "<polygon points=\"760,400 1030,360 1110,160 840,200\" stroke-dasharray=\"8 6\" fill=\"rgba(253,186,116,0.12)\"/>" +
        "</g></svg>";
    }
    if (topicId === "linear-systems") {
      return "<svg class=\"world-panorama-svg\" viewBox=\"0 0 1200 520\" preserveAspectRatio=\"none\" xmlns=\"http://www.w3.org/2000/svg\">" +
        "<polygon points=\"120,420 560,120 960,210 520,480\" fill=\"rgba(56,189,248,0.16)\" stroke=\"#7dd3fc\" stroke-width=\"2\"/>" +
        "<polygon points=\"260,100 840,110 1040,420 460,410\" fill=\"rgba(245,158,11,0.15)\" stroke=\"#fbbf24\" stroke-width=\"2\"/>" +
        "<line x1=\"340\" y1=\"470\" x2=\"890\" y2=\"90\" stroke=\"#fde047\" stroke-width=\"3.5\" stroke-dasharray=\"10 6\"/>" +
        "<circle cx=\"615\" cy=\"280\" r=\"10\" fill=\"#f59e0b\"/>" +
        "</svg>";
    }
    if (topicId === "subspaces") {
      return "<svg class=\"world-panorama-svg\" viewBox=\"0 0 1200 520\" preserveAspectRatio=\"none\" xmlns=\"http://www.w3.org/2000/svg\">" +
        "<g stroke=\"#fca5a5\" stroke-width=\"1.8\" opacity=\"0.7\">" +
        "<line x1=\"80\" y1=\"460\" x2=\"1120\" y2=\"120\"/><line x1=\"80\" y1=\"400\" x2=\"1120\" y2=\"60\"/>" +
        "<line x1=\"80\" y1=\"500\" x2=\"1120\" y2=\"180\"/><line x1=\"240\" y1=\"480\" x2=\"760\" y2=\"60\"/>" +
        "<line x1=\"460\" y1=\"480\" x2=\"980\" y2=\"60\"/>" +
        "</g></svg>";
    }
    if (topicId === "linear-maps") {
      return "<svg class=\"world-panorama-svg\" viewBox=\"0 0 1200 520\" preserveAspectRatio=\"none\" xmlns=\"http://www.w3.org/2000/svg\">" +
        "<g fill=\"none\" stroke=\"#fde047\" stroke-width=\"1.8\">" +
        "<ellipse cx=\"600\" cy=\"260\" rx=\"380\" ry=\"145\" transform=\"rotate(-12 600 260)\" opacity=\"0.65\"/>" +
        "<ellipse cx=\"600\" cy=\"260\" rx=\"260\" ry=\"100\" transform=\"rotate(-12 600 260)\" opacity=\"0.45\"/>" +
        "<path d=\"M80 320 Q 600 120 1120 260\" stroke=\"#5eead4\" stroke-width=\"2.2\"/>" +
        "<path d=\"M80 220 Q 600 390 1120 150\" stroke=\"#5eead4\" stroke-width=\"2.2\"/>" +
        "</g></svg>";
    }
    return "<svg class=\"world-panorama-svg\" viewBox=\"0 0 1200 520\" preserveAspectRatio=\"none\" xmlns=\"http://www.w3.org/2000/svg\">" +
      "<g fill=\"none\">" +
      "<path d=\"M0 320 Q 150 180 300 320 T 600 320 T 900 320 T 1200 320\" stroke=\"#f9a8d4\" stroke-width=\"2.4\"/>" +
      "<path d=\"M0 240 Q 200 110 400 240 T 800 240 T 1200 240\" stroke=\"#c4b5fd\" stroke-width=\"2\" opacity=\"0.7\"/>" +
      "<line x1=\"180\" y1=\"460\" x2=\"1040\" y2=\"70\" stroke=\"#fde047\" stroke-width=\"3.5\" stroke-dasharray=\"9 6\"/>" +
      "<circle cx=\"610\" cy=\"265\" r=\"9\" fill=\"#f472b6\"/>" +
      "</g></svg>";
  }

  function buildLabMapSvg(topic) {
    const map = topic.labMap || { rangeX: [-5, 5], rangeY: [-5, 5], rangeZ: [-5, 5], gridStep: 1, tools: [] };
    const accent = (topic.theme && topic.theme.accent) || "#34d399";
    const xMin = map.rangeX[0];
    const xMax = map.rangeX[1];
    const yMin = map.rangeY[0];
    const yMax = map.rangeY[1];
    const zMin = map.rangeZ[0];
    const zMax = map.rangeZ[1];
    let gridLines = "";
    for (let i = 1; i <= 7; i += 1) {
      const x = 40 + i * 48;
      gridLines += "<line x1=\"" + x + "\" y1=\"25\" x2=\"" + x + "\" y2=\"215\" stroke=\"rgba(255,255,255,0.12)\" stroke-width=\"1\"/>";
    }
    for (let j = 1; j <= 4; j += 1) {
      const y = 25 + j * 38;
      gridLines += "<line x1=\"40\" y1=\"" + y + "\" x2=\"420\" y2=\"" + y + "\" stroke=\"rgba(255,255,255,0.12)\" stroke-width=\"1\"/>";
    }
    return "<svg viewBox=\"0 0 460 240\" width=\"100%\" xmlns=\"http://www.w3.org/2000/svg\">" +
      "<rect x=\"0\" y=\"0\" width=\"460\" height=\"240\" rx=\"14\" fill=\"rgba(6,14,24,0.72)\"/>" +
      gridLines +
      "<line x1=\"40\" y1=\"120\" x2=\"420\" y2=\"120\" stroke=\"" + accent + "\" stroke-width=\"2\"/>" +
      "<line x1=\"230\" y1=\"20\" x2=\"230\" y2=\"220\" stroke=\"" + accent + "\" stroke-width=\"2\"/>" +
      "<line x1=\"150\" y1=\"200\" x2=\"310\" y2=\"40\" stroke=\"rgba(255,255,255,0.45)\" stroke-width=\"1.6\" stroke-dasharray=\"5 4\"/>" +
      "<circle cx=\"230\" cy=\"120\" r=\"5\" fill=\"#ffffff\"/>" +
      "<circle cx=\"310\" cy=\"75\" r=\"6\" fill=\"" + accent + "\"/>" +
      "<line x1=\"230\" y1=\"120\" x2=\"310\" y2=\"75\" stroke=\"#ffffff\" stroke-width=\"2.4\"/>" +
      "<text x=\"424\" y=\"124\" fill=\"#e2e8f0\" font-size=\"11\" font-family=\"Lexend\">X [" + xMin + ".." + xMax + "]</text>" +
      "<text x=\"236\" y=\"32\" fill=\"#e2e8f0\" font-size=\"11\" font-family=\"Lexend\">Y [" + yMin + ".." + yMax + "]</text>" +
      "<text x=\"316\" y=\"48\" fill=\"#cbd5e1\" font-size=\"10\" font-family=\"Lexend\">Z [" + zMin + ".." + zMax + "]</text>" +
      "<text x=\"18\" y=\"230\" fill=\"#94a3b8\" font-size=\"10\" font-family=\"Be Vietnam Pro\">Bước lưới: " + map.gridStep + " đơn vị • " + topic.lessonsPerWeek + " tiết/tuần</text>" +
      "</svg>";
  }

  function renderHeaderFooter() {
    const headerHost = document.getElementById("app-header");
    const footerHost = document.getElementById("app-footer");
    const prefix = getPrefix();
    const user = window.LinearAuth ? window.LinearAuth.getCurrentUser() : null;
    const currentFile = window.location.pathname.replace(/\\/g, "/").split("/").pop() || "index.html";

    const review = { label: "Ôn tập", href: prefix + "pages/review.html", file: "review.html" };
    let navItems = [
      { label: "Trang chủ", href: prefix + "index.html", file: "index.html" },
      { label: "7 Chuyên đề", href: prefix + "pages/courses.html", file: "courses.html" },
      { label: "Mô phỏng 3D", href: prefix + "pages/vector-visual.html", file: "vector-visual.html" }
    ];

    if (user && user.role === "student") {
      navItems = [
        { label: "Bảng học tập", href: prefix + "pages/student-dashboard.html", file: "student-dashboard.html" },
        { label: "Bài học", href: prefix + "pages/lesson-view.html", file: "lesson-view.html" },
        { label: "Phòng Lab 3D", href: prefix + "pages/student-lesson.html", file: "student-lesson.html" },
        { label: "Kiểm tra kiến thức", href: prefix + "pages/student-exam.html", file: "student-exam.html" },
        { label: "Tiến độ", href: prefix + "pages/my-progress.html", file: "my-progress.html" },
        { label: "Flashcards", href: prefix + "pages/flashcards.html", file: "flashcards.html" },
        { label: "Nhật ký luyện", href: prefix + "pages/student-training-log.html", file: "student-training-log.html" },
        { label: "Thông báo", href: prefix + "pages/notifications.html", file: "notifications.html" }
      ];
    } else if (user && user.role === "teacher") {
      navItems = [
        { label: "Tổng quan GV", href: prefix + "pages/teacher-dashboard.html", file: "teacher-dashboard.html" },
        { label: "Soạn bài", href: prefix + "pages/lesson-editor.html", file: "lesson-editor.html" },
        { label: "Giao bài", href: prefix + "pages/assignment-manager.html", file: "assignment-manager.html" },
        { label: "Kịch bản 3D", href: prefix + "pages/teacher-move-video.html", file: "teacher-move-video.html" },
        { label: "Chấm điểm", href: prefix + "pages/grading.html", file: "grading.html" },
        { label: "Thống kê", href: prefix + "pages/class-stats.html", file: "class-stats.html" },
        { label: "Đấu trường", href: prefix + "pages/teacher-tournament.html", file: "teacher-tournament.html" },
        { label: "Cài đặt", href: prefix + "pages/settings.html", file: "settings.html" }
      ];
    } else if (user && user.role === "admin") {
      navItems = [
        { label: "Điều hành", href: prefix + "pages/admin-dashboard.html", file: "admin-dashboard.html" },
        { label: "Tài khoản", href: prefix + "pages/admin-users.html", file: "admin-users.html" },
        { label: "Khóa học", href: prefix + "pages/admin-courses.html", file: "admin-courses.html" },
        { label: "Chuyên đề & Lab", href: prefix + "pages/admin-sport-config.html", file: "admin-sport-config.html" },
        { label: "Chấm bài", href: prefix + "pages/grading.html", file: "grading.html" },
        { label: "Soạn bài", href: prefix + "pages/lesson-editor.html", file: "lesson-editor.html" },
        { label: "Giao bài", href: prefix + "pages/assignment-manager.html", file: "assignment-manager.html" },
        { label: "Mô phỏng 3D", href: prefix + "pages/vector-visual.html", file: "vector-visual.html" },
        { label: "Cài đặt", href: prefix + "pages/settings.html", file: "settings.html" }
      ];
    }

    if (headerHost) {
      const normCurrent = currentFile.replace(/\.html$/i, "");
      const navLink = function (item) {
        const active = normCurrent === item.file.replace(/\.html$/i, "") && (!item.hash || item.hash === window.location.hash);
        return "<a class=\"nav-link" + (active ? " active" : "") + "\" href=\"" + item.href + "\"" + (active && !item.hash ? " aria-current=\"page\"" : "") + ">" + item.label + "</a>";
      };
      let primary = [...navItems, review];
      let secondary = [];
      if (user?.role === "student") {
        const [home, lesson, lab, exam, progress, ...more] = navItems;
        primary = [home, { ...lesson, label: "Giáo trình" }, review];
        secondary = [progress, { label: "Luyện ma trận", href: prefix + "pages/matrix-practice.html#lab-matrix-board", file: "matrix-practice.html" }, lab, exam, ...more];
      } else if (user?.role === "teacher") {
        primary = navItems.filter(item => ["teacher-dashboard.html", "lesson-editor.html", "assignment-manager.html", "grading.html"].includes(item.file));
        secondary = [...navItems.filter(item => !primary.includes(item)), review];
      } else if (user?.role === "admin") {
        primary = navItems.slice(0, 4);
        secondary = [...navItems.slice(4), review];
      }
      const navHtml = primary.map(navLink).join("") + (secondary.length
        ? "<details class=\"nav-more\"><summary class=\"nav-link" + (secondary.some(item => normCurrent === item.file.replace(/\.html$/i, "")) ? " active" : "") + "\">Khác <span aria-hidden=\"true\">▾</span></summary><div class=\"nav-popover\">" +
          secondary.map(navLink).join("") + "</div></details>"
        : "");

      const accountHtml = user
        ? "<a class=\"user-chip\" href=\"" + prefix + "pages/profile.html\">" +
            "<span class=\"user-avatar\">" + escapeHtml(user.avatar || "VS") + "</span>" +
            "<span class=\"user-chip-name\">" + escapeHtml(user.name) + "</span>" +
          "</a>" +
          "<button type=\"button\" class=\"btn btn-glass btn-sm\" id=\"header-logout-btn\">Đăng xuất</button>"
        : "<a class=\"btn btn-primary btn-sm\" href=\"" + prefix + "pages/login.html\">Đăng nhập</a>";

      headerHost.className = "site-header";
      headerHost.innerHTML =
        "<div class=\"header-inner\">" +
          "<a class=\"brand-link\" href=\"" + prefix + "index.html\">" +
            "<span class=\"brand-mark\">VS</span>" +
            "<span>VectorSpace<span class=\"brand-sub\">Hệ thống hỗ trợ giảng dạy & học tập Đại số tuyến tính</span></span>" +
          "</a>" +
          "<nav class=\"main-nav\" id=\"main-nav-menu\">" + navHtml + "</nav>" +
          "<div class=\"header-actions\">" +
            "<button type=\"button\" class=\"season-quick-btn\" data-season-quick-toggle title=\"Bật hoặc tắt hiệu ứng 4 mùa\"></button>" +
            accountHtml +
            "<button type=\"button\" class=\"menu-toggle-btn\" id=\"mobile-menu-toggle\" aria-label=\"Mở thực đơn\" aria-controls=\"main-nav-menu\" aria-expanded=\"false\">☰</button>" +
          "</div>" +
        "</div>";

      const quickBtn = headerHost.querySelector("[data-season-quick-toggle]");
      if (quickBtn) {
        quickBtn.addEventListener("click", function () {
          toggleSeasonEnabled();
          toast(isSeasonEnabled() ? "Đã bật hiệu ứng " + SEASON_META[getSeasonTheme()].label : "Đã tắt hiệu ứng 4 mùa");
        });
      }

      const logoutBtn = headerHost.querySelector("#header-logout-btn");
      if (logoutBtn && window.LinearAuth) {
        logoutBtn.addEventListener("click", function () {
          window.LinearAuth.logout();
          window.location.href = prefix + "pages/login.html";
        });
      }

      const menuBtn = headerHost.querySelector("#mobile-menu-toggle");
      const navEl = headerHost.querySelector("#main-nav-menu");
      if (menuBtn && navEl) {
        menuBtn.addEventListener("click", function () {
          const opened = navEl.classList.toggle("is-open");
          menuBtn.setAttribute("aria-expanded", String(opened));
        });
      }
      const moreEl = headerHost.querySelector('.nav-more');
      if (moreEl) {
        document.addEventListener('click', event => { if (!moreEl.contains(event.target)) moreEl.open = false; });
        moreEl.addEventListener('keydown', event => {
          if (event.key !== 'Escape' || !moreEl.open) return;
          moreEl.open = false;
          moreEl.querySelector('summary').focus();
        });
        moreEl.querySelectorAll('a').forEach(link => link.addEventListener('click', () => { moreEl.open = false; }));
      }
      updateSeasonQuickButtons();
    }

    if (footerHost) {
      footerHost.className = "site-footer";
      footerHost.innerHTML =
        "<div><strong>VectorSpace</strong> — Hệ thống hỗ trợ giảng dạy và học tập môn Đại số tuyến tính (Định mức chuẩn 2 tiết / tuần)</div>" +
        "<div class=\"mt-12\">Dữ liệu chỉ lưu trong trình duyệt</div>";
    }
  }

  function renderSeasonControls(container) {
    if (!container) return;
    function paint() {
      const activeTheme = getSeasonTheme();
      const enabled = isSeasonEnabled();
      const cardsHtml = Object.keys(SEASON_META).map(function (key) {
        const item = SEASON_META[key];
        const cls = activeTheme === key ? "season-card active" : "season-card";
        return "<button type=\"button\" class=\"" + cls + "\" data-pick-season=\"" + key + "\">" +
          "<div class=\"season-swatch swatch-" + key + "\"></div>" +
          "<h4>" + item.label + "</h4>" +
          "<p class=\"text-soft\" style=\"font-size:0.82rem;margin-top:6px;\">" + item.desc + "</p>" +
        "</button>";
      }).join("");

      container.innerHTML =
        "<div class=\"flex-between mb-16\">" +
          "<div><h3>Hiệu ứng Đồ họa 4 Mùa</h3><p class=\"text-soft\" style=\"font-size:0.88rem;\">Tự động lưu vào localStorage và đồng bộ trên mọi trang VectorSpace.</p></div>" +
          "<label class=\"toggle-switch\"><input type=\"checkbox\" id=\"season-enable-checkbox\" " + (enabled ? "checked" : "") + "><span>" + (enabled ? "Đang bật hiệu ứng" : "Đang tắt hiệu ứng") + "</span></label>" +
        "</div>" +
        "<div class=\"season-picker-grid\">" + cardsHtml + "</div>";

      container.querySelectorAll("[data-pick-season]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const picked = btn.getAttribute("data-pick-season");
          setSeasonTheme(picked);
          if (!isSeasonEnabled()) setSeasonEnabled(true);
          paint();
          toast("Đã chuyển sang không gian " + SEASON_META[picked].label);
        });
      });

      const chk = container.querySelector("#season-enable-checkbox");
      if (chk) {
        chk.addEventListener("change", function () {
          setSeasonEnabled(chk.checked);
          paint();
          toast(chk.checked ? "Đã bật hiệu ứng 4 mùa" : "Đã tắt hiệu ứng 4 mùa");
        });
      }
    }
    paint();
    window.addEventListener("vectorspace:seasonchange", paint);
  }

  function toast(message) {
    let stack = document.getElementById("toast-stack");
    if (!stack) {
      stack = document.createElement("div");
      stack.id = "toast-stack";
      stack.className = "toast-stack";
      document.body.appendChild(stack);
    }
    const item = document.createElement("div");
    item.className = "toast-item";
    item.textContent = message;
    stack.appendChild(item);
    setTimeout(function () {
      item.remove();
    }, 3200);
  }

  function getQueryParam(key) {
    const params = new URLSearchParams(window.location.search);
    return params.get(key);
  }

  function formatDuration(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0");
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  const TUTOR_PROMPTS = [
    {
      id: "vectors",
      label: "Cộng vector & Chiếu",
      question: "Mình nên bắt đầu từ đâu khi cộng hai vector và chiếu lên mặt phẳng?",
      hints: [
        "Gợi ý 1/3: Biểu diễn hai vector u = (u₁, u₂, u₃) và v = (v₁, v₂, v₃) cùng xuất phát từ gốc tọa độ O.",
        "Gợi ý 2/3: Cộng từng thành phần tương ứng để ra đường chéo hình bình hành w = u + v.",
        "Gợi ý 3/3: Để chiếu v lên mặt phẳng có pháp tuyến n, chỉ cần trừ đi thành phần song song với n: proj(v) = v − ((v·n)/|n|²)·n."
      ],
      discoveryTitle: "Góc khám phá: Điều gì xảy ra khi v = −u?",
      discoveryText: "Khi v ngược hướng và cùng độ dài với u, hình bình hành co về đoạn thẳng và tổng u + v trở về đúng gốc tọa độ 0. Thử đổi thứ tự u + v và v + u để kiểm chứng tính giao hoán."
    },
    {
      id: "matrices",
      label: "Nhân ma trận 3×3",
      question: "Vì sao nhìn các cột của ma trận A là hiểu ngay phép biến đổi không gian?",
      hints: [
        "Gợi ý 1/3: Mọi vector (x, y, z) đều viết được dưới dạng x·e₁ + y·e₂ + z·e₃.",
        "Gợi ý 2/3: Do tính tuyến tính, A·(x, y, z) = x·A(e₁) + y·A(e₂) + z·A(e₃).",
        "Gợi ý 3/3: Ảnh của e₁, e₂, e₃ chính là 3 cột của ma trận A — biết 3 cột là biết toàn bộ lưới không gian đi đâu."
      ],
      discoveryTitle: "Góc khám phá: Thử phép xoay 90° so với Trượt Shear",
      discoveryText: "Phép xoay giữ nguyên góc vuông và độ dài cạnh, còn phép trượt Shear giữ nguyên thể tích nhưng làm nghiêng toàn bộ lưới tọa độ."
    },
    {
      id: "determinants",
      label: "Định thức & Thể tích",
      question: "Làm sao hiểu định thức det(A) bằng trực giác hình học 3D?",
      hints: [
        "Gợi ý 1/3: Xem 3 cột của ma trận A là 3 cạnh xuất phát từ gốc O tạo thành một hình hộp 3D.",
        "Gợi ý 2/3: Giá trị tuyệt đối |det(A)| chính là thể tích của hình hộp đó so với khối lập phương đơn vị.",
        "Gợi ý 3/3: Nếu det(A) = 0, ba cạnh bị đồng phẳng làm khối hộp xẹp thành mặt phẳng (thể tích 0) nên A không khả nghịch."
      ],
      discoveryTitle: "Góc khám phá: Ép phẳng không gian (det = 0)",
      discoveryText: "Chọn preset 'Suy biến det=0' ở bảng ma trận bên dưới và chạy Khử Gauss từng bước để thấy ngay một hàng bị triệt tiêu toàn bộ thành 0."
    },
    {
      id: "linear-systems",
      label: "Khử Gauss & Hệ PTTT",
      question: "Mình hay bị rối ở các phép biến đổi hàng khi khử Gauss.",
      hints: [
        "Gợi ý 1/3: Lập ma trận mở rộng [A|b] và chọn phần tử trụ (pivot) khác 0 ở cột đầu tiên.",
        "Gợi ý 2/3: Dùng hàng trụ khử toàn bộ các phần tử bên dưới nó về 0 theo công thức R_i ← R_i − k·R_pivot.",
        "Gợi ý 3/3: Kiểm tra hàng cuối: nếu gặp dạng [0 0 0 | c ≠ 0] thì hệ vô nghiệm; nếu số pivot < số ẩn thì có vô số nghiệm."
      ],
      discoveryTitle: "Góc khám phá: Phân biệt nghiệm duy nhất và chùm mặt phẳng",
      discoveryText: "Khi 3 mặt phẳng độc lập (hạng = 3), chúng cắt tại đúng 1 điểm. Khi 1 phương trình là tổ hợp của 2 phương trình kia (hạng = 2), chúng cắt nhau dọc theo cả một đường thẳng."
    },
    {
      id: "subspaces",
      label: "Cơ sở & Span",
      question: "Mình hay nhầm giữa bao tuyến tính Span và Cơ sở (Basis).",
      hints: [
        "Gợi ý 1/3: Span(u, v) là tập hợp TẤT CẢ tổ hợp tuyến tính αu + βv mà hai vector có thể vươn tới.",
        "Gợi ý 2/3: Cơ sở là bộ sinh tối giản nhất — vừa sinh ra toàn bộ không gian con, vừa độc lập tuyến tính (không dư thừa).",
        "Gợi ý 3/3: Số vector trong một cơ sở chính là số chiều dim(W). Với Gram-Schmidt, ta biến cơ sở xiên thành cơ sở trực chuẩn vuông góc."
      ],
      discoveryTitle: "Góc khám phá: Khi nào hai vector không sinh ra mặt phẳng?",
      discoveryText: "Nếu v = k·u (cùng phương), hai vector phụ thuộc tuyến tính nên Span(u, v) chỉ là một đường thẳng 1 chiều chứ không tạo thành mặt phẳng 2 chiều."
    },
    {
      id: "linear-maps",
      label: "Ánh xạ tuyến tính",
      question: "Làm sao nhớ nhanh định lý Hạng – Số chiều dim(Ker) + dim(Im) = n?",
      hints: [
        "Gợi ý 1/3: Ker(T) là những hướng bị ánh xạ 'bóp' về vector 0 (số chiều bị mất đi).",
        "Gợi ý 2/3: Im(T) là không gian ảnh thực sự còn sống sót sau biến đổi (chính là hạng của ma trận A).",
        "Gợi ý 3/3: Tổng số chiều bị mất và số chiều còn giữ lại luôn bằng đúng số chiều không gian nguồn n."
      ],
      discoveryTitle: "Góc khám phá: Mặt cầu biến thành Elipsoid",
      discoveryText: "Dưới mọi ánh xạ tuyến tính khả nghịch trong R³, mặt cầu đơn vị luôn biến dạng mượt thành elipsoid với độ dài 3 bán trục chính là các giá trị kỳ dị."
    },
    {
      id: "eigenvalues",
      label: "Trị riêng & Chéo hóa",
      question: "Bản chất hình học của A·v = λ·v là gì?",
      hints: [
        "Gợi ý 1/3: Đa số vector bị ma trận A xoay lệch sang hướng khác sau khi nhân.",
        "Gợi ý 2/3: Vector riêng v là những hướng đặc biệt giữ nguyên phương (chỉ kéo dài hoặc nén lại đúng λ lần).",
        "Gợi ý 3/3: Giải det(A − λI) = 0 tìm λ, rồi giải (A − λI)v = 0 để tìm trục bất biến và lập dạng chéo hóa A = P·D·P⁻¹."
      ],
      discoveryTitle: "Góc khám phá: Quỹ đạo hội tụ lũy thừa A^k",
      discoveryText: "Khi nhân lặp A nhiều lần lên một vector bất kỳ, thành phần dọc theo trị riêng có độ lớn trội nhất sẽ áp đảo và kéo quỹ đạo sát vào trục riêng trội."
    }
  ];

  const FLASHCARDS_DATA = [
    { q: "Hạng của ma trận rank(A) cho biết điều gì?", a: "Số hàng (hoặc cột) độc lập tuyến tính tối đa của A, cũng chính là số pivot sau khi khử Gauss và số chiều của không gian ảnh Im(A)." },
    { q: "Điều kiện để ma trận vuông A khả nghịch?", a: "det(A) ≠ 0 ⇔ rank(A) = n ⇔ Các cột của A độc lập tuyến tính ⇔ Phương trình Ax = 0 chỉ có nghiệm tầm thường x = 0." },
    { q: "Ý nghĩa hình học của |det(A)| trong R³?", a: "Là hệ số phóng đại thể tích của hình hộp tạo bởi 3 vector cột so với khối lập phương đơn vị. Nếu det(A) < 0, không gian bị đảo hướng." },
    { q: "Định nghĩa tập hợp độc lập tuyến tính?", a: "Hệ vector {v₁, ..., v_k} độc lập tuyến tính khi c₁v₁ + ... + c_k v_k = 0 chỉ có duy nhất nghiệm c₁ = ... = c_k = 0." },
    { q: "Bao tuyến tính Span(S) là gì?", a: "Tập hợp tất cả các tổ hợp tuyến tính hữu hạn của các vector thuộc S; đây là không gian con nhỏ nhất chứa S." },
    { q: "Ba điều kiện để W là không gian con của V?", a: "1) Chứa vector không 0; 2) Đóng với phép cộng (u, v ∈ W ⇒ u + v ∈ W); 3) Đóng với phép nhân vô hướng (k·u ∈ W)." },
    { q: "Cơ sở (Basis) và Số chiều (Dimension) liên hệ thế nào?", a: "Cơ sở là một hệ sinh độc lập tuyến tính. Mọi cơ sở của cùng một không gian đều có cùng số phần tử, gọi là số chiều dim(V)." },
    { q: "Định lý Hạng – Số chiều phát biểu ra sao?", a: "Với ánh xạ tuyến tính T: V → W, luôn có dim(Ker(T)) + dim(Im(T)) = dim(V)." },
    { q: "Phương trình đặc trưng để tìm trị riêng λ?", a: "det(A − λI) = 0. Mỗi nghiệm λ là một trị riêng, và nghiệm khác 0 của (A − λI)v = 0 là vector riêng tương ứng." },
    { q: "Khi nào hai vector u, v trực giao?", a: "Khi tích vô hướng u · v = 0 (góc giữa chúng bằng 90°)." },
    { q: "Thuật toán Gram-Schmidt dùng để làm gì?", a: "Biến đổi một bộ cơ sở độc lập tuyến tính bất kỳ thành một cơ sở trực giao / trực chuẩn bằng cách trừ dần hình chiếu." },
    { q: "Ma trận A chéo hóa được khi nào?", a: "Khi A có đủ n vector riêng độc lập tuyến tính để lập thành ma trận khả nghịch P, sao cho A = P · D · P⁻¹ với D là ma trận đường chéo." },
    { q: "Định lý Kronecker–Capelli phát biểu điều gì?", a: "Hệ Ax = b có nghiệm khi và chỉ khi r(A) = r([A | b]). Nếu r = n thì nghiệm duy nhất; nếu r < n thì có vô số nghiệm với n − r biến tự do." },
    { q: "Bốn không gian con của ma trận A_{m×n} liên hệ trực giao thế nào?", a: "C(A) ⊥ N(Aᵀ) trong Rᵐ và N(A) ⊥ C(Aᵀ) trong Rⁿ; hơn nữa C(A)⊥ = N(Aᵀ) và N(A)⊥ = C(Aᵀ)." },
    { q: "Công thức hình chiếu trực giao & bình phương tối thiểu?", a: "Giải phương trình chuẩn AᵀA x̂ = Aᵀb để tìm p = A x̂ = P b với ma trận chiếu P = A(AᵀA)⁻¹Aᵀ (Pᵀ = P, P² = P)." },
    { q: "Ma trận chuyển cơ sở từ E sang F tính thế nào?", a: "C = [[v₁]_E ... [vₙ]_E] = [u₁ ... uₙ]⁻¹[v₁ ... vₙ], và tọa độ liên hệ qua [v]_E = C[v]_F." },
    { q: "Tiêu chuẩn nhận biết ma trận đối xứng A xác định dương?", a: "xᵀAx > 0 (∀x ≠ 0) ⇔ mọi trị riêng λᵢ > 0 ⇔ mọi trụ Gauss > 0 ⇔ mọi định thức con chính Δ₁, ..., Δₙ > 0." },
    { q: "Phân tích SVD và ma trận giả nghịch đảo A⁺ là gì?", a: "Mọi ma trận A_{m×n} đều phân tích được thành A = UΣVᵀ (U, V trực giao; σᵢ = √λᵢ(AᵀA)), và giả nghịch đảo A⁺ = VΣ⁺Uᵀ." }
  ];

  const FUN_FACTS = [
    { tag: "Định thức det(A)", formula: "V_mới = |det(A)| · V₀", text: "Định thức không chỉ là con số tính từ quy tắc đường chéo — nó đo trực tiếp hệ số phóng đại diện tích 2D hoặc thể tích 3D của phép biến đổi." },
    { tag: "Vector riêng & PageRank", formula: "A · v = λ · v", text: "Thuật toán xếp hạng trang web Google PageRank và nén ảnh PCA đều dựa trên việc tìm vector riêng ứng với trị riêng trội nhất." },
    { tag: "Tích vô hướng & AI", formula: "u · v = |u|·|v|·cos(θ)", text: "Độ tương đồng cosine trong tìm kiếm ngữ nghĩa và mô hình ngôn ngữ lớn được tính trực tiếp bằng tích vô hướng chuẩn hóa giữa hai vector." },
    { tag: "Khử Gauss · RREF", formula: "[A | b] → [I | x]", text: "Phép khử Gauss-Jordan biến hệ phương trình phức tạp thành dạng bậc thang rút gọn chỉ bằng 3 phép biến đổi sơ cấp bảo toàn tập nghiệm." },
    { tag: "Đồ họa 3D · Ma trận", formula: "p′ = P · V · M · p", text: "Mọi khung hình game và mô phỏng Three.js đều nhân tọa độ đỉnh với chuỗi ma trận Model – View – Projection để chiếu từ 3D ra màn hình 2D." },
    { tag: "Không gian con · Span", formula: "dim(Ker) + dim(Im) = n", text: "Định lý Hạng – Số chiều đảm bảo tổng số chiều bị nén về 0 và số chiều ảnh còn giữ lại luôn không đổi." }
  ];

  function mountTutorPrompts(container) {
    if (!container) return;
    let activeIdx = 0;
    let revealed = 1;

    function render() {
      const item = TUTOR_PROMPTS[activeIdx] || TUTOR_PROMPTS[0];
      const pills = TUTOR_PROMPTS.map(function (p, i) {
        return "<button type=\"button\" class=\"prompt-pill " + (i === activeIdx ? "active" : "") + "\" data-tp-idx=\"" + i + "\">" + p.label + "</button>";
      }).join("");

      const hintsHtml = item.hints.slice(0, revealed).map(function (h) {
        return "<div class=\"hint-step-item\">" + h + "</div>";
      }).join("");

      container.innerHTML =
        "<div class=\"flex-between mb-12\">" +
          "<div><span class=\"badge badge-accent\">Trợ giảng từng bước</span><h3 class=\"mt-12\">Gợi ý học tập & Góc khám phá</h3></div>" +
          "<span class=\"badge\">Gợi ý biên soạn sẵn (3 nấc)</span>" +
        "</div>" +
        "<div class=\"prompt-pill-list\">" + pills + "</div>" +
        "<div class=\"tutor-grid\">" +
          "<div>" +
            "<div style=\"font-weight:700;font-size:0.95rem;\">Câu hỏi gợi mở: \"" + item.question + "\"</div>" +
            "<div class=\"hint-stack\">" + hintsHtml + "</div>" +
            "<div class=\"flex-row\">" +
              (revealed < item.hints.length
                ? "<button type=\"button\" class=\"btn btn-accent btn-sm\" id=\"tp-next-hint\">Xem gợi ý tiếp theo (" + revealed + "/" + item.hints.length + ")</button>"
                : "<span class=\"badge badge-success\">Đã mở đủ 3/3 gợi ý</span>") +
              "<button type=\"button\" class=\"btn btn-glass btn-sm\" id=\"tp-reset-hint\">Thu gọn về nấc 1</button>" +
            "</div>" +
          "</div>" +
          "<div class=\"discovery-box\">" +
            "<strong style=\"color:var(--world-accent);display:block;margin-bottom:8px;\">" + item.discoveryTitle + "</strong>" +
            "<p style=\"font-size:0.88rem;opacity:0.92;\">" + item.discoveryText + "</p>" +
          "</div>" +
        "</div>";

      container.querySelectorAll("[data-tp-idx]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          activeIdx = Number(btn.getAttribute("data-tp-idx"));
          revealed = 1;
          render();
        });
      });

      const nextBtn = container.querySelector("#tp-next-hint");
      if (nextBtn) {
        nextBtn.addEventListener("click", function () {
          revealed = Math.min(item.hints.length, revealed + 1);
          render();
        });
      }

      const resetBtn = container.querySelector("#tp-reset-hint");
      if (resetBtn) {
        resetBtn.addEventListener("click", function () {
          revealed = 1;
          render();
        });
      }
    }

    render();
  }

  function mountFlashcards(container) {
    if (!container) return;
    let deck = FLASHCARDS_DATA.slice();
    let idx = 0;
    let flipped = false;

    function render() {
      const card = deck[idx];
      container.innerHTML =
        "<div class=\"flex-between\">" +
          "<div><span class=\"badge badge-accent\">Flashcard khái niệm 2 mặt</span><h3 class=\"mt-12\">Ôn nhanh định nghĩa Đại số tuyến tính</h3></div>" +
          "<span class=\"badge\">Thẻ " + (idx + 1) + " / " + deck.length + "</span>" +
        "</div>" +
        "<div class=\"flashcard-wrap\" id=\"fc-card-toggle\">" +
          "<div class=\"flashcard-inner\">" +
            "<span class=\"badge\" style=\"align-self:flex-start;\">" + (flipped ? "Đáp án & Giải thích" : "Câu hỏi — Bấm vào thẻ để lật") + "</span>" +
            "<div style=\"font-size:1.05rem;font-weight:" + (flipped ? "500" : "700") + ";\">" + (flipped ? card.a : card.q) + "</div>" +
          "</div>" +
        "</div>" +
        "<div class=\"flex-between\">" +
          "<div class=\"flex-row\">" +
            "<button type=\"button\" class=\"btn btn-glass btn-sm\" id=\"fc-prev\">← Thẻ trước</button>" +
            "<button type=\"button\" class=\"btn btn-accent btn-sm\" id=\"fc-flip\">" + (flipped ? "Xem câu hỏi" : "Lật xem đáp án") + "</button>" +
            "<button type=\"button\" class=\"btn btn-glass btn-sm\" id=\"fc-next\">Thẻ sau →</button>" +
          "</div>" +
          "<button type=\"button\" class=\"btn btn-glass btn-sm\" id=\"fc-shuffle\">Xáo trộn ↻</button>" +
        "</div>";

      container.querySelector("#fc-card-toggle").addEventListener("click", function () {
        flipped = !flipped;
        render();
      });
      container.querySelector("#fc-flip").addEventListener("click", function () {
        flipped = !flipped;
        render();
      });
      container.querySelector("#fc-prev").addEventListener("click", function () {
        idx = (idx - 1 + deck.length) % deck.length;
        flipped = false;
        render();
      });
      container.querySelector("#fc-next").addEventListener("click", function () {
        idx = (idx + 1) % deck.length;
        flipped = false;
        render();
      });
      container.querySelector("#fc-shuffle").addEventListener("click", function () {
        deck = deck.slice().sort(function () { return Math.random() - 0.5; });
        idx = 0;
        flipped = false;
        render();
        toast("Đã xáo trộn bộ 12 thẻ khái niệm");
      });
    }

    render();
  }

  function mountFunFacts(container) {
    if (!container) return;
    let idx = 0;
    function render() {
      const f = FUN_FACTS[idx];
      container.className = "funfact-banner mb-24";
      container.innerHTML =
        "<div style=\"max-width:780px;\">" +
          "<div class=\"flex-row mb-12\"><span class=\"badge badge-success\">Góc thú vị " + (idx + 1) + "/" + FUN_FACTS.length + "</span><span class=\"badge\">" + f.tag + "</span><code style=\"color:#fde047;font-family:Lexend,sans-serif;\">" + f.formula + "</code></div>" +
          "<p class=\"text-muted\" style=\"font-size:0.94rem;\">" + f.text + "</p>" +
        "</div>" +
        "<button type=\"button\" class=\"btn btn-glass btn-sm\" id=\"ff-next-btn\">Điều thú vị khác ↻</button>";

      container.querySelector("#ff-next-btn").addEventListener("click", function () {
        idx = (idx + 1) % FUN_FACTS.length;
        render();
      });
    }
    render();
  }

  function renderCourseOutline() {
    const host = document.getElementById("course-outline");
    if (!host) return;
    let courses;
    try { courses = JSON.parse(localStorage.getItem("vectorspace_public_demo_catalog_v1") || "null"); } catch { courses = null; }
    if (!Array.isArray(courses)) courses = [{ title: "Đề cương học phần", chapters: window.LinearAPI.getTopics().map(topic => ({ title: topic.name, lessons: [topic.session1, topic.session2] })) }];
    for (const course of courses) {
      if (!Array.isArray(course?.chapters)) continue;
      const fold = document.createElement("details");
      const title = document.createElement("summary");
      title.textContent = course.title;
      fold.append(title);
      const list = document.createElement("ol");
      for (const chapter of course.chapters) {
        if (!Array.isArray(chapter?.lessons)) continue;
        const row = document.createElement("li");
        row.textContent = chapter.title;
        const lessons = document.createElement("ul");
        for (const lesson of chapter.lessons) {
          const item = document.createElement("li");
          item.textContent = lesson?.title || "";
          lessons.append(item);
        }
        row.append(lessons);
        list.append(row);
      }
      fold.append(list);
      host.append(fold);
    }
    if (!host.childElementCount) host.textContent = "Chưa có khóa học trong danh mục.";
  }

  function parseYouTubeId(input) {
    const raw = String(input || '').trim();
    if (!raw) return '';
    if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) return raw;
    try {
      const url = new URL(raw);
      const host = url.hostname.replace(/^www\./, '');
      if (host === 'youtu.be') return url.pathname.slice(1).split('/')[0] || '';
      if (host.endsWith('youtube.com') || host === 'youtube-nocookie.com') {
        const v = url.searchParams.get('v');
        if (v) return v;
        const match = url.pathname.match(/\/(?:embed|shorts|live)\/([a-zA-Z0-9_-]{11})/);
        if (match) return match[1];
      }
    } catch (_) {}
    return '';
  }

  function mountAudioPlayer(standalone) {
    const PLAYLIST_KEY = 'vectorspace_audio_playlist_v1';
    const player = document.createElement('aside');
    player.className = 'local-player' + (standalone ? ' local-player-window' : '');
    player.setAttribute('aria-label', 'Trình phát âm thanh');
    player.innerHTML = `
      <div class="local-player-bar">
        <span class="local-player-grip" aria-hidden="true" title="Kéo để di chuyển">⠿</span>
        <span class="local-player-name">Nghe nhạc</span>
        <button type="button" class="local-player-toggle" aria-controls="local-player-panel" aria-expanded="false">Mở</button>
      </div>
      <div id="local-player-panel" class="local-player-panel" hidden>
        <input type="file" accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac,.opus" hidden>
        <audio preload="metadata"></audio>
        <div class="local-player-yt-box" hidden>
          <iframe class="local-player-yt-frame" title="YouTube Audio" allow="autoplay; encrypted-media" allowfullscreen></iframe>
        </div>
        <label class="local-player-range">Tiến độ <span class="local-player-time">0:00 / 0:00</span>
          <input class="local-player-seek" type="range" min="0" max="0" step="0.1" value="0" disabled>
        </label>
        <div class="local-player-source">
          <p class="local-player-status" role="status">Chưa chọn bài hát.</p>
          <button type="button" class="local-player-pick">Chọn tệp</button>
        </div>
        <div class="local-player-yt-row">
          <input type="url" class="local-player-yt-input" placeholder="Dán link YouTube để thêm..." aria-label="Link nhạc YouTube">
          <button type="button" class="local-player-add-yt">Thêm</button>
        </div>
        <ul class="local-player-playlist" aria-label="Danh sách phát"></ul>
        <div class="local-player-actions">
          <button type="button" class="local-player-play" disabled>Phát nhạc</button>
          <button type="button" class="local-player-stop" disabled>Dừng</button>
          <button type="button" class="local-player-pop" title="Tiếp tục nghe khi chuyển trang">Cửa sổ riêng</button>
        </div>
        <div class="local-player-sound">
          <button type="button" class="local-player-mute" aria-label="Tắt hoặc bật tiếng" aria-pressed="false">Tắt tiếng</button>
          <input class="local-player-volume" aria-label="Âm lượng" type="range" min="0" max="100" value="60">
          <span class="local-player-volume-value" aria-hidden="true">60%</span>
        </div>
      </div>`;
    const find = selector => player.querySelector(selector);
    const audio = find('audio');
    const fileInput = find('input[type="file"]');
    const panel = find('.local-player-panel');
    const toggle = find('.local-player-toggle');
    const play = find('.local-player-play');
    const pop = find('.local-player-pop');
    const status = find('.local-player-status');
    const seek = find('.local-player-seek');
    const time = find('.local-player-time');
    const grip = find('.local-player-grip');
    const stop = find('.local-player-stop');
    const mute = find('.local-player-mute');
    const volume = find('.local-player-volume');
    const volumeValue = find('.local-player-volume-value');
    const ytBox = find('.local-player-yt-box');
    const ytFrame = find('.local-player-yt-frame');
    const ytInput = find('.local-player-yt-input');
    const addYtBtn = find('.local-player-add-yt');
    const playlistEl = find('.local-player-playlist');
    let drag;
    let activeIndex = -1;
    let ytPlaying = false;
    audio.volume = .6;

    function loadSavedPlaylist() {
      try {
        const raw = JSON.parse(localStorage.getItem(PLAYLIST_KEY) || '[]');
        return Array.isArray(raw) ? raw.filter(item => item && item.type === 'youtube' && item.videoId) : [];
      } catch (_) {
        return [];
      }
    }

    const playlist = loadSavedPlaylist();

    function savePlaylist() {
      try {
        const toSave = playlist.filter(item => item.type === 'youtube').map(({ id, title, type, videoId }) => ({ id, title, type, videoId }));
        localStorage.setItem(PLAYLIST_KEY, JSON.stringify(toSave));
      } catch (_) {}
    }

    function sendYtCommand(func) {
      if (!ytFrame.contentWindow) return;
      ytFrame.contentWindow.postMessage(JSON.stringify({ event: 'command', func, args: '' }), '*');
    }

    function renderPlaylist() {
      playlistEl.innerHTML = '';
      if (!playlist.length) {
        const empty = document.createElement('li');
        empty.className = 'local-player-playlist-empty';
        empty.textContent = 'Danh sách phát trống. Dán link YouTube hoặc chọn tệp.';
        playlistEl.appendChild(empty);
        return;
      }
      playlist.forEach((item, idx) => {
        const li = document.createElement('li');
        li.className = 'local-player-track' + (idx === activeIndex ? ' is-active' : '');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'local-player-track-play';
        btn.textContent = (item.type === 'youtube' ? '▶ [YT] ' : '▶ ') + item.title;
        btn.addEventListener('click', () => playTrack(idx));
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'local-player-track-del';
        del.setAttribute('aria-label', 'Xóa khỏi danh sách');
        del.textContent = '×';
        del.addEventListener('click', () => {
          if (item.type === 'local' && item.objectUrl) URL.revokeObjectURL(item.objectUrl);
          playlist.splice(idx, 1);
          if (activeIndex === idx) {
            activeIndex = -1;
            audio.pause();
            audio.removeAttribute('src');
            ytFrame.removeAttribute('src');
            ytBox.hidden = true;
            ytPlaying = false;
            play.disabled = true;
            stop.disabled = true;
            status.textContent = 'Đã xóa bài đang phát.';
            find('.local-player-name').textContent = 'Nghe nhạc';
          } else if (activeIndex > idx) {
            activeIndex -= 1;
          }
          savePlaylist();
          renderPlaylist();
        });
        li.append(btn, del);
        playlistEl.appendChild(li);
      });
    }

    async function playTrack(idx) {
      const item = playlist[idx];
      if (!item) return;
      activeIndex = idx;
      renderPlaylist();
      audio.pause();
      if (item.type === 'youtube') {
        ytBox.hidden = false;
        ytFrame.src = `https://www.youtube.com/embed/${encodeURIComponent(item.videoId)}?enablejsapi=1&autoplay=1&rel=0`;
        ytPlaying = true;
        status.textContent = item.title;
        play.disabled = false;
        stop.disabled = false;
        play.textContent = 'Tạm dừng';
        find('.local-player-name').textContent = 'Đang phát';
        seek.disabled = true;
        time.textContent = 'YouTube';
      } else {
        ytBox.hidden = true;
        ytFrame.removeAttribute('src');
        ytPlaying = false;
        audio.src = item.objectUrl;
        status.textContent = item.title;
        play.disabled = false;
        stop.disabled = false;
        syncTime();
        try { await audio.play(); } catch (_) {}
      }
      fit();
    }

    renderPlaylist();

    function place(x, y) {
      const root = document.documentElement;
      player.style.left = Math.max(8, Math.min(x, root.clientWidth - player.offsetWidth - 8)) + 'px';
      player.style.top = Math.max(8, Math.min(y, root.clientHeight - player.offsetHeight - 8)) + 'px';
      player.style.right = 'auto';
      player.style.bottom = 'auto';
    }

    function fit() {
      if (standalone || !player.style.left) return;
      const rect = player.getBoundingClientRect();
      place(rect.left, rect.top);
    }

    function expand(open) {
      panel.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? 'Thu gọn' : 'Mở';
      fit();
    }

    function syncTime() {
      const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
      seek.disabled = duration <= 0;
      seek.max = String(duration);
      seek.value = String(audio.currentTime);
      time.textContent = `${formatDuration(audio.currentTime)} / ${formatDuration(duration)}`;
    }

    toggle.addEventListener('click', () => expand(panel.hidden));
    find('.local-player-pick').addEventListener('click', () => fileInput.click());
    pop.addEventListener('click', () => {
      if (window.open(getPrefix() + 'index.html?audio-player=1', 'vectorspace-audio', 'popup,width=370,height=340')) {
        status.textContent = 'Chọn tệp trong cửa sổ riêng để nghe khi chuyển trang.';
      } else status.textContent = 'Trình duyệt đã chặn cửa sổ riêng.';
    });
    addYtBtn.addEventListener('click', async () => {
      const videoId = parseYouTubeId(ytInput.value);
      if (!videoId) {
        status.textContent = 'Link YouTube không hợp lệ.';
        return;
      }
      let title = `YouTube (${videoId})`;
      try {
        const res = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}&format=json`);
        if (res.ok) {
          const data = await res.json();
          if (data && data.title) title = data.title;
        }
      } catch (_) {}
      playlist.push({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, title, type: 'youtube', videoId });
      savePlaylist();
      ytInput.value = '';
      renderPlaylist();
      if (activeIndex === -1) playTrack(playlist.length - 1);
      else status.textContent = `Đã thêm: ${title}`;
    });
    ytInput.addEventListener('keydown', event => {
      if (event.key === 'Enter') {
        event.preventDefault();
        addYtBtn.click();
      }
    });
    fileInput.addEventListener('change', () => {
      const file = fileInput.files[0];
      fileInput.value = '';
      if (!file) return;
      const objectUrl = URL.createObjectURL(file);
      playlist.push({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, title: file.name, type: 'local', objectUrl });
      renderPlaylist();
      playTrack(playlist.length - 1);
    });
    play.addEventListener('click', async () => {
      const current = playlist[activeIndex];
      if (current && current.type === 'youtube') {
        if (ytPlaying) {
          sendYtCommand('pauseVideo');
          ytPlaying = false;
          play.textContent = 'Phát nhạc';
          find('.local-player-name').textContent = 'Nghe nhạc';
        } else {
          sendYtCommand('playVideo');
          ytPlaying = true;
          play.textContent = 'Tạm dừng';
          find('.local-player-name').textContent = 'Đang phát';
        }
        return;
      }
      if (!audio.paused) { audio.pause(); return; }
      try { await audio.play(); }
      catch (error) {
        if (error.name !== 'AbortError') status.textContent = 'Không phát được tệp này. Hãy thử tệp khác.';
      }
    });
    stop.addEventListener('click', () => {
      const current = playlist[activeIndex];
      if (current && current.type === 'youtube') {
        sendYtCommand('stopVideo');
        ytPlaying = false;
        play.textContent = 'Phát nhạc';
        find('.local-player-name').textContent = 'Nghe nhạc';
        return;
      }
      audio.pause();
      if (audio.readyState > 0) audio.currentTime = 0;
      syncTime();
    });
    seek.addEventListener('input', () => { audio.currentTime = seek.valueAsNumber; });
    volume.addEventListener('input', () => {
      audio.volume = volume.valueAsNumber / 100;
      if (audio.volume > 0) audio.muted = false;
    });
    mute.addEventListener('click', () => { audio.muted = !audio.muted; });
    audio.addEventListener('volumechange', () => {
      const level = Math.round(audio.volume * 100);
      volume.value = String(level);
      volumeValue.textContent = `${audio.muted ? 0 : level}%`;
      mute.textContent = audio.muted ? 'Bật tiếng' : 'Tắt tiếng';
      mute.setAttribute('aria-pressed', String(audio.muted));
    });
    for (const name of ['loadedmetadata', 'durationchange', 'timeupdate', 'emptied']) audio.addEventListener(name, syncTime);
    for (const name of ['play', 'pause', 'ended']) audio.addEventListener(name, () => {
      play.textContent = audio.paused ? 'Phát nhạc' : 'Tạm dừng';
      find('.local-player-name').textContent = audio.paused ? 'Nghe nhạc' : 'Đang phát';
    });
    audio.addEventListener('error', () => {
      play.disabled = true;
      stop.disabled = true;
      status.textContent = 'Định dạng không phát được. Hãy chọn tệp âm thanh khác.';
      syncTime();
    });
    grip.addEventListener('pointerdown', event => {
      if (event.button !== 0 || drag) return;
      const rect = player.getBoundingClientRect();
      drag = { id: event.pointerId, x: event.clientX - rect.left, y: event.clientY - rect.top };
      grip.setPointerCapture(event.pointerId);
    });
    grip.addEventListener('pointermove', event => {
      if (drag?.id === event.pointerId) place(event.clientX - drag.x, event.clientY - drag.y);
    });
    grip.addEventListener('lostpointercapture', () => { drag = null; });
    window.addEventListener('resize', fit);

    if (standalone) {
      document.title = 'Trình phát VectorSpace';
      document.body.replaceChildren(player);
      pop.remove();
      grip.remove();
      expand(true);
    } else document.body.append(player);
  }

  async function boot() {
    if (getQueryParam('audio-player') === '1') {
      mountAudioPlayer(true);
      return;
    }
    mountAudioPlayer(false);
    if (window.LinearAPI) {
      await window.LinearAPI.init();
    }
    applySeasonBodyClass();
    renderHeaderFooter();
    renderCourseOutline();
    SeasonEngine.rebuild();
    const tutorHost = document.getElementById("tutor-prompts-host");
    if (tutorHost) mountTutorPrompts(tutorHost);
    const flashHost = document.getElementById("flashcards-host");
    if (flashHost) mountFlashcards(flashHost);
    const funHost = document.getElementById("funfacts-host");
    if (funHost) mountFunFacts(funHost);
  }

  window.LinearUI = {
    boot: boot,
    getPrefix: getPrefix,
    getSeasonTheme: getSeasonTheme,
    isSeasonEnabled: isSeasonEnabled,
    setSeasonTheme: setSeasonTheme,
    setSeasonEnabled: setSeasonEnabled,
    toggleSeasonEnabled: toggleSeasonEnabled,
    renderSeasonControls: renderSeasonControls,
    mountTutorPrompts: mountTutorPrompts,
    mountFlashcards: mountFlashcards,
    mountFunFacts: mountFunFacts,
    buildTopicSvg: buildTopicSvg,
    buildLabMapSvg: buildLabMapSvg,
    toast: toast,
    getQueryParam: getQueryParam,
    formatDuration: formatDuration,
    escapeHtml: escapeHtml,
    SEASON_META: SEASON_META
  };

  document.addEventListener("DOMContentLoaded", function () {
    boot();
  });
})();
