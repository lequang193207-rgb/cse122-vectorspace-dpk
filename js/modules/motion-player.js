(function () {
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function smoothstep(edge0, edge1, x) {
    const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function createVectorArrow(fromVec, toVec, color, shaftRadius) {
    const group = new THREE.Group();
    const dir = new THREE.Vector3().subVectors(toVec, fromVec);
    const len = dir.length();
    if (len < 0.001) return group;

    const r = shaftRadius || 0.048;
    const headLen = Math.min(0.32, len * 0.34);
    const shaftLen = Math.max(0.01, len - headLen);

    const shaftGeo = new THREE.CylinderGeometry(r, r, shaftLen, 14);
    const headGeo = new THREE.ConeGeometry(r * 2.5, headLen, 16);
    const mat = new THREE.MeshStandardMaterial({
      color: color,
      emissive: color,
      emissiveIntensity: 0.25,
      roughness: 0.32,
      metalness: 0.18
    });

    const shaft = new THREE.Mesh(shaftGeo, mat);
    shaft.position.y = shaftLen / 2;
    const head = new THREE.Mesh(headGeo, mat);
    head.position.y = shaftLen + headLen / 2;

    const arrow = new THREE.Group();
    arrow.add(shaft);
    arrow.add(head);

    const up = new THREE.Vector3(0, 1, 0);
    const quat = new THREE.Quaternion().setFromUnitVectors(up, dir.clone().normalize());
    arrow.quaternion.copy(quat);
    arrow.position.copy(fromVec);
    group.add(arrow);
    return group;
  }

  function createDashedSegment(a, b, color) {
    const geo = new THREE.BufferGeometry().setFromPoints([a, b]);
    const mat = new THREE.LineDashedMaterial({
      color: color,
      dashSize: 0.16,
      gapSize: 0.1,
      transparent: true,
      opacity: 0.85
    });
    const line = new THREE.Line(geo, mat);
    line.computeLineDistances();
    return line;
  }

  function createAngleArc(v1, v2, radius, color) {
    const group = new THREE.Group();
    const n1 = v1.clone().normalize();
    const n2 = v2.clone().normalize();
    const dot = clamp(n1.dot(n2), -1, 1);
    const angle = Math.acos(dot);
    if (angle < 0.03) {
      return { group: group, degrees: 0 };
    }
    const points = [];
    const steps = 28;
    for (let i = 0; i <= steps; i += 1) {
      const f = i / steps;
      const p = new THREE.Vector3().lerpVectors(n1, n2, f).normalize().multiplyScalar(radius);
      points.push(p);
    }
    const geo = new THREE.BufferGeometry().setFromPoints(points);
    const mat = new THREE.LineBasicMaterial({ color: color || 0xfde047, linewidth: 2 });
    group.add(new THREE.Line(geo, mat));

    const fillPts = [new THREE.Vector3(0, 0, 0)].concat(points);
    const fillPos = [];
    for (let i = 1; i < fillPts.length - 1; i += 1) {
      fillPos.push(0, 0, 0, fillPts[i].x, fillPts[i].y, fillPts[i].z, fillPts[i + 1].x, fillPts[i + 1].y, fillPts[i + 1].z);
    }
    const fillGeo = new THREE.BufferGeometry();
    fillGeo.setAttribute("position", new THREE.Float32BufferAttribute(fillPos, 3));
    const fillMat = new THREE.MeshBasicMaterial({
      color: color || 0xfde047,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide
    });
    group.add(new THREE.Mesh(fillGeo, fillMat));
    return { group: group, degrees: Math.round((angle * 180) / Math.PI) };
  }

  function createTransformedBox(c1, c2, c3, color, opacity) {
    const group = new THREE.Group();
    const o = new THREE.Vector3(0, 0, 0);
    const p1 = c1.clone();
    const p2 = c2.clone();
    const p3 = c3.clone();
    const p12 = c1.clone().add(c2);
    const p13 = c1.clone().add(c3);
    const p23 = c2.clone().add(c3);
    const p123 = c1.clone().add(c2).add(c3);

    const faces = [
      [o, p1, p12, p2],
      [p3, p13, p123, p23],
      [o, p1, p13, p3],
      [p2, p12, p123, p23],
      [o, p2, p23, p3],
      [p1, p12, p123, p13]
    ];
    const verts = [];
    faces.forEach(function (f) {
      verts.push(
        f[0].x, f[0].y, f[0].z, f[1].x, f[1].y, f[1].z, f[2].x, f[2].y, f[2].z,
        f[0].x, f[0].y, f[0].z, f[2].x, f[2].y, f[2].z, f[3].x, f[3].y, f[3].z
      );
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({
      color: color,
      transparent: true,
      opacity: opacity || 0.36,
      side: THREE.DoubleSide,
      roughness: 0.25
    });
    group.add(new THREE.Mesh(geo, mat));

    const edges = [
      [o, p1], [o, p2], [o, p3],
      [p1, p12], [p1, p13], [p2, p12], [p2, p23],
      [p3, p13], [p3, p23], [p12, p123], [p13, p123], [p23, p123]
    ];
    const edgeVerts = [];
    edges.forEach(function (e) {
      edgeVerts.push(e[0].x, e[0].y, e[0].z, e[1].x, e[1].y, e[1].z);
    });
    const edgeGeo = new THREE.BufferGeometry();
    edgeGeo.setAttribute("position", new THREE.Float32BufferAttribute(edgeVerts, 3));
    group.add(new THREE.LineSegments(edgeGeo, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 })));
    return group;
  }

  function createDeformedGrid(matrixFn, color) {
    const verts = [];
    const range = 2;
    for (let i = -range; i <= range; i += 1) {
      const a1 = matrixFn(new THREE.Vector3(i, 0, -range));
      const b1 = matrixFn(new THREE.Vector3(i, 0, range));
      verts.push(a1.x, a1.y, a1.z, b1.x, b1.y, b1.z);

      const a2 = matrixFn(new THREE.Vector3(-range, 0, i));
      const b2 = matrixFn(new THREE.Vector3(range, 0, i));
      verts.push(a2.x, a2.y, a2.z, b2.x, b2.y, b2.z);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
    return new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: color, transparent: true, opacity: 0.72 }));
  }

  function createPlaneMesh(normal, d, size, color, opacity) {
    const geo = new THREE.PlaneGeometry(size, size);
    const mat = new THREE.MeshStandardMaterial({
      color: color,
      transparent: true,
      opacity: opacity || 0.34,
      side: THREE.DoubleSide,
      roughness: 0.3
    });
    const mesh = new THREE.Mesh(geo, mat);
    const n = normal.clone().normalize();
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
    mesh.quaternion.copy(quat);
    mesh.position.copy(n.clone().multiplyScalar(d));
    const border = new THREE.LineSegments(
      new THREE.EdgesGeometry(geo),
      new THREE.LineBasicMaterial({ color: color, transparent: true, opacity: 0.85 })
    );
    mesh.add(border);
    return mesh;
  }

  function LinearMotionPlayer(container, options) {
    this.container = container;
    this.options = options || {};
    this.progress = 0;
    this.isPlaying = true;
    this.speed = 1.0;
    this.showAngleArc = true;
    this.scenarioKey = "vec-parallelogram";
    this.topicTheme = {
      sceneBg: "#053b2d",
      gridColor: "#10b981",
      lightColor: "#6ee7b7",
      accent: "#34d399"
    };
    this.orbit = { theta: 0.72, phi: 1.05, radius: 7.4 };
    this.targetOrbit = { theta: 0.72, phi: 1.05, radius: 7.4 };
    this.dragging = false;
    this.lastMouse = { x: 0, y: 0 };
    this.lastAngleDeg = 0;
    this.lastTimestamp = 0;
    this.disposed = false;
    this.customParams = {
      enabled: false,
      u: { x: 2.0, y: 1.0, z: 0.6 },
      v: { x: 0.7, y: 2.0, z: 1.0 },
      matrix: [1.5, 0.4, 0, 0.2, 1.3, 0.2, 0, 0.1, 1.1]
    };

    this.initScene();
    this.bindEvents();
    this.renderScenario();
    this.updateCamera();
    this.renderer.render(this.scene, this.camera);
    this.animate(0);
  }

  LinearMotionPlayer.prototype.initScene = function () {
    const w = this.container.clientWidth || 640;
    const h = this.container.clientHeight || 420;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(this.topicTheme.sceneBg);

    this.camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 100);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.container.innerHTML = "";
    this.container.appendChild(this.renderer.domElement);

    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.68);
    this.scene.add(this.ambientLight);

    this.keyLight = new THREE.DirectionalLight(0xffffff, 0.92);
    this.keyLight.position.set(6, 9, 7);
    this.scene.add(this.keyLight);

    this.accentLight = new THREE.PointLight(new THREE.Color(this.topicTheme.lightColor), 1.15, 24);
    this.accentLight.position.set(-5, 4, -5);
    this.scene.add(this.accentLight);

    this.rootGroup = new THREE.Group();
    this.scene.add(this.rootGroup);

    this.axesGroup = new THREE.Group();
    this.dynamicGroup = new THREE.Group();
    this.rootGroup.add(this.axesGroup);
    this.rootGroup.add(this.dynamicGroup);

    this.rebuildAxesAndGrid();
    this.updateCamera();
  };

  LinearMotionPlayer.prototype.rebuildAxesAndGrid = function () {
    while (this.axesGroup.children.length) {
      this.axesGroup.remove(this.axesGroup.children[0]);
    }
    const gridHex = new THREE.Color(this.topicTheme.gridColor);
    const subHex = new THREE.Color(this.topicTheme.sceneBg).lerp(gridHex, 0.45);
    const grid = new THREE.GridHelper(10, 10, gridHex, subHex);
    grid.position.y = -0.01;
    this.axesGroup.add(grid);

    const o = new THREE.Vector3(0, 0, 0);
    this.axesGroup.add(createVectorArrow(o, new THREE.Vector3(3.4, 0, 0), 0xf87171, 0.028));
    this.axesGroup.add(createVectorArrow(o, new THREE.Vector3(0, 3.4, 0), 0x4ade80, 0.028));
    this.axesGroup.add(createVectorArrow(o, new THREE.Vector3(0, 0, 3.4), 0x38bdf8, 0.028));
  };

  LinearMotionPlayer.prototype.applyTheme = function (theme) {
    if (!theme) return;
    this.topicTheme = Object.assign({}, this.topicTheme, theme);
    this.scene.background = new THREE.Color(this.topicTheme.sceneBg);
    this.accentLight.color = new THREE.Color(this.topicTheme.lightColor || this.topicTheme.accent);
    this.rebuildAxesAndGrid();
    this.renderScenario();
  };

  LinearMotionPlayer.prototype.setScenario = function (scenarioKey) {
    this.scenarioKey = scenarioKey;
    this.progress = 0;
    this.renderScenario();
  };

  LinearMotionPlayer.prototype.setCustomParams = function (params) {
    if (!params) return;
    this.customParams = {
      enabled: true,
      u: params.u || this.customParams.u,
      v: params.v || this.customParams.v,
      matrix: params.matrix || this.customParams.matrix
    };
    this.renderScenario();
  };

  LinearMotionPlayer.prototype.resetCustomParams = function () {
    this.customParams.enabled = false;
    this.renderScenario();
  };

  LinearMotionPlayer.prototype.setProgress = function (val) {
    this.progress = clamp(val, 0, 1);
    this.renderScenario();
  };

  LinearMotionPlayer.prototype.setPlaying = function (playing) {
    this.isPlaying = playing;
  };

  LinearMotionPlayer.prototype.setSpeed = function (speed) {
    this.speed = speed;
  };

  LinearMotionPlayer.prototype.setAngleArcVisible = function (visible) {
    this.showAngleArc = visible;
    this.renderScenario();
  };

  LinearMotionPlayer.prototype.setCameraPreset = function (preset) {
    if (preset === "front") {
      this.targetOrbit = { theta: 0.12, phi: 1.32, radius: 7.4 };
    } else if (preset === "side") {
      this.targetOrbit = { theta: 1.54, phi: 1.25, radius: 7.4 };
    } else if (preset === "top") {
      this.targetOrbit = { theta: 0.45, phi: 0.28, radius: 8.2 };
    }
  };

  LinearMotionPlayer.prototype.updateCamera = function () {
    this.orbit.theta = lerp(this.orbit.theta, this.targetOrbit.theta, 0.14);
    this.orbit.phi = lerp(this.orbit.phi, this.targetOrbit.phi, 0.14);
    this.orbit.radius = lerp(this.orbit.radius, this.targetOrbit.radius, 0.14);
    const r = this.orbit.radius;
    const sinPhi = Math.sin(this.orbit.phi);
    this.camera.position.set(
      r * sinPhi * Math.sin(this.orbit.theta),
      r * Math.cos(this.orbit.phi),
      r * sinPhi * Math.cos(this.orbit.theta)
    );
    this.camera.lookAt(0, 0.6, 0);
  };

  LinearMotionPlayer.prototype.bindEvents = function () {
    const self = this;
    const dom = this.renderer.domElement;

    dom.addEventListener("pointerdown", function (e) {
      self.dragging = true;
      self.lastMouse.x = e.clientX;
      self.lastMouse.y = e.clientY;
    });

    window.addEventListener("pointermove", function (e) {
      if (!self.dragging) return;
      const dx = e.clientX - self.lastMouse.x;
      const dy = e.clientY - self.lastMouse.y;
      self.lastMouse.x = e.clientX;
      self.lastMouse.y = e.clientY;
      self.targetOrbit.theta -= dx * 0.008;
      self.targetOrbit.phi = clamp(self.targetOrbit.phi - dy * 0.008, 0.18, 2.55);
    });

    window.addEventListener("pointerup", function () {
      self.dragging = false;
    });

    dom.addEventListener("wheel", function (e) {
      e.preventDefault();
      self.targetOrbit.radius = clamp(self.targetOrbit.radius + e.deltaY * 0.005, 4.2, 12.5);
    }, { passive: false });

    this.resizeHandler = function () {
      if (!self.container || self.disposed) return;
      const w = self.container.clientWidth || 640;
      const h = self.container.clientHeight || 420;
      self.camera.aspect = w / h;
      self.camera.updateProjectionMatrix();
      self.renderer.setSize(w, h);
    };
    window.addEventListener("resize", this.resizeHandler);
  };

  LinearMotionPlayer.prototype.clearDynamic = function () {
    while (this.dynamicGroup.children.length) {
      this.dynamicGroup.remove(this.dynamicGroup.children[0]);
    }
  };

  LinearMotionPlayer.prototype.renderScenario = function () {
    this.clearDynamic();
    const t = this.progress;
    const p1 = smoothstep(0, 0.33, t);
    const p2 = smoothstep(0.33, 0.68, t);
    const p3 = smoothstep(0.68, 1.0, t);
    const o = new THREE.Vector3(0, 0, 0);
    const accentHex = new THREE.Color(this.topicTheme.accent).getHex();
    let arcPair = null;

    if (this.customParams && this.customParams.enabled) {
      const cp = this.customParams;
      const uVec = new THREE.Vector3(cp.u.x, cp.u.y, cp.u.z);
      const vVec = new THREE.Vector3(cp.v.x, cp.v.y, cp.v.z);
      const m = cp.matrix;
      const isVectorMode = this.scenarioKey === "vec-parallelogram" || this.scenarioKey === "vec-projection" || this.scenarioKey === "sub-span" || this.scenarioKey === "sub-gram-schmidt";

      if (isVectorMode) {
        const uNow = uVec.clone().multiplyScalar(0.25 + 0.75 * p1);
        const vNow = vVec.clone().multiplyScalar(0.25 + 0.75 * p1);
        this.dynamicGroup.add(createVectorArrow(o, uNow, 0x34d399, 0.062));
        this.dynamicGroup.add(createVectorArrow(o, vNow, 0x38bdf8, 0.062));
        if (this.scenarioKey === "vec-projection") {
          const proj = new THREE.Vector3(uNow.x, 0, uNow.z);
          this.dynamicGroup.add(createPlaneMesh(new THREE.Vector3(0, 1, 0), 0.01, 6.0, accentHex, 0.24));
          this.dynamicGroup.add(createDashedSegment(uNow, proj, 0xfda4af));
          this.dynamicGroup.add(createVectorArrow(o, proj.clone().multiplyScalar(0.2 + 0.8 * p2), 0xfde047, 0.068));
          arcPair = [uNow, proj];
        } else {
          if (p2 > 0.02) {
            const shiftStart = uNow.clone().multiplyScalar(p2);
            this.dynamicGroup.add(createVectorArrow(shiftStart, shiftStart.clone().add(vNow), 0x7dd3fc, 0.042));
            this.dynamicGroup.add(createDashedSegment(vNow, uNow.clone().add(vNow), 0xffffff));
          }
          const sum = uNow.clone().add(vNow).multiplyScalar(0.15 + 0.85 * p3);
          this.dynamicGroup.add(createVectorArrow(o, sum, 0xfde047, 0.072));
          if (this.scenarioKey === "sub-span") {
            const normal = new THREE.Vector3().crossVectors(uNow, vNow);
            if (normal.length() > 0.05) {
              this.dynamicGroup.add(createPlaneMesh(normal.normalize(), 0, 2.2 + 2.6 * p2, accentHex, 0.24));
            }
          }
          arcPair = [uNow, vNow];
        }
      } else {
        const blend = p2;
        const m00 = lerp(1, m[0], blend), m01 = lerp(0, m[1], blend), m02 = lerp(0, m[2], blend);
        const m10 = lerp(0, m[3], blend), m11 = lerp(1, m[4], blend), m12 = lerp(0, m[5], blend);
        const m20 = lerp(0, m[6], blend), m21 = lerp(0, m[7], blend), m22 = lerp(1, m[8], blend);
        const applyMat = function (vec) {
          return new THREE.Vector3(
            m00 * vec.x + m01 * vec.y + m02 * vec.z,
            m10 * vec.x + m11 * vec.y + m12 * vec.z,
            m20 * vec.x + m21 * vec.y + m22 * vec.z
          );
        };
        this.dynamicGroup.add(createDeformedGrid(applyMat, accentHex));
        const c1 = applyMat(new THREE.Vector3(1.2, 0, 0));
        const c2 = applyMat(new THREE.Vector3(0, 1.2, 0));
        const c3 = applyMat(new THREE.Vector3(0, 0, 1.2));
        this.dynamicGroup.add(createTransformedBox(c1, c2, c3, accentHex, 0.34));
        this.dynamicGroup.add(createVectorArrow(o, c1, 0xf87171, 0.052));
        this.dynamicGroup.add(createVectorArrow(o, c2, 0x4ade80, 0.052));
        this.dynamicGroup.add(createVectorArrow(o, c3, 0x38bdf8, 0.052));
        const au = applyMat(uVec);
        this.dynamicGroup.add(createVectorArrow(o, uVec, 0x94a3b8, 0.036));
        this.dynamicGroup.add(createVectorArrow(o, au, 0xfde047, 0.07));
        arcPair = [uVec, au];
      }
    } else if (this.scenarioKey === "vec-parallelogram") {
      const u = new THREE.Vector3(2.3, 0.8, 0.6).multiplyScalar(0.3 + 0.7 * p1);
      const v = new THREE.Vector3(0.6, 2.0, 1.1).multiplyScalar(0.3 + 0.7 * p1);
      this.dynamicGroup.add(createVectorArrow(o, u, 0x34d399, 0.06));
      this.dynamicGroup.add(createVectorArrow(o, v, 0x38bdf8, 0.06));
      if (p2 > 0.02) {
        const shiftStart = u.clone().multiplyScalar(p2);
        const shiftEnd = shiftStart.clone().add(v);
        this.dynamicGroup.add(createVectorArrow(shiftStart, shiftEnd, 0x7dd3fc, 0.042));
        this.dynamicGroup.add(createDashedSegment(v, u.clone().add(v), 0xffffff));
      }
      if (p3 > 0.02) {
        const sum = u.clone().add(v).multiplyScalar(p3);
        this.dynamicGroup.add(createVectorArrow(o, sum, 0xfde047, 0.072));
      }
      arcPair = [u, v];
    } else if (this.scenarioKey === "vec-projection") {
      const v = new THREE.Vector3(2.4, 2.3, 1.4).multiplyScalar(0.3 + 0.7 * p1);
      const proj = new THREE.Vector3(v.x, 0, v.z);
      this.dynamicGroup.add(createPlaneMesh(new THREE.Vector3(0, 1, 0), 0.01, 5.4, 0x10b981, 0.24));
      this.dynamicGroup.add(createVectorArrow(o, v, 0xfde047, 0.062));
      if (p2 > 0.02) {
        const dropPt = new THREE.Vector3(v.x, lerp(v.y, 0, p2), v.z);
        this.dynamicGroup.add(createDashedSegment(v, dropPt, 0xfda4af));
        const perp = new THREE.Vector3(0, v.y * p2, 0);
        this.dynamicGroup.add(createVectorArrow(proj, proj.clone().add(perp), 0xf87171, 0.045));
      }
      if (p3 > 0.02) {
        this.dynamicGroup.add(createVectorArrow(o, proj.clone().multiplyScalar(p3), 0x34d399, 0.068));
      }
      arcPair = [v, proj];
    } else if (this.scenarioKey === "mat-transform") {
      const angle = 0.68 * p2;
      const sx = lerp(1, 1.45, p2);
      const sy = lerp(1, 1.18, p2);
      const sz = lerp(1, 0.82, p2);
      const fn = function (vec) {
        const x = vec.x * sx;
        const y = vec.y * sy;
        const z = vec.z * sz;
        return new THREE.Vector3(
          x * Math.cos(angle) - z * Math.sin(angle),
          y,
          x * Math.sin(angle) + z * Math.cos(angle)
        );
      };
      this.dynamicGroup.add(createDeformedGrid(fn, 0x4ade80));
      const e1 = fn(new THREE.Vector3(1.6, 0, 0));
      const e2 = fn(new THREE.Vector3(0, 1.6, 0));
      const e3 = fn(new THREE.Vector3(0, 0, 1.6));
      this.dynamicGroup.add(createVectorArrow(o, e1, 0xf87171, 0.06));
      this.dynamicGroup.add(createVectorArrow(o, e2, 0x4ade80, 0.06));
      this.dynamicGroup.add(createVectorArrow(o, e3, 0x38bdf8, 0.06));
      this.dynamicGroup.add(createTransformedBox(e1.clone().multiplyScalar(0.6), e2.clone().multiplyScalar(0.6), e3.clone().multiplyScalar(0.6), accentHex, 0.25));
      arcPair = [new THREE.Vector3(1.6, 0, 0), e1];
    } else if (this.scenarioKey === "mat-transpose") {
      const shearX = lerp(0.95, 0, p2);
      const shearY = lerp(0, 0.95, p2);
      const fn = function (vec) {
        return new THREE.Vector3(vec.x + shearX * vec.y, vec.y + shearY * vec.x, vec.z);
      };
      const c1 = fn(new THREE.Vector3(1.5, 0, 0));
      const c2 = fn(new THREE.Vector3(0, 1.5, 0));
      const c3 = fn(new THREE.Vector3(0, 0, 1.5));
      this.dynamicGroup.add(createTransformedBox(c1, c2, c3, 0x4ade80, 0.3));
      this.dynamicGroup.add(createVectorArrow(o, c1, 0xfde047, 0.06));
      this.dynamicGroup.add(createVectorArrow(o, c2, 0x38bdf8, 0.06));
      this.dynamicGroup.add(createVectorArrow(o, c3, 0xf87171, 0.05));
      arcPair = [c1, c2];
    } else if (this.scenarioKey === "det-volume") {
      const c1 = new THREE.Vector3(lerp(1.2, 1.85, p2), lerp(0, 0.35, p2), 0);
      const c2 = new THREE.Vector3(lerp(0, 0.45, p2), lerp(1.2, 1.65, p2), lerp(0, 0.25, p2));
      const c3 = new THREE.Vector3(0, lerp(0, 0.2, p2), lerp(1.2, 1.55, p2));
      this.dynamicGroup.add(createTransformedBox(c1, c2, c3, 0xf97316, 0.38));
      this.dynamicGroup.add(createVectorArrow(o, c1, 0xfef08a, 0.06));
      this.dynamicGroup.add(createVectorArrow(o, c2, 0xfb923c, 0.06));
      this.dynamicGroup.add(createVectorArrow(o, c3, 0x38bdf8, 0.06));
      arcPair = [c1, c2];
    } else if (this.scenarioKey === "det-singular") {
      const c1 = new THREE.Vector3(1.7, 0.2, 0.1);
      const c2 = new THREE.Vector3(0.2, 1.5, 0.2);
      const targetC3 = c1.clone().multiplyScalar(0.6).add(c2.clone().multiplyScalar(0.5));
      const c3 = new THREE.Vector3(0, 0, 1.6).lerp(targetC3, p2);
      this.dynamicGroup.add(createTransformedBox(c1, c2, c3, p3 > 0.3 ? 0xef4444 : 0xf97316, 0.36));
      this.dynamicGroup.add(createVectorArrow(o, c1, 0xfde047, 0.06));
      this.dynamicGroup.add(createVectorArrow(o, c2, 0x38bdf8, 0.06));
      this.dynamicGroup.add(createVectorArrow(o, c3, 0xf87171, 0.065));
      arcPair = [c1, c3];
    } else if (this.scenarioKey === "sys-unique") {
      const slide = lerp(1.4, 0, p2);
      this.dynamicGroup.add(createPlaneMesh(new THREE.Vector3(1, 0.6, 0.2), 0.7, 4.4, 0x38bdf8, 0.28));
      this.dynamicGroup.add(createPlaneMesh(new THREE.Vector3(-0.3, 1, 0.6), 0.8, 4.4, 0x22d3ee, 0.28));
      this.dynamicGroup.add(createPlaneMesh(new THREE.Vector3(0.4, -0.5, 1), 0.6 + slide, 4.4, 0xf59e0b, 0.32));
      const sol = new THREE.Vector3(0.62, 0.45, 0.56);
      if (p3 > 0.05) {
        const dot = new THREE.Mesh(
          new THREE.SphereGeometry(0.18 * (0.6 + 0.4 * p3), 24, 24),
          new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.75 })
        );
        dot.position.copy(sol);
        this.dynamicGroup.add(dot);
      }
      this.dynamicGroup.add(createVectorArrow(o, sol, 0xfde047, 0.05));
      arcPair = [new THREE.Vector3(1, 0.6, 0.2), new THREE.Vector3(-0.3, 1, 0.6)];
    } else if (this.scenarioKey === "sys-infinite") {
      const alignAngle = lerp(0.55, 0, p2);
      this.dynamicGroup.add(createPlaneMesh(new THREE.Vector3(1, 0, 0), 0, 4.4, 0x38bdf8, 0.26));
      this.dynamicGroup.add(createPlaneMesh(new THREE.Vector3(0, 0, 1), 0, 4.4, 0x0ea5e9, 0.26));
      this.dynamicGroup.add(createPlaneMesh(new THREE.Vector3(Math.cos(0.75 + alignAngle), alignAngle * 0.4, Math.sin(0.75 + alignAngle)), 0, 4.4, 0xf59e0b, 0.3));
      const lineGeo = new THREE.CylinderGeometry(0.055, 0.055, 4.8, 16);
      const lineMat = new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.75 });
      const lineMesh = new THREE.Mesh(lineGeo, lineMat);
      lineMesh.position.y = 0.6;
      this.dynamicGroup.add(lineMesh);
      arcPair = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(Math.cos(0.75 + alignAngle), 0, Math.sin(0.75 + alignAngle))];
    } else if (this.scenarioKey === "sub-span") {
      const u = new THREE.Vector3(2.1, 0.7, 0.3);
      const v = new THREE.Vector3(0.3, 1.1, 2.0);
      const normal = new THREE.Vector3().crossVectors(u, v).normalize();
      const spanSize = 1.2 + 3.6 * p2;
      this.dynamicGroup.add(createPlaneMesh(normal, 0, spanSize, 0xf87171, 0.28));
      this.dynamicGroup.add(createVectorArrow(o, u, 0xfde047, 0.06));
      this.dynamicGroup.add(createVectorArrow(o, v, 0x38bdf8, 0.06));
      const alpha = Math.cos(t * Math.PI * 2) * 0.9;
      const beta = Math.sin(t * Math.PI * 2) * 0.9;
      const combo = u.clone().multiplyScalar(alpha).add(v.clone().multiplyScalar(beta));
      this.dynamicGroup.add(createVectorArrow(o, combo, 0xffffff, 0.048));
      arcPair = [u, v];
    } else if (this.scenarioKey === "sub-gram-schmidt") {
      const v1 = new THREE.Vector3(2.0, 0, 0);
      const v2Start = new THREE.Vector3(1.2, 1.7, 0.2);
      const v2End = new THREE.Vector3(0, 2.0, 0);
      const v3Start = new THREE.Vector3(0.9, 0.8, 1.6);
      const v3End = new THREE.Vector3(0, 0, 2.0);
      const v2 = v2Start.clone().lerp(v2End, p2);
      const v3 = v3Start.clone().lerp(v3End, smoothstep(0.45, 0.95, t));
      this.dynamicGroup.add(createVectorArrow(o, v1, 0xfde047, 0.062));
      this.dynamicGroup.add(createVectorArrow(o, v2, 0x38bdf8, 0.062));
      this.dynamicGroup.add(createVectorArrow(o, v3, 0xf87171, 0.062));
      this.dynamicGroup.add(createDashedSegment(v2Start, v2, 0xffffff));
      arcPair = [v1, v2];
    } else if (this.scenarioKey === "map-ellipsoid") {
      const geo = new THREE.SphereGeometry(1.3, 24, 18);
      const mat = new THREE.MeshStandardMaterial({
        color: 0x14b8a6,
        wireframe: true,
        transparent: true,
        opacity: 0.72
      });
      const sphere = new THREE.Mesh(geo, mat);
      sphere.scale.set(lerp(1, 1.85, p2), lerp(1, 1.15, p2), lerp(1, 0.65, p2));
      sphere.rotation.set(0.22 * p2, 0.48 * p2, 0.18 * p2);
      sphere.position.y = 1.0;
      this.dynamicGroup.add(sphere);

      const coreMat = new THREE.MeshStandardMaterial({
        color: 0xeab308,
        transparent: true,
        opacity: 0.22,
        roughness: 0.3
      });
      const core = new THREE.Mesh(new THREE.SphereGeometry(1.28, 24, 18), coreMat);
      core.scale.copy(sphere.scale);
      core.rotation.copy(sphere.rotation);
      core.position.copy(sphere.position);
      this.dynamicGroup.add(core);

      const ax1 = new THREE.Vector3(1.3 * sphere.scale.x, 0, 0).applyEuler(sphere.rotation);
      const ax2 = new THREE.Vector3(0, 1.3 * sphere.scale.y, 0).applyEuler(sphere.rotation);
      this.dynamicGroup.add(createVectorArrow(sphere.position, sphere.position.clone().add(ax1), 0xfde047, 0.05));
      this.dynamicGroup.add(createVectorArrow(sphere.position, sphere.position.clone().add(ax2), 0x5eead4, 0.05));
      arcPair = [ax1, ax2];
    } else if (this.scenarioKey === "map-reflection") {
      const n = new THREE.Vector3(1, 0, -1).normalize();
      this.dynamicGroup.add(createPlaneMesh(n, 0, 4.6, 0x14b8a6, 0.32));
      const v = new THREE.Vector3(2.2, 1.6, 0.5);
      const dot = v.dot(n);
      const reflected = v.clone().sub(n.clone().multiplyScalar(2 * dot));
      const animated = v.clone().lerp(reflected, p2);
      this.dynamicGroup.add(createVectorArrow(o, v, 0xfde047, 0.06));
      this.dynamicGroup.add(createVectorArrow(o, animated, 0x5eead4, 0.062));
      this.dynamicGroup.add(createDashedSegment(v, animated, 0xffffff));
      arcPair = [v, animated];
    } else if (this.scenarioKey === "eig-invariant") {
      const axisDir = new THREE.Vector3(1, 1, 0).normalize();
      const lineStart = axisDir.clone().multiplyScalar(-3.2);
      const lineEnd = axisDir.clone().multiplyScalar(3.4);
      this.dynamicGroup.add(createDashedSegment(lineStart, lineEnd, 0xfde047));

      const eigVec = axisDir.clone().multiplyScalar(lerp(1.4, 2.8, p2));
      const normalStart = new THREE.Vector3(0.4, 1.6, 1.2);
      const normalEnd = new THREE.Vector3(1.6, 2.0, 0.5);
      const normalVec = normalStart.clone().lerp(normalEnd, p2);

      this.dynamicGroup.add(createVectorArrow(o, eigVec, 0xfde047, 0.072));
      this.dynamicGroup.add(createVectorArrow(o, normalStart, 0x94a3b8, 0.038));
      this.dynamicGroup.add(createVectorArrow(o, normalVec, 0xf472b6, 0.06));
      arcPair = [eigVec, normalVec];
    } else if (this.scenarioKey === "eig-power") {
      const domDir = new THREE.Vector3(1.8, 1.5, 0.4).normalize();
      this.dynamicGroup.add(createDashedSegment(domDir.clone().multiplyScalar(-1.5), domDir.clone().multiplyScalar(3.4), 0xfde047));
      const startDir = new THREE.Vector3(-0.6, 0.6, 2.1).normalize();
      const steps = 6;
      const trailPts = [];
      for (let k = 0; k <= steps; k += 1) {
        const w = Math.pow(0.52, k);
        const cur = domDir.clone().multiplyScalar(1 - w).add(startDir.clone().multiplyScalar(w)).normalize().multiplyScalar(2.4);
        trailPts.push(cur);
      }
      const trailGeo = new THREE.BufferGeometry().setFromPoints(trailPts);
      this.dynamicGroup.add(new THREE.Line(trailGeo, new THREE.LineBasicMaterial({ color: 0xc4b5fd })));

      const idxFloat = p2 * steps;
      const idx0 = Math.min(steps - 1, Math.floor(idxFloat));
      const frac = idxFloat - idx0;
      const curVec = trailPts[idx0].clone().lerp(trailPts[idx0 + 1], frac);
      this.dynamicGroup.add(createVectorArrow(o, domDir.clone().multiplyScalar(2.6), 0xfde047, 0.052));
      this.dynamicGroup.add(createVectorArrow(o, curVec, 0xf472b6, 0.068));
      arcPair = [domDir, curVec];
    }

    if (arcPair && arcPair[0].length() > 0.05 && arcPair[1].length() > 0.05) {
      const arcResult = createAngleArc(arcPair[0], arcPair[1], 0.95, 0xfde047);
      this.lastAngleDeg = arcResult.degrees;
      if (this.showAngleArc) {
        this.dynamicGroup.add(arcResult.group);
      }
    } else {
      this.lastAngleDeg = 0;
    }

    if (typeof this.options.onProgress === "function") {
      const phaseIdx = t < 0.33 ? 0 : t < 0.68 ? 1 : 2;
      this.options.onProgress(t, phaseIdx, this.lastAngleDeg);
    }
  };

  LinearMotionPlayer.prototype.animate = function (timestamp) {
    if (this.disposed) return;
    const self = this;
    const dt = this.lastTimestamp ? Math.min(0.05, (timestamp - this.lastTimestamp) / 1000) : 0.016;
    this.lastTimestamp = timestamp;

    if (this.isPlaying) {
      this.progress += (dt / 12) * this.speed;
      if (this.progress > 1) this.progress = 0;
      this.renderScenario();
    }

    this.updateCamera();
    this.renderer.render(this.scene, this.camera);
    this.rafId = window.requestAnimationFrame(function (ts) {
      self.animate(ts);
    });
  };

  LinearMotionPlayer.prototype.dispose = function () {
    this.disposed = true;
    if (this.rafId) window.cancelAnimationFrame(this.rafId);
    window.removeEventListener("resize", this.resizeHandler);
    this.renderer.dispose();
  };

  window.LinearMotionPlayer = LinearMotionPlayer;
})();
