var tilingWorldMatrix = new Matrix();
var tilingPatternMatrix = new Matrix();
var tilingPatternRect = [new Point(), new Point(), new Point(), new Point()];
var CanvasTilingSpritePipe = class {
  static {
    __name(this, "CanvasTilingSpritePipe");
  }
  constructor(e) {
    this._renderer = e;
  }
  validateRenderable(e) {
    return false;
  }
  addRenderable(e, t) {
    this._renderer.renderPipes.batch.break(t);
    t.add(e);
  }
  updateRenderable(e) {}
  execute(e) {
    let t = this._renderer;
    let r = t.canvasContext;
    let a = r.activeContext;
    a.save();
    r.setBlendMode(e.groupBlendMode);
    let s = t.globalUniforms.globalUniformData?.worldColor ?? 4294967295;
    let o = e.groupColorAlpha;
    let d = ((s >>> 24) & 255) / 255;
    let c = ((o >>> 24) & 255) / 255;
    let f = t.filter?.alphaMultiplier ?? 1;
    let l = d * c * f;
    if (l <= 0) {
      a.restore();
      return;
    }
    a.globalAlpha = l;
    let b = s & 16777215;
    let _ = o & 16777215;
    let u = bgr2rgb(multiplyHexColors(_, b));
    let p = e.texture;
    let m = canvasUtils.getTintedPattern(p, u);
    let v = e.width;
    let w = e.height;
    let I = e.groupTransform;
    let C = p.source._resolution ?? p.source.resolution ?? 1;
    tilingPatternMatrix.copyFrom(e._tileTransform.matrix);
    if (!e.applyAnchorToTexture) {
      tilingPatternMatrix.translate(-e.anchor.x * v, -e.anchor.y * w);
    }
    let E = tilingPatternMatrix.tx;
    let R = tilingPatternMatrix.ty;
    tilingPatternMatrix.scale(1 / C, 1 / C);
    tilingPatternMatrix.tx = E;
    tilingPatternMatrix.ty = R;
    tilingWorldMatrix.identity();
    tilingWorldMatrix.prepend(tilingPatternMatrix);
    tilingWorldMatrix.prepend(I);
    let k = t._roundPixels | e._roundPixels;
    r.setContextTransform(tilingWorldMatrix, k === 1);
    a.fillStyle = m;
    let S = e.anchor.x * -v;
    let G = e.anchor.y * -w;
    tilingPatternRect[0].set(S, G);
    tilingPatternRect[1].set(S + v, G);
    tilingPatternRect[2].set(S + v, G + w);
    tilingPatternRect[3].set(S, G + w);
    for (let z = 0; z < 4; z++) tilingPatternMatrix.applyInverse(tilingPatternRect[z], tilingPatternRect[z]);
    a.beginPath();
    a.moveTo(tilingPatternRect[0].x, tilingPatternRect[0].y);
    for (let z = 1; z < 4; z++) a.lineTo(tilingPatternRect[z].x, tilingPatternRect[z].y);
    a.closePath();
    a.fill();
    a.restore();
  }
  destroy() {
    this._renderer = null;
  }
};
CanvasTilingSpritePipe.extension = { type: [ExtensionType.CanvasPipes], name: "tilingSprite" };
initExtensions();
initGetAdjustedBlendModeBlend();
initState();
initRendererType();
initGCManagedHash();
initColor32BitToUniform();
initMatrix();
initCompileHighShaderGpuProgram();
initLocalUniformBit();
initRoundPixelsBit();
initShader();
initUniformGroup();
initTexture();
