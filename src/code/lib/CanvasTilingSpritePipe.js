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
  validateRenderable(renderable) {
    return false;
  }
  addRenderable(renderable, instructionSet) {
    this._renderer.renderPipes.batch.break(instructionSet);
    instructionSet.add(renderable);
  }
  updateRenderable(renderable) {}
  execute(renderable) {
    let renderer = this._renderer;
    let canvasContext = renderer.canvasContext;
    let activeContext = canvasContext.activeContext;
    activeContext.save();
    canvasContext.setBlendMode(renderable.groupBlendMode);
    let worldColor = renderer.globalUniforms.globalUniformData?.worldColor ?? 4294967295;
    let groupColorAlpha = renderable.groupColorAlpha;
    let worldAlpha = ((worldColor >>> 24) & 255) / 255;
    let groupAlpha = ((groupColorAlpha >>> 24) & 255) / 255;
    let alphaMultiplier = renderer.filter?.alphaMultiplier ?? 1;
    let alpha = worldAlpha * groupAlpha * alphaMultiplier;
    if (alpha <= 0) {
      activeContext.restore();
      return;
    }
    activeContext.globalAlpha = alpha;
    let worldRgb = worldColor & 16777215;
    let groupRgb = groupColorAlpha & 16777215;
    let tintColor = bgr2rgb(multiplyHexColors(groupRgb, worldRgb));
    let texture = renderable.texture;
    let tintedPattern = canvasUtils.getTintedPattern(texture, tintColor);
    let width = renderable.width;
    let height = renderable.height;
    let groupTransform = renderable.groupTransform;
    let resolution = texture.source._resolution ?? texture.source.resolution ?? 1;
    tilingPatternMatrix.copyFrom(renderable._tileTransform.matrix);
    if (!renderable.applyAnchorToTexture) {
      tilingPatternMatrix.translate(-renderable.anchor.x * width, -renderable.anchor.y * height);
    }
    let patternTx = tilingPatternMatrix.tx;
    let patternTy = tilingPatternMatrix.ty;
    tilingPatternMatrix.scale(1 / resolution, 1 / resolution);
    tilingPatternMatrix.tx = patternTx;
    tilingPatternMatrix.ty = patternTy;
    tilingWorldMatrix.identity();
    tilingWorldMatrix.prepend(tilingPatternMatrix);
    tilingWorldMatrix.prepend(groupTransform);
    let roundPixels = renderer._roundPixels | renderable._roundPixels;
    canvasContext.setContextTransform(tilingWorldMatrix, roundPixels === 1);
    activeContext.fillStyle = tintedPattern;
    let left = renderable.anchor.x * -width;
    let top = renderable.anchor.y * -height;
    tilingPatternRect[0].set(left, top);
    tilingPatternRect[1].set(left + width, top);
    tilingPatternRect[2].set(left + width, top + height);
    tilingPatternRect[3].set(left, top + height);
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
