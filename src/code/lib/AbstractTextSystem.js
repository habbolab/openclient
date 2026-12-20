var AbstractTextSystem = class {
  static {
    __name(this, "AbstractTextSystem");
  }
  constructor(renderer, retainCanvasContext) {
    this._activeTextures = {};
    this._renderer = renderer;
    this._retainCanvasContext = retainCanvasContext;
  }
  getTexture(textOrOptions, resolution, style, textKey) {
    if (typeof textOrOptions == "string") {
      deprecation("8.0.0", "CanvasTextSystem.getTexture: Use object TextOptions instead of separate arguments");
      textOrOptions = { text: textOrOptions, style, resolution };
    }
    if (!(textOrOptions.style instanceof PixiTextStyleRef)) {
      textOrOptions.style = new PixiTextStyleRef(textOrOptions.style);
    }
    if (typeof textOrOptions.text != "string") {
      textOrOptions.text = textOrOptions.text.toString();
    }
    let { text, style: textStyle, textureStyle, autoGenerateMipmaps } = textOrOptions;
    let textResolution = textOrOptions.resolution ?? this._renderer.resolution;
    let { frame: canvasAndContext, canvasAndContext: generatedCanvas } = canvasTextGenerator.getCanvasAndContext({
      text,
      style: textStyle,
      resolution: textResolution,
    });
    let po2TextureFromSource = getPo2TextureFromSource(
      generatedCanvas.canvas,
      canvasAndContext.width,
      canvasAndContext.height,
      textResolution,
      autoGenerateMipmaps,
      textureStyle?.scaleMode,
    );
    if (textStyle.trim) {
      canvasAndContext.pad(textStyle.padding);
      po2TextureFromSource.frame.copyFrom(canvasAndContext);
      po2TextureFromSource.frame.scale(1 / textResolution);
      po2TextureFromSource.updateUvs();
    }
    if (textStyle.filters) {
      let filteredTexture = this._applyFilters(po2TextureFromSource, textStyle.filters);
      this.returnTexture(po2TextureFromSource);
      canvasTextGenerator.returnCanvasAndContext(generatedCanvas);
      return filteredTexture;
    }
    this._renderer.texture.initSource(po2TextureFromSource._source);
    if (!this._retainCanvasContext) {
      canvasTextGenerator.returnCanvasAndContext(generatedCanvas);
    }
    return po2TextureFromSource;
  }
  returnTexture(texture) {
    let source = texture.source;
    let resource = source.resource;
    if (this._retainCanvasContext && resource?.getContext) {
      let context = resource.getContext("2d");
      if (context) {
        canvasTextGenerator.returnCanvasAndContext({ canvas: resource, context });
      }
    }
    source.resource = null;
    source.uploadMethodId = "unknown";
    source.alphaMode = "no-premultiply-alpha";
    TexturePool.returnTexture(texture);
  }
  renderTextToCanvas() {
    deprecation(
      "8.10.0",
      "CanvasTextSystem.renderTextToCanvas: no longer supported, use CanvasTextSystem.getTexture instead",
    );
  }
  getManagedTexture(text) {
    text._resolution = text._autoResolution ? this._renderer.resolution : text.resolution;
    let styleKey = text.styleKey;
    if (this._activeTextures[styleKey]) {
      this._increaseReferenceCount(styleKey);
      return this._activeTextures[styleKey].texture;
    }
    let texture = this.getTexture({
      text: text.text,
      style: text.style,
      resolution: text._resolution,
      textureStyle: text.textureStyle,
      autoGenerateMipmaps: text.autoGenerateMipmaps,
    });
    this._activeTextures[styleKey] = { texture, usageCount: 1 };
    return texture;
  }
  decreaseReferenceCount(styleKey) {
    let entry = this._activeTextures[styleKey];
    if (entry) {
      entry.usageCount--;
      if (entry.usageCount === 0) {
        this.returnTexture(entry.texture);
        this._activeTextures[styleKey] = null;
      }
    }
  }
  getReferenceCount(styleKey) {
    return this._activeTextures[styleKey]?.usageCount ?? 0;
  }
  _increaseReferenceCount(styleKey) {
    this._activeTextures[styleKey].usageCount++;
  }
  _applyFilters(texture, filters) {
    let renderTarget = this._renderer.renderTarget.renderTarget;
    let filteredTexture = this._renderer.filter.generateFilteredTexture({ texture, filters });
    this._renderer.renderTarget.bind({ target: renderTarget, clear: false });
    return filteredTexture;
  }
  destroy() {
    this._renderer = null;
    for (let styleKey in this._activeTextures)
      if (this._activeTextures[styleKey]) {
        this.returnTexture(this._activeTextures[styleKey].texture);
      }
    this._activeTextures = null;
  }
};
