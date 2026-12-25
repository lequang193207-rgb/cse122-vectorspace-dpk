(function () {
  "use strict";

  function mountSubspaceVisual() {
    const host = document.getElementById("subspace-visual-host");
    if (!host) return;

    host.innerHTML =
      '<div class="card mb-24">' +
        '<div class="flex-between mb-12">' +
          '<div><span class="badge badge-accent">Trực quan Không gian con · Cơ sở · Số chiều</span><h2 class="mt-12">Mô phỏng Span{v₁, v₂} &amp; Độc lập tuyến tính</h2></div>' +
          '<div class="flex-row">' +
            '<button type="button" class="btn btn-glass btn-sm" data-span-preset="basis">Cơ sở R² (dim = 2)</button>' +
            '<button type="button" class="btn btn-glass btn-sm" data-span-preset="dependent">Phụ thuộc tuyến tính (dim = 1)</button>' +
            '<button type="button" class="btn btn-glass btn-sm" data-span-preset="zero">Không gian {0} (dim = 0)</button>' +
          '</div>' +
        '</div>' +
        '<div class="world-stage-grid">' +
          '<div class="sim-stage-card">' +
            '<div class="viewport-3d-wrap visitor-vector-plot">' +
              '<svg id="subspace-svg" viewBox="0 0 480 320" role="img" aria-label="Đồ thị Span của hai vector v1 và v2"></svg>' +
            '</div>' +
            '<div class="flex-row mt-12">' +
              '<span class="badge" style="color:#a3e635;">v₁</span>' +
              '<span class="badge" style="color:#38bdf8;">v₂</span>' +
              '<span class="badge" style="color:#fde047;">w = c₁v₁ + c₂v₂</span>' +
              '<span class="badge" style="color:#c084fc;">Span{v₁, v₂}</span>' +
            '</div>' +
          '</div>' +
          '<div class="glass-card">' +
            '<h3 class="mb-12">Tham số vector &amp; Tổ hợp tuyến tính</h3>' +
            '<div class="visitor-vector-pair mb-12">' +
              '<label>v₁.x <input class="mini-num-input" data-span-v="0" type="number" min="-6" max="6" step="0.5" value="3"></label>' +
              '<label>v₁.y <input class="mini-num-input" data-span-v="1" type="number" min="-6" max="6" step="0.5" value="1"></label>' +
              '<label>v₂.x <input class="mini-num-input" data-span-v="2" type="number" min="-6" max="6" step="0.5" value="1"></label>' +
              '<label>v₂.y <input class="mini-num-input" data-span-v="3" type="number" min="-6" max="6" step="0.5" value="2"></label>' +
            '</div>' +
            '<div class="visitor-vector-pair mb-12">' +
              '<label>Hệ số c₁ <input class="mini-num-input" data-span-c="0" type="number" min="-3" max="3" step="0.5" value="1"></label>' +
              '<label>Hệ số c₂ <input class="mini-num-input" data-span-c="1" type="number" min="-3" max="3" step="0.5" value="1"></label>' +
            '</div>' +
            '<div id="subspace-readout" class="live-readout-box"></div>' +
          '</div>' +
        '</div>' +
      '</div>';

    const svgEl = document.getElementById("subspace-svg");
    const readout = document.getElementById("subspace-readout");
    const vInputs = Array.from(host.querySelectorAll("[data-span-v]"));
    const cInputs = Array.from(host.querySelectorAll("[data-span-c]"));

    let unit = 18;
    const px = function (x) { return 240 + unit * x; };
    const py = function (y) { return 160 - unit * y; };
    const el = function (tag, attrs, text) {
      const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
      Object.keys(attrs).forEach(function (k) { node.setAttribute(k, attrs[k]); });
      if (text) node.textContent = text;
      return node;
    };

    function render() {
      const v = vInputs.map(function (i) { return Number.isFinite(i.valueAsNumber) ? i.valueAsNumber : 0; });
      const c = cInputs.map(function (i) { return Number.isFinite(i.valueAsNumber) ? i.valueAsNumber : 0; });
      const x1 = v[0], y1 = v[1], x2 = v[2], y2 = v[3];
      const wx = c[0] * x1 + c[1] * x2;
      const wy = c[0] * y1 + c[1] * y2;
      const det = x1 * y2 - y1 * x2;
      const hasNonZero = Math.abs(x1) > 1e-9 || Math.abs(y1) > 1e-9 || Math.abs(x2) > 1e-9 || Math.abs(y2) > 1e-9;
      const dim = Math.abs(det) > 1e-6 ? 2 : (hasNonZero ? 1 : 0);

      unit = Math.min(18, 190 / Math.max(1, Math.abs(wx)), 125 / Math.max(1, Math.abs(wy)));
      svgEl.replaceChildren();

      if (dim === 2) {
        svgEl.append(el("rect", { x: 0, y: 0, width: 480, height: 320, fill: "rgba(192, 132, 252, 0.12)" }));
      }

      for (let i = -12; i <= 12; i += 1) {
        svgEl.append(
          el("line", { x1: px(i), y1: 0, x2: px(i), y2: 320, stroke: i === 0 ? "#94a3b8" : "#1e293b" }),
          el("line", { x1: 0, y1: py(i), x2: 480, y2: py(i), stroke: i === 0 ? "#94a3b8" : "#1e293b" })
        );
      }

      if (dim === 1) {
        const bx = (Math.abs(x1) + Math.abs(y1) > 1e-9) ? x1 : x2;
        const by = (Math.abs(x1) + Math.abs(y1) > 1e-9) ? y1 : y2;
        const scale = 20 / Math.hypot(bx, by);
        svgEl.append(el("line", {
          x1: px(-bx * scale), y1: py(-by * scale),
          x2: px(bx * scale), y2: py(by * scale),
          stroke: "#c084fc", "stroke-width": 4, "stroke-opacity": 0.55
        }));
      } else if (dim === 0) {
        svgEl.append(el("circle", { cx: px(0), cy: py(0), r: 7, fill: "#c084fc" }));
      }

      function drawVec(vx, vy, color, label) {
        const ex = px(vx), ey = py(vy);
        svgEl.append(el("line", { x1: px(0), y1: py(0), x2: ex, y2: ey, stroke: color, "stroke-width": 3 }));
        if (Math.abs(vx) > 1e-6 || Math.abs(vy) > 1e-6) {
          const th = Math.atan2(ey - 160, ex - 240);
          svgEl.append(el("polygon", {
            fill: color,
            points: ex + "," + ey + " " + (ex - 11 * Math.cos(th - 0.45)) + "," + (ey - 11 * Math.sin(th - 0.45)) + " " + (ex - 11 * Math.cos(th + 0.45)) + "," + (ey - 11 * Math.sin(th + 0.45))
          }));
        }
        svgEl.append(el("text", { x: Math.min(440, ex + 8), y: Math.max(16, ey - 8), fill: color, "font-size": "13", "font-weight": "700" }, label));
      }

      drawVec(wx, wy, "#fde047", "w");
      drawVec(x1, y1, "#a3e635", "v₁");
      drawVec(x2, y2, "#38bdf8", "v₂");

      const fmt = function (n) { return Number(n.toFixed(2)); };
      const status = dim === 2
        ? "Độc lập tuyến tính (det = " + fmt(det) + " ≠ 0) • {v₁, v₂} là một cơ sở của R² • dim(Span) = 2 (toàn mặt phẳng)."
        : dim === 1
          ? "Phụ thuộc tuyến tính (det = 0) • Span{v₁, v₂} là một đường thẳng qua gốc O • dim(Span) = 1."
          : "Cả hai vector đều bằng 0 • Span{v₁, v₂} = {0} • dim(Span) = 0.";
      readout.textContent = status + " Tổ hợp w = (" + fmt(wx) + ", " + fmt(wy) + ") luôn nằm trong Span{v₁, v₂}.";
    }

    vInputs.concat(cInputs).forEach(function (inp) { inp.addEventListener("input", render); });
    host.querySelectorAll("[data-span-preset]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const mode = btn.getAttribute("data-span-preset");
        const vals = mode === "basis" ? [3, 1, 1, 2] : mode === "dependent" ? [2, 1, -4, -2] : [0, 0, 0, 0];
        vInputs.forEach(function (inp, idx) { inp.value = vals[idx]; });
        render();
      });
    });

    render();
  }

  document.addEventListener("DOMContentLoaded", mountSubspaceVisual);
})();
