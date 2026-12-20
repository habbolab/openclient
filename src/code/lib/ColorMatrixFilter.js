var ColorMatrixFilter = class extends FilterExport {
  static {
    __name(this, "ColorMatrixFilter");
  }
  constructor(e = {}) {
    let uniformGroupExport = new UniformGroupExport({
      uColorMatrix: { value: [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0], type: "f32", size: 20 },
      uAlpha: { value: 1, type: "f32" },
    });
    let r = GpuProgram.from({
      vertex: { source: colorMatrixWgsl, entryPoint: "mainVertex" },
      fragment: { source: colorMatrixWgsl, entryPoint: "mainFragment" },
    });
    let a = GlProgramExport.from({
      vertex: defaultFilterVertex,
      fragment: colorMatrixFragment,
      name: "color-matrix-filter",
    });
    super({ ...e, gpuProgram: r, glProgram: a, resources: { colorMatrixUniforms: uniformGroupExport } });
    this.alpha = 1;
  }
  _loadMatrix(e, t = false) {
    if (t) {
      let r = [...e];
      this._multiply(r, this.matrix, e);
      this.resources.colorMatrixUniforms.uniforms.uColorMatrix = r;
    } else this.resources.colorMatrixUniforms.uniforms.uColorMatrix = e;
    this.resources.colorMatrixUniforms.update();
  }
  _multiply(e, t, r) {
    e[0] = t[0] * r[0] + t[1] * r[5] + t[2] * r[10] + t[3] * r[15];
    e[1] = t[0] * r[1] + t[1] * r[6] + t[2] * r[11] + t[3] * r[16];
    e[2] = t[0] * r[2] + t[1] * r[7] + t[2] * r[12] + t[3] * r[17];
    e[3] = t[0] * r[3] + t[1] * r[8] + t[2] * r[13] + t[3] * r[18];
    e[4] = t[0] * r[4] + t[1] * r[9] + t[2] * r[14] + t[3] * r[19] + t[4];
    e[5] = t[5] * r[0] + t[6] * r[5] + t[7] * r[10] + t[8] * r[15];
    e[6] = t[5] * r[1] + t[6] * r[6] + t[7] * r[11] + t[8] * r[16];
    e[7] = t[5] * r[2] + t[6] * r[7] + t[7] * r[12] + t[8] * r[17];
    e[8] = t[5] * r[3] + t[6] * r[8] + t[7] * r[13] + t[8] * r[18];
    e[9] = t[5] * r[4] + t[6] * r[9] + t[7] * r[14] + t[8] * r[19] + t[9];
    e[10] = t[10] * r[0] + t[11] * r[5] + t[12] * r[10] + t[13] * r[15];
    e[11] = t[10] * r[1] + t[11] * r[6] + t[12] * r[11] + t[13] * r[16];
    e[12] = t[10] * r[2] + t[11] * r[7] + t[12] * r[12] + t[13] * r[17];
    e[13] = t[10] * r[3] + t[11] * r[8] + t[12] * r[13] + t[13] * r[18];
    e[14] = t[10] * r[4] + t[11] * r[9] + t[12] * r[14] + t[13] * r[19] + t[14];
    e[15] = t[15] * r[0] + t[16] * r[5] + t[17] * r[10] + t[18] * r[15];
    e[16] = t[15] * r[1] + t[16] * r[6] + t[17] * r[11] + t[18] * r[16];
    e[17] = t[15] * r[2] + t[16] * r[7] + t[17] * r[12] + t[18] * r[17];
    e[18] = t[15] * r[3] + t[16] * r[8] + t[17] * r[13] + t[18] * r[18];
    e[19] = t[15] * r[4] + t[16] * r[9] + t[17] * r[14] + t[18] * r[19] + t[19];
    return e;
  }
  brightness(e, t) {
    let r = [e, 0, 0, 0, 0, 0, e, 0, 0, 0, 0, 0, e, 0, 0, 0, 0, 0, 1, 0];
    this._loadMatrix(r, t);
  }
  tint(e, t) {
    let [r, a, s] = ___a.shared.setValue(e).toArray();
    let o = [r, 0, 0, 0, 0, 0, a, 0, 0, 0, 0, 0, s, 0, 0, 0, 0, 0, 1, 0];
    this._loadMatrix(o, t);
  }
  greyscale(e, t) {
    let r = [e, e, e, 0, 0, e, e, e, 0, 0, e, e, e, 0, 0, 0, 0, 0, 1, 0];
    this._loadMatrix(r, t);
  }
  grayscale(e, t) {
    this.greyscale(e, t);
  }
  blackAndWhite(e) {
    let t = [0.3, 0.6, 0.1, 0, 0, 0.3, 0.6, 0.1, 0, 0, 0.3, 0.6, 0.1, 0, 0, 0, 0, 0, 1, 0];
    this._loadMatrix(t, e);
  }
  hue(e, t) {
    e = ((e || 0) / 180) * Math.PI;
    let r = Math.cos(e);
    let a = Math.sin(e);
    let sqrt = Math.sqrt;
    let o = 1 / 3;
    let d = sqrt(o);
    let c = r + (1 - r) * o;
    let f = o * (1 - r) - d * a;
    let l = o * (1 - r) + d * a;
    let b = o * (1 - r) + d * a;
    let _ = r + o * (1 - r);
    let u = o * (1 - r) - d * a;
    let p = o * (1 - r) - d * a;
    let m = o * (1 - r) + d * a;
    let v = r + o * (1 - r);
    let w = [c, f, l, 0, 0, b, _, u, 0, 0, p, m, v, 0, 0, 0, 0, 0, 1, 0];
    this._loadMatrix(w, t);
  }
  contrast(e, t) {
    let r = (e || 0) + 1;
    let a = -0.5 * (r - 1);
    let s = [r, 0, 0, 0, a, 0, r, 0, 0, a, 0, 0, r, 0, a, 0, 0, 0, 1, 0];
    this._loadMatrix(s, t);
  }
  saturate(e = 0, t) {
    let r = (e * 2) / 3 + 1;
    let a = (r - 1) * -0.5;
    let s = [r, a, a, 0, 0, a, r, a, 0, 0, a, a, r, 0, 0, 0, 0, 0, 1, 0];
    this._loadMatrix(s, t);
  }
  desaturate() {
    this.saturate(-1);
  }
  negative(e) {
    let t = [-1, 0, 0, 1, 0, 0, -1, 0, 1, 0, 0, 0, -1, 1, 0, 0, 0, 0, 1, 0];
    this._loadMatrix(t, e);
  }
  sepia(e) {
    let t = [
      0.393, 0.7689999, 0.18899999, 0, 0, 0.349, 0.6859999, 0.16799999, 0, 0, 0.272, 0.5339999, 0.13099999, 0, 0, 0, 0,
      0, 1, 0,
    ];
    this._loadMatrix(t, e);
  }
  technicolor(e) {
    let t = [
      1.9125277891456083, -0.8545344976951645, -0.09155508482755585, 0, 0.046249425232852304, -0.3087833385928097,
      1.7658908555458428, -0.10601743074722245, 0, -0.2758903984886823, -0.231103377548616, -0.7501899197440212,
      1.847597816108189, 0, 0.12137623870388682, 0, 0, 0, 1, 0,
    ];
    this._loadMatrix(t, e);
  }
  polaroid(e) {
    let t = [1.438, -0.062, -0.062, 0, 0, -0.122, 1.378, -0.122, 0, 0, -0.016, -0.016, 1.483, 0, 0, 0, 0, 0, 1, 0];
    this._loadMatrix(t, e);
  }
  toBGR(e) {
    let t = [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0];
    this._loadMatrix(t, e);
  }
  kodachrome(e) {
    let t = [
      1.1285582396593525, -0.3967382283601348, -0.03992559172921793, 0, 0.24991995145868634, -0.16404339962244616,
      1.0835251566291304, -0.05498805115633132, 0, 0.09698983488904393, -0.16786010706155763, -0.5603416277695248,
      1.6014850761964943, 0, 0.13972481597886063, 0, 0, 0, 1, 0,
    ];
    this._loadMatrix(t, e);
  }
  browni(e) {
    let t = [
      0.5997023498159715, 0.34553243048391263, -0.2708298674538042, 0, 0.1860075629647401, -0.037703249837783157,
      0.8609577587992641, 0.15059552388459913, 0, -0.14497417640467167, 0.24113635128153335, -0.07441037908422492,
      0.44972182064877153, 0, -0.029655197167024642, 0, 0, 0, 1, 0,
    ];
    this._loadMatrix(t, e);
  }
  vintage(e) {
    let t = [
      0.6279345635605994, 0.3202183420819367, -0.03965408211312453, 0, 0.037848179746251466, 0.02578397704808868,
      0.6441188644374771, 0.03259127616149294, 0, 0.029265996770472907, 0.0466055556782719, -0.0851232987247891,
      0.5241648018700465, 0, 0.020232119953863904, 0, 0, 0, 1, 0,
    ];
    this._loadMatrix(t, e);
  }
  colorTone(e, t, r, a, s) {
    if (!e) {
      e = 0.2;
    }
    if (!t) {
      t = 0.15;
    }
    if (!r) {
      r = 16770432;
    }
    if (!a) {
      a = 3375104;
    }
    let shared = ___a.shared;
    let [d, c, f] = shared.setValue(r).toArray();
    let [l, b, _] = shared.setValue(a).toArray();
    let u = [0.3, 0.59, 0.11, 0, 0, d, c, f, e, 0, l, b, _, t, 0, d - l, c - b, f - _, 0, 0];
    this._loadMatrix(u, s);
  }
  night(e, t) {
    if (!e) {
      e = 0.1;
    }
    let r = [e * -2, -e, 0, 0, 0, -e, 0, e, 0, 0, 0, e, e * 2, 0, 0, 0, 0, 0, 1, 0];
    this._loadMatrix(r, t);
  }
  predator(e, t) {
    let r = [
      11.224130630493164 * e,
      -4.794486999511719 * e,
      -2.8746118545532227 * e,
      0 * e,
      0.40342438220977783 * e,
      -3.6330697536468506 * e,
      9.193157196044922 * e,
      -2.951810836791992 * e,
      0 * e,
      -1.316135048866272 * e,
      -3.2184197902679443 * e,
      -4.2375030517578125 * e,
      7.476448059082031 * e,
      0 * e,
      0.8044459223747253 * e,
      0,
      0,
      0,
      1,
      0,
    ];
    this._loadMatrix(r, t);
  }
  lsd(e) {
    let t = [2, -0.4, 0.5, 0, 0, -0.5, 2, -0.4, 0, 0, -0.4, -0.5, 3, 0, 0, 0, 0, 0, 1, 0];
    this._loadMatrix(t, e);
  }
  reset() {
    let e = [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0];
    this._loadMatrix(e, false);
  }
  get matrix() {
    return this.resources.colorMatrixUniforms.uniforms.uColorMatrix;
  }
  set matrix(e) {
    this.resources.colorMatrixUniforms.uniforms.uColorMatrix = e;
  }
  get alpha() {
    return this.resources.colorMatrixUniforms.uniforms.uAlpha;
  }
  set alpha(e) {
    this.resources.colorMatrixUniforms.uniforms.uAlpha = e;
  }
};
initBuffer();
initBufferUsage();
initGeometry();
initDeprecation();
