var PixiText = class extends AbstractText {
  static {
    __name(this, "Text");
  }
  constructor(...e) {
    let t = ensureTextOptions(e, "Text");
    super(t, PixiTextStyleRef);
    this.renderPipeId = "text";
    if (t.textureStyle) {
      this.textureStyle =
        t.textureStyle instanceof PixiTextureStyle ? t.textureStyle : new PixiTextureStyle(t.textureStyle);
      warnIgnoredTextureStyle(this.textureStyle);
    }
    this.autoGenerateMipmaps = t.autoGenerateMipmaps ?? TextureSourceRef.defaultOptions.autoGenerateMipmaps;
  }
  updateBounds() {
    let bounds = this._bounds;
    let anchor = this._anchor;
    let r = 0;
    let a = 0;
    if (this._style.trim) {
      let { frame: canvasAndContext, canvasAndContext: canvasAndContext2 } = canvasTextGenerator.getCanvasAndContext({
        text: this.text,
        style: this._style,
        resolution: 1,
      });
      canvasTextGenerator.returnCanvasAndContext(canvasAndContext2);
      r = canvasAndContext.width;
      a = canvasAndContext.height;
    } else {
      let s = CanvasTextMetricsExport.measureText(this._text, this._style);
      r = s.width;
      a = s.height;
    }
    bounds.minX = -anchor._x * r;
    bounds.maxX = bounds.minX + r;
    bounds.minY = -anchor._y * a;
    bounds.maxY = bounds.minY + a;
  }
};
initColor();
initEventBoundary();
initFilter();
initMatrix();
initRectangle();
initGlProgram();
initGpuProgram();
initUniformGroup();
initRenderTexture();
initBufferImageSource();
initCanvasSource();
initImageSource();
initTexture();
initTexturePool();
initTextureFrom();
initContainer();
initFillGradient();
initFillPattern();
initGraphics();
initSprite();
initCanvasTextMetrics();
initTextStyle();
initEventEmitter();
initDeprecation();
extensions.add(browserExt, webworkerExt);
