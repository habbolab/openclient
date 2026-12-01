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
    let e = this._bounds;
    let t = this._anchor;
    let r = 0;
    let a = 0;
    if (this._style.trim) {
      let { frame: s, canvasAndContext: o } = canvasTextGenerator.getCanvasAndContext({
        text: this.text,
        style: this._style,
        resolution: 1,
      });
      canvasTextGenerator.returnCanvasAndContext(o);
      r = s.width;
      a = s.height;
    } else {
      let s = CanvasTextMetricsExport.measureText(this._text, this._style);
      r = s.width;
      a = s.height;
    }
    e.minX = -t._x * r;
    e.maxX = e.minX + r;
    e.minY = -t._y * a;
    e.maxY = e.minY + a;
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
