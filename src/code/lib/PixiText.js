var PixiText = class extends AbstractText {
  static {
    __name(this, "Text");
  }
  constructor(...args) {
    let options = ensureTextOptions(args, "Text");
    super(options, PixiTextStyleRef);
    this.renderPipeId = "text";
    if (options.textureStyle) {
      this.textureStyle =
        options.textureStyle instanceof PixiTextureStyle
          ? options.textureStyle
          : new PixiTextureStyle(options.textureStyle);
      warnIgnoredTextureStyle(this.textureStyle);
    }
    this.autoGenerateMipmaps = options.autoGenerateMipmaps ?? TextureSourceRef.defaultOptions.autoGenerateMipmaps;
  }
  updateBounds() {
    let bounds = this._bounds;
    let anchor = this._anchor;
    let width = 0;
    let height = 0;
    if (this._style.trim) {
      let { frame: canvasAndContext, canvasAndContext: textCanvas } = canvasTextGenerator.getCanvasAndContext({
        text: this.text,
        style: this._style,
        resolution: 1,
      });
      canvasTextGenerator.returnCanvasAndContext(textCanvas);
      width = canvasAndContext.width;
      height = canvasAndContext.height;
    } else {
      let metrics = CanvasTextMetricsExport.measureText(this._text, this._style);
      width = metrics.width;
      height = metrics.height;
    }
    bounds.minX = -anchor._x * width;
    bounds.maxX = bounds.minX + width;
    bounds.minY = -anchor._y * height;
    bounds.maxY = bounds.minY + height;
  }
};
initColor();
initEventBoundary();
initFilter();
initMatrix();
initRectangle();
initDefaultBatcher();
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
initBatchableSprite();
initSprite();
initCanvasTextMetrics();
initTextStyle();
initEventEmitter();
initDeprecation();
extensions.add(browserExt, webworkerExt);
