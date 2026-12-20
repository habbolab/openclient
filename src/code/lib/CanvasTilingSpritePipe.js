var tilingWorldMatrix = new Matrix();
var tilingPatternMatrix = new Matrix();
var tilingPatternRect = [new Point(), new Point(), new Point(), new Point()];
var CanvasTilingSpritePipe = class {
  static {
    __name(this, "CanvasTilingSpritePipe");
  }
  constructor(renderer) {
    this._renderer = renderer;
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
    let renderer = this._renderer;
    let canvasContext = renderer.canvasContext;
    let activeContext = canvasContext.activeContext;
    activeContext.save();
    canvasContext.setBlendMode(e.groupBlendMode);
    let worldColor = renderer.globalUniforms.globalUniformData?.worldColor ?? 4294967295;
    let groupColorAlpha = e.groupColorAlpha;
    let d = ((worldColor >>> 24) & 255) / 255;
    let c = ((groupColorAlpha >>> 24) & 255) / 255;
    let alphaMultiplier = renderer.filter?.alphaMultiplier ?? 1;
    let l = d * c * alphaMultiplier;
    if (l <= 0) {
      activeContext.restore();
      return;
    }
    activeContext.globalAlpha = l;
    let b = worldColor & 16777215;
    let _ = groupColorAlpha & 16777215;
    let u = bgr2rgb(multiplyHexColors(_, b));
    let texture = e.texture;
    let tintedPattern = canvasUtils.getTintedPattern(texture, u);
    let width = e.width;
    let height = e.height;
    let groupTransform = e.groupTransform;
    let resolution = texture.source._resolution ?? texture.source.resolution ?? 1;
    tilingPatternMatrix.copyFrom(e._tileTransform.matrix);
    if (!e.applyAnchorToTexture) {
      tilingPatternMatrix.translate(-e.anchor.x * width, -e.anchor.y * height);
    }
    let W = tilingPatternMatrix.tx;
    let T = tilingPatternMatrix.ty;
    tilingPatternMatrix.scale(1 / resolution, 1 / resolution);
    tilingPatternMatrix.tx = W;
    tilingPatternMatrix.ty = T;
    tilingWorldMatrix.identity();
    tilingWorldMatrix.prepend(tilingPatternMatrix);
    tilingWorldMatrix.prepend(groupTransform);
    let k = renderer._roundPixels | e._roundPixels;
    canvasContext.setContextTransform(tilingWorldMatrix, k === 1);
    activeContext.fillStyle = tintedPattern;
    let S = e.anchor.x * -width;
    let V = e.anchor.y * -height;
    tilingPatternRect[0].set(S, V);
    tilingPatternRect[1].set(S + width, V);
    tilingPatternRect[2].set(S + width, V + height);
    tilingPatternRect[3].set(S, V + height);
    for (let i = 0; i < 4; i++) tilingPatternMatrix.applyInverse(tilingPatternRect[i], tilingPatternRect[i]);
    activeContext.beginPath();
    activeContext.moveTo(tilingPatternRect[0].x, tilingPatternRect[0].y);
    for (let i = 1; i < 4; i++) activeContext.lineTo(tilingPatternRect[i].x, tilingPatternRect[i].y);
    activeContext.closePath();
    activeContext.fill();
    activeContext.restore();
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
