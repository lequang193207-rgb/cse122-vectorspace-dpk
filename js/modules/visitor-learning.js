(function () {
  'use strict';
  const all = (selector, host = document) => Array.from(host.querySelectorAll(selector));
  const find = (selector, host = document) => host.querySelector(selector);
  const space = find('#vector-space-controls');
  if (space) mountVectorSpace(space);
  const plot = find('[data-vector-plot]');
  if (plot) {
    const stages = ['3d', '2d'];
    all('[data-visitor-view]').forEach(button => button.addEventListener('click', () => {
      const active = button.dataset.visitorView;
      stages.forEach(stage => { document.getElementById('visitor-stage-' + stage).hidden = stage !== active; });
      all('[data-visitor-view]').forEach(item => {
        item.classList.toggle('active', item === button);
        item.setAttribute('aria-pressed', String(item === button));
      });
      if (space) space.hidden = active !== '3d';
      if (active === '3d') window.dispatchEvent(new Event('resize'));
    }));
    const inputs = all('[data-vector-coordinate]');
    const scalarInput = find('[data-vector-scalar]');
    const matrixInputs = all('[data-matrix-cell]');
    const presetSelect = find('[data-matrix-preset]');
    const MATRIX_PRESETS = {
      identity: [1, 0, 0, 1],
      rotate45: [0.71, -0.71, 0.71, 0.71],
      scale: [1.5, 0, 0, 0.5],
      projX: [1, 0, 0, 0],
      reflectY: [-1, 0, 0, 1],
      shear: [1, 1, 0, 1]
    };
    const defaults = [3, 1, 1, 2];
    let values = defaults.slice();
    let scalarK = 1.5;
    let mat = [1, 0, 0, 1];
    let drag = null;
    const px = x => 240 + 7 * x;
    const py = y => 160 - 7 * y;
    const svg = (tag, attrs, text) => {
      const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
      Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, value));
      if (text) el.textContent = text;
      return el;
    };
    const line = (x1, y1, x2, y2, stroke, extra) => svg('line', Object.assign({x1:px(x1),y1:py(y1),x2:px(x2),y2:py(y2),stroke}, extra));
    function render() {
      const [x,y,a,b] = values;
      const [m11, m12, m21, m22] = mat;
      const kx = scalarK * x, ky = scalarK * y;
      const tx = m11 * x + m12 * y, ty = m21 * x + m22 * y;
      plot.replaceChildren();
      for (let i = -20; i <= 20; i += 2) {
        plot.append(line(i,-21,i,21,i ? '#26374e' : '#94a3b8'), line(-17,i,17,i,i ? '#26374e' : '#94a3b8'));
      }
      plot.append(svg('text',{x:462,y:154,fill:'#cbd5e1'},'x'), svg('text',{x:247,y:16,fill:'#cbd5e1'},'y'));
      plot.append(line(x,y,x+a,y+b,'#64748b',{'stroke-dasharray':'4 4'}),line(a,b,x+a,y+b,'#64748b',{'stroke-dasharray':'4 4'}));
      const vectors = [
        [kx, ky, '#f472b6', 'k·u', null, {'stroke-dasharray':'5 3'}],
        [tx, ty, '#fb923c', 'T(u)', null, {}],
        [x+a,y+b,'#fde047','u + v',null, {}],
        [x,y,'#a3e635','u',0, {}],
        [a,b,'#38bdf8','v',2, {}]
      ];
      vectors.forEach(([u,v,color,label,index,extra]) => {
        const theta = Math.atan2(py(v)-160,px(u)-240);
        const endX = px(u), endY = py(v);
        plot.append(line(0,0,u,v,color,Object.assign({'stroke-width':3}, extra)));
        if (u || v) plot.append(svg('polygon',{fill:color,points:`${endX},${endY} ${endX-12*Math.cos(theta-.45)},${endY-12*Math.sin(theta-.45)} ${endX-12*Math.cos(theta+.45)},${endY-12*Math.sin(theta+.45)}`}));
        if (index !== null) plot.append(svg('circle',{cx:endX,cy:endY,r:10,fill:'transparent','data-vector-handle':index}));
        plot.append(svg('text',{x:Math.min(436,endX+9),y:Math.max(15,endY-9),fill:color,'pointer-events':'none'},label));
      });
      const fmt = n => Number(n.toFixed(2));
      const det = x*b-y*a;
      const dim = Math.abs(det) > 1e-10 ? 2 : values.some(Boolean) ? 1 : 0;
      find('[data-vector-readout]').textContent = `u + v = (${fmt(x+a)}, ${fmt(y+b)}) · k·u = (${fmt(kx)}, ${fmt(ky)}) · T(u) = (${fmt(tx)}, ${fmt(ty)}) · det[u v] = ${fmt(det)} · dim(span{u, v}) = ${dim}. ${dim === 2 ? 'u và v là một cơ sở của R².' : dim === 1 ? 'Một vector khác 0 tạo cơ sở của đường thẳng sinh bởi u và v.' : 'Không gian sinh chỉ chứa vector 0.'}`;
    }
    function readInputs() {
      const next = inputs.map(input => input.valueAsNumber);
      const bad = next.map(value => !Number.isFinite(value) || Math.abs(value) > 10);
      inputs.forEach((input, index) => input.setAttribute('aria-invalid', String(bad[index])));
      find('[data-vector-error]').hidden = !bad.some(Boolean);
      if (scalarInput && Number.isFinite(scalarInput.valueAsNumber)) {
        scalarK = Math.max(-3, Math.min(3, scalarInput.valueAsNumber));
      }
      if (matrixInputs.length === 4) {
        const nextMat = matrixInputs.map(inp => inp.valueAsNumber);
        if (nextMat.every(v => Number.isFinite(v) && Math.abs(v) <= 5)) mat = nextMat;
      }
      if (!bad.some(Boolean)) { values = next; render(); }
    }
    inputs.forEach(input => input.addEventListener('input', readInputs));
    if (scalarInput) scalarInput.addEventListener('input', readInputs);
    matrixInputs.forEach(input => input.addEventListener('input', readInputs));
    if (presetSelect) {
      presetSelect.addEventListener('change', () => {
        const p = MATRIX_PRESETS[presetSelect.value] || MATRIX_PRESETS.identity;
        matrixInputs.forEach((inp, idx) => { inp.value = p[idx]; });
        readInputs();
      });
    }
    find('[data-vector-reset]').addEventListener('click', () => {
      inputs.forEach((input,index) => { input.value = defaults[index]; });
      if (scalarInput) scalarInput.value = '1.5';
      if (presetSelect) presetSelect.value = 'identity';
      matrixInputs.forEach((inp, idx) => { inp.value = MATRIX_PRESETS.identity[idx]; });
      readInputs();
    });
    plot.addEventListener('pointerdown', event => {
      if (!event.target.hasAttribute('data-vector-handle')) return;
      drag = Number(event.target.getAttribute('data-vector-handle'));
      plot.setPointerCapture(event.pointerId);
    });
    plot.addEventListener('pointermove', event => {
      if (drag === null) return;
      const p = new DOMPoint(event.clientX,event.clientY).matrixTransform(plot.getScreenCTM().inverse());
      const limit = value => Math.max(-10,Math.min(10,Math.round(value*10)/10));
      inputs[drag].value = limit((p.x-240)/7);
      inputs[drag+1].value = limit((160-p.y)/7);
      readInputs();
    });
    plot.addEventListener('lostpointercapture', () => { drag = null; });
    render();
  }
  function mountVectorSpace(host) {
    const presets = {
      identity: [1,0,0,0,1,0,0,0,1],
      rotate: [0,-1,0,1,0,0,0,0,1],
      scale: [2,0,0,0,0.5,0,0,0,1.5],
      project: [1,0,0,0,1,0,0,0,0]
    };
    const fields = (label, values, names) => `<fieldset class="visitor-vector-fields mb-12"><legend>${label}</legend><div class="vector-space-fields">${values.map((value,i) => `<label>${names[i]}<input class="mini-num-input" type="number" step="any" min="-10" max="10" value="${value}" required></label>`).join('')}</div></fieldset>`;
    host.innerHTML = `<h2 class="mb-12">Vector & phép biến đổi trong R³</h2>
      <div class="world-stage-grid">
        <div><div class="viewport-3d-wrap visitor-vector-plot"><svg viewBox="0 0 480 320" role="img" aria-label="Các vector và ảnh của chúng trong không gian 3D"></svg></div><p class="text-soft mt-12">Hình chiếu trục đo của hệ Oxyz. Nhập tọa độ hoặc chỉnh ma trận để thay đổi đồ thị.</p></div>
        <div>${fields('Vector u',[2,1,2],['uₓ','uᵧ','u𝓏'])}${fields('Vector v',[1,2,-1],['vₓ','vᵧ','v𝓏'])}
        ${fields('Nhân vô hướng',[1.5],['k'])}
        <label class="form-label">Ma trận mẫu<select class="form-select mb-12"><option value="identity">Đơn vị I₃</option><option value="rotate">Xoay 90° quanh Oz</option><option value="scale">Co dãn theo ba trục</option><option value="project">Chiếu lên mặt phẳng Oxy</option><option value="custom">Tự nhập</option></select></label>
        ${fields('Ma trận A (theo hàng)',presets.identity,['a₁₁','a₁₂','a₁₃','a₂₁','a₂₂','a₂₃','a₃₁','a₃₂','a₃₃'])}
        <div class="live-readout-box" data-space-result></div><p class="text-soft" data-space-error role="status" hidden>Nhập số hợp lệ từ −10 đến 10; đồ thị giữ kết quả gần nhất.</p></div>
      </div>`;
    const graph = find('svg', host);
    const inputs = all('input', host);
    const preset = find('select', host);
    const error = find('[data-space-error]', host);
    const fmt = x => Number(x.toPrecision(5));
    function render() {
      const values = inputs.map(input => input.valueAsNumber);
      error.hidden = inputs.every(input => input.validity.valid);
      if (!error.hidden) return;
      const [ux,uy,uz,vx,vy,vz,k,...a] = values;
      const u = [ux,uy,uz], v = [vx,vy,vz];
      const sum = u.map((x,i) => x+v[i]);
      const scaled = u.map(x => k*x);
      const image = [0,3,6].map(row => u.reduce((total,x,i) => total+a[row+i]*x,0));
      const vectors = [[u,'u','#a3e635'],[v,'v','#38bdf8'],[sum,'u + v','#fde047'],[scaled,'k·u','#f472b6'],[image,'A·u','#fb923c']];
      const project = ([x,y,z]) => [0.87*(x-y),0.5*(x+y)-z];
      const scale = 126 / Math.max(5,...vectors.flatMap(([p]) => project(p).map(Math.abs)));
      const point = p => project(p).map((x,i) => [240,160][i]+scale*x);
      const draw = (tag,attrs,text) => {
        const element = document.createElementNS('http://www.w3.org/2000/svg',tag);
        Object.entries(attrs).forEach(([name,value]) => element.setAttribute(name,value));
        if (text) element.textContent = text;
        graph.append(element);
      };
      const line = (from,to,stroke,width,dash='none') => {
        const [x1,y1] = point(from), [x2,y2] = point(to);
        draw('line',{x1,y1,x2,y2,stroke,'stroke-width':width,'stroke-dasharray':dash});
      };
      const zero = [0,0,0], radius = 108/scale;
      graph.replaceChildren();
      [0,1,2].forEach(axis => {
        const dir = zero.map((_,i) => i === axis ? radius : 0);
        line(dir.map(x => -x),dir,'#8293ac',1);
        const [x,y] = point(dir);
        draw('text',{x:x+6,y:y-5,fill:'#cbd5e1'},'xyz'[axis]);
      });
      line(u,sum,'#8293ac',1,'4 4'); line(v,sum,'#8293ac',1,'4 4');
      vectors.forEach(([p,label,color],i) => {
        const [x,y] = point(p), angle = Math.atan2(y-160,x-240);
        line(zero,p,color,2,i > 1 ? '5 3' : 'none');
        if (Math.hypot(x-240,y-160) > 4) draw('polygon',{fill:color,points:`${x},${y} ${x-9*Math.cos(angle-.5)},${y-9*Math.sin(angle-.5)} ${x-9*Math.cos(angle+.5)},${y-9*Math.sin(angle+.5)}`});
        draw('text',{x:x+6,y:y-8+(i%2)*17,fill:color,'font-size':13},label);
      });
      const tuple = p => `(${p.map(fmt).join(', ')})`;
      find('[data-space-result]', host).textContent = `u + v = ${tuple(sum)} · k·u = ${tuple(scaled)} · A·u = ${tuple(image)}`;
    }
    inputs.forEach((input,i) => input.addEventListener('input', () => { if (i >= 7) preset.value = 'custom'; render(); }));
    preset.addEventListener('change', () => {
      if (presets[preset.value]) inputs.slice(7).forEach((input,i) => { input.value = presets[preset.value][i]; });
      render();
    });
    render();
  }

  const quiz = find('#visitor-quiz');
  if (!quiz) return;
  const questions = [
    ['Cho u = (3, 1) và v = (1, 2). Tổng u + v là gì?', ['(4, 3)', '(3, 2)', '(2, −1)'], 0, 'Cộng theo từng tọa độ: (3 + 1, 1 + 2).'],
    ['Hai vector khác 0 cùng phương sinh ra không gian có số chiều bao nhiêu?', ['0', '1', '2'], 1, 'Mọi tổ hợp tuyến tính đều nằm trên cùng một đường thẳng qua gốc.'],
    ['Khi nào hai vector trong R² tạo thành một cơ sở của R²?', ['Khi cả hai có độ dài bằng 1', 'Khi định thức bằng 0', 'Khi định thức khác 0'], 2, 'Định thức khác 0 nghĩa là hai vector độc lập tuyến tính và sinh ra R².'],
    ['Theo định lý Kronecker–Capelli, hệ Ax = b có nghiệm khi nào?', ['r(A) < r([A|b])', 'r(A) = r([A|b])', 'det(A) = 0'], 1, 'Hệ có nghiệm khi và chỉ khi hạng ma trận hệ số bằng hạng ma trận mở rộng.'],
    ['Ma trận chiếu P = A(AᵀA)⁻¹Aᵀ thỏa mãn tính chất nào?', ['Pᵀ = P và P² = P', 'Pᵀ = −P', 'det(P) = 1 luôn đúng'], 0, 'Ma trận chiếu trực giao luôn đối xứng và lũy đẳng.'],
    ['Trong phân tích SVD A = UΣVᵀ, các giá trị suy biến σᵢ bằng gì?', ['Trị riêng của A', 'Căn bậc hai trị riêng dương của AᵀA', 'Định thức của A'], 1, 'σᵢ = √λᵢ với λᵢ là các trị riêng dương của AᵀA (và AAᵀ).']
  ];
  const get = name => find(`[data-quiz-${name}]`, quiz);
  const form = get('form');
  let index = 0, points = 0, checked = false;
  function show() {
    checked = false;
    get('choices').hidden = index === questions.length;
    get('check').hidden = index === questions.length;
    get('next').hidden = true;
    get('reset').hidden = index !== questions.length;
    get('feedback').hidden = index !== questions.length;
    get('progress').textContent = index < questions.length ? `Câu ${index+1}/${questions.length}` : `Kết quả: ${points}/${questions.length}`;
    if (index === questions.length) { get('feedback').textContent = `Bạn trả lời đúng ${points}/${questions.length} câu.`; return; }
    const [question, options] = questions[index];
    get('question').textContent = question;
    get('options').replaceChildren(...options.map((option, i) => {
      const label = document.createElement('label');
      label.className = 'visitor-quiz-option';
      const input = document.createElement('input');
      Object.assign(input, { type:'radio', name:'quiz-answer', value:String(i), required:true });
      label.append(input, option);
      return label;
    }));
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (checked || index >= questions.length) return;
    const selected = new FormData(form).get('quiz-answer');
    if (selected === null) return;
    checked = true;
    const correct = Number(selected) === questions[index][2];
    if (correct) points++;
    all('input', form).forEach(input => { input.disabled = true; });
    get('feedback').textContent = (correct ? 'Chính xác. ' : 'Chưa đúng. ') + questions[index][3];
    get('feedback').hidden = false;
    get('check').hidden = true;
    get('next').hidden = false;
    get('next').textContent = index + 1 === questions.length ? 'Xem kết quả' : 'Câu tiếp theo →';
    get('next').focus();
  });
  get('next').addEventListener('click', () => { if (checked) { index++; show(); } });
  get('reset').addEventListener('click', () => { index = 0; points = 0; show(); });
  show();
})();
