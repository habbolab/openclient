var ColorMatrixFilter = class extends FilterExport {
  static {
    __name(this, "ColorMatrixFilter");
  }
  constructor(options = {}) {
    let uniformGroupExport = new UniformGroupExport({
      uColorMatrix: { value: [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0], type: "f32", size: 20 },
      uAlpha: { value: 1, type: "f32" },
    });
    let gpuProgram = GpuProgram.from({
      vertex: { source: colorMatrixWgsl, entryPoint: "mainVertex" },
      fragment: { source: colorMatrixWgsl, entryPoint: "mainFragment" },
    });
    let glProgram = GlProgramExport.from({
      vertex: defaultFilterVertex,
      fragment: colorMatrixFragment,
      name: "color-matrix-filter",
    });
    super({ ...options, gpuProgram, glProgram, resources: { colorMatrixUniforms: uniformGroupExport } });
    this.alpha = 1;
  }
  _loadMatrix(matrix, multiply = false) {
    if (multiply) {
      let combined = [...matrix];
      this._multiply(combined, this.matrix, matrix);
      this.resources.colorMatrixUniforms.uniforms.uColorMatrix = combined;
    } else this.resources.colorMatrixUniforms.uniforms.uColorMatrix = matrix;
    this.resources.colorMatrixUniforms.update();
  }
  _multiply(out, matrixA, matrixB) {
    out[0] = matrixA[0] * matrixB[0] + matrixA[1] * matrixB[5] + matrixA[2] * matrixB[10] + matrixA[3] * matrixB[15];
    out[1] = matrixA[0] * matrixB[1] + matrixA[1] * matrixB[6] + matrixA[2] * matrixB[11] + matrixA[3] * matrixB[16];
    out[2] = matrixA[0] * matrixB[2] + matrixA[1] * matrixB[7] + matrixA[2] * matrixB[12] + matrixA[3] * matrixB[17];
    out[3] = matrixA[0] * matrixB[3] + matrixA[1] * matrixB[8] + matrixA[2] * matrixB[13] + matrixA[3] * matrixB[18];
    out[4] =
      matrixA[0] * matrixB[4] +
      matrixA[1] * matrixB[9] +
      matrixA[2] * matrixB[14] +
      matrixA[3] * matrixB[19] +
      matrixA[4];
    out[5] = matrixA[5] * matrixB[0] + matrixA[6] * matrixB[5] + matrixA[7] * matrixB[10] + matrixA[8] * matrixB[15];
    out[6] = matrixA[5] * matrixB[1] + matrixA[6] * matrixB[6] + matrixA[7] * matrixB[11] + matrixA[8] * matrixB[16];
    out[7] = matrixA[5] * matrixB[2] + matrixA[6] * matrixB[7] + matrixA[7] * matrixB[12] + matrixA[8] * matrixB[17];
    out[8] = matrixA[5] * matrixB[3] + matrixA[6] * matrixB[8] + matrixA[7] * matrixB[13] + matrixA[8] * matrixB[18];
    out[9] =
      matrixA[5] * matrixB[4] +
      matrixA[6] * matrixB[9] +
      matrixA[7] * matrixB[14] +
      matrixA[8] * matrixB[19] +
      matrixA[9];
    out[10] =
      matrixA[10] * matrixB[0] + matrixA[11] * matrixB[5] + matrixA[12] * matrixB[10] + matrixA[13] * matrixB[15];
    out[11] =
      matrixA[10] * matrixB[1] + matrixA[11] * matrixB[6] + matrixA[12] * matrixB[11] + matrixA[13] * matrixB[16];
    out[12] =
      matrixA[10] * matrixB[2] + matrixA[11] * matrixB[7] + matrixA[12] * matrixB[12] + matrixA[13] * matrixB[17];
    out[13] =
      matrixA[10] * matrixB[3] + matrixA[11] * matrixB[8] + matrixA[12] * matrixB[13] + matrixA[13] * matrixB[18];
    out[14] =
      matrixA[10] * matrixB[4] +
      matrixA[11] * matrixB[9] +
      matrixA[12] * matrixB[14] +
      matrixA[13] * matrixB[19] +
      matrixA[14];
    out[15] =
      matrixA[15] * matrixB[0] + matrixA[16] * matrixB[5] + matrixA[17] * matrixB[10] + matrixA[18] * matrixB[15];
    out[16] =
      matrixA[15] * matrixB[1] + matrixA[16] * matrixB[6] + matrixA[17] * matrixB[11] + matrixA[18] * matrixB[16];
    out[17] =
      matrixA[15] * matrixB[2] + matrixA[16] * matrixB[7] + matrixA[17] * matrixB[12] + matrixA[18] * matrixB[17];
    out[18] =
      matrixA[15] * matrixB[3] + matrixA[16] * matrixB[8] + matrixA[17] * matrixB[13] + matrixA[18] * matrixB[18];
    out[19] =
      matrixA[15] * matrixB[4] +
      matrixA[16] * matrixB[9] +
      matrixA[17] * matrixB[14] +
      matrixA[18] * matrixB[19] +
      matrixA[19];
    return out;
  }
  brightness(scale, multiply) {
    let matrix = [scale, 0, 0, 0, 0, 0, scale, 0, 0, 0, 0, 0, scale, 0, 0, 0, 0, 0, 1, 0];
    this._loadMatrix(matrix, multiply);
  }
  tint(color, multiply) {
    let [red, green, blue] = ColorClass.shared.setValue(color).toArray();
    let matrix = [red, 0, 0, 0, 0, 0, green, 0, 0, 0, 0, 0, blue, 0, 0, 0, 0, 0, 1, 0];
    this._loadMatrix(matrix, multiply);
  }
  greyscale(scale, multiply) {
    let matrix = [scale, scale, scale, 0, 0, scale, scale, scale, 0, 0, scale, scale, scale, 0, 0, 0, 0, 0, 1, 0];
    this._loadMatrix(matrix, multiply);
  }
  grayscale(scale, multiply) {
    this.greyscale(scale, multiply);
  }
  blackAndWhite(multiply) {
    let matrix = [0.3, 0.6, 0.1, 0, 0, 0.3, 0.6, 0.1, 0, 0, 0.3, 0.6, 0.1, 0, 0, 0, 0, 0, 1, 0];
    this._loadMatrix(matrix, multiply);
  }
  hue(degrees, multiply) {
    degrees = ((degrees || 0) / 180) * Math.PI;
    let cosine = Math.cos(degrees);
    let sine = Math.sin(degrees);
    let sqrt = Math.sqrt;
    let oneThird = 1 / 3;
    let oneThirdRoot = sqrt(oneThird);
    let m00 = cosine + (1 - cosine) * oneThird;
    let m01 = oneThird * (1 - cosine) - oneThirdRoot * sine;
    let m02 = oneThird * (1 - cosine) + oneThirdRoot * sine;
    let m10 = oneThird * (1 - cosine) + oneThirdRoot * sine;
    let m11 = cosine + oneThird * (1 - cosine);
    let m12 = oneThird * (1 - cosine) - oneThirdRoot * sine;
    let m20 = oneThird * (1 - cosine) - oneThirdRoot * sine;
    let m21 = oneThird * (1 - cosine) + oneThirdRoot * sine;
    let m22 = cosine + oneThird * (1 - cosine);
    let matrix = [m00, m01, m02, 0, 0, m10, m11, m12, 0, 0, m20, m21, m22, 0, 0, 0, 0, 0, 1, 0];
    this._loadMatrix(matrix, multiply);
  }
  contrast(amount, multiply) {
    let scale = (amount || 0) + 1;
    let offset = -0.5 * (scale - 1);
    let matrix = [scale, 0, 0, 0, offset, 0, scale, 0, 0, offset, 0, 0, scale, 0, offset, 0, 0, 0, 1, 0];
    this._loadMatrix(matrix, multiply);
  }
  saturate(amount = 0, multiply) {
    let diagonal = (amount * 2) / 3 + 1;
    let offDiagonal = (diagonal - 1) * -0.5;
    let matrix = [
      diagonal,
      offDiagonal,
      offDiagonal,
      0,
      0,
      offDiagonal,
      diagonal,
      offDiagonal,
      0,
      0,
      offDiagonal,
      offDiagonal,
      diagonal,
      0,
      0,
      0,
      0,
      0,
      1,
      0,
    ];
    this._loadMatrix(matrix, multiply);
  }
  desaturate() {
    this.saturate(-1);
  }
  negative(multiply) {
    let matrix = [-1, 0, 0, 1, 0, 0, -1, 0, 1, 0, 0, 0, -1, 1, 0, 0, 0, 0, 1, 0];
    this._loadMatrix(matrix, multiply);
  }
  sepia(multiply) {
    let matrix = [
      0.393, 0.7689999, 0.18899999, 0, 0, 0.349, 0.6859999, 0.16799999, 0, 0, 0.272, 0.5339999, 0.13099999, 0, 0, 0, 0,
      0, 1, 0,
    ];
    this._loadMatrix(matrix, multiply);
  }
  technicolor(multiply) {
    let matrix = [
      1.9125277891456083, -0.8545344976951645, -0.09155508482755585, 0, 0.046249425232852304, -0.3087833385928097,
      1.7658908555458428, -0.10601743074722245, 0, -0.2758903984886823, -0.231103377548616, -0.7501899197440212,
      1.847597816108189, 0, 0.12137623870388682, 0, 0, 0, 1, 0,
    ];
    this._loadMatrix(matrix, multiply);
  }
  polaroid(multiply) {
    let matrix = [1.438, -0.062, -0.062, 0, 0, -0.122, 1.378, -0.122, 0, 0, -0.016, -0.016, 1.483, 0, 0, 0, 0, 0, 1, 0];
    this._loadMatrix(matrix, multiply);
  }
  toBGR(multiply) {
    let matrix = [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0];
    this._loadMatrix(matrix, multiply);
  }
  kodachrome(multiply) {
    let matrix = [
      1.1285582396593525, -0.3967382283601348, -0.03992559172921793, 0, 0.24991995145868634, -0.16404339962244616,
      1.0835251566291304, -0.05498805115633132, 0, 0.09698983488904393, -0.16786010706155763, -0.5603416277695248,
      1.6014850761964943, 0, 0.13972481597886063, 0, 0, 0, 1, 0,
    ];
    this._loadMatrix(matrix, multiply);
  }
  browni(multiply) {
    let matrix = [
      0.5997023498159715, 0.34553243048391263, -0.2708298674538042, 0, 0.1860075629647401, -0.037703249837783157,
      0.8609577587992641, 0.15059552388459913, 0, -0.14497417640467167, 0.24113635128153335, -0.07441037908422492,
      0.44972182064877153, 0, -0.029655197167024642, 0, 0, 0, 1, 0,
    ];
    this._loadMatrix(matrix, multiply);
  }
  vintage(multiply) {
    let matrix = [
      0.6279345635605994, 0.3202183420819367, -0.03965408211312453, 0, 0.037848179746251466, 0.02578397704808868,
      0.6441188644374771, 0.03259127616149294, 0, 0.029265996770472907, 0.0466055556782719, -0.0851232987247891,
      0.5241648018700465, 0, 0.020232119953863904, 0, 0, 0, 1, 0,
    ];
    this._loadMatrix(matrix, multiply);
  }
  colorTone(desaturation, toned, lightColor, darkColor, multiply) {
    if (!desaturation) {
      desaturation = 0.2;
    }
    if (!toned) {
      toned = 0.15;
    }
    if (!lightColor) {
      lightColor = 16770432;
    }
    if (!darkColor) {
      darkColor = 3375104;
    }
    let shared = ColorClass.shared;
    let [lightRed, lightGreen, lightBlue] = shared.setValue(lightColor).toArray();
    let [darkRed, darkGreen, darkBlue] = shared.setValue(darkColor).toArray();
    let matrix = [
      0.3,
      0.59,
      0.11,
      0,
      0,
      lightRed,
      lightGreen,
      lightBlue,
      desaturation,
      0,
      darkRed,
      darkGreen,
      darkBlue,
      toned,
      0,
      lightRed - darkRed,
      lightGreen - darkGreen,
      lightBlue - darkBlue,
      0,
      0,
    ];
    this._loadMatrix(matrix, multiply);
  }
  night(intensity, multiply) {
    if (!intensity) {
      intensity = 0.1;
    }
    let matrix = [
      intensity * -2,
      -intensity,
      0,
      0,
      0,
      -intensity,
      0,
      intensity,
      0,
      0,
      0,
      intensity,
      intensity * 2,
      0,
      0,
      0,
      0,
      0,
      1,
      0,
    ];
    this._loadMatrix(matrix, multiply);
  }
  predator(amount, multiply) {
    let matrix = [
      11.224130630493164 * amount,
      -4.794486999511719 * amount,
      -2.8746118545532227 * amount,
      0 * amount,
      0.40342438220977783 * amount,
      -3.6330697536468506 * amount,
      9.193157196044922 * amount,
      -2.951810836791992 * amount,
      0 * amount,
      -1.316135048866272 * amount,
      -3.2184197902679443 * amount,
      -4.2375030517578125 * amount,
      7.476448059082031 * amount,
      0 * amount,
      0.8044459223747253 * amount,
      0,
      0,
      0,
      1,
      0,
    ];
    this._loadMatrix(matrix, multiply);
  }
  lsd(multiply) {
    let matrix = [2, -0.4, 0.5, 0, 0, -0.5, 2, -0.4, 0, 0, -0.4, -0.5, 3, 0, 0, 0, 0, 0, 1, 0];
    this._loadMatrix(matrix, multiply);
  }
  reset() {
    let matrix = [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0];
    this._loadMatrix(matrix, false);
  }
  get matrix() {
    return this.resources.colorMatrixUniforms.uniforms.uColorMatrix;
  }
  set matrix(matrix) {
    this.resources.colorMatrixUniforms.uniforms.uColorMatrix = matrix;
  }
  get alpha() {
    return this.resources.colorMatrixUniforms.uniforms.uAlpha;
  }
  set alpha(alpha) {
    this.resources.colorMatrixUniforms.uniforms.uAlpha = alpha;
  }
};
initBuffer();
initBufferUsage();
initGeometry();
initDeprecation();
