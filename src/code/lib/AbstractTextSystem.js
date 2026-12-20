var AbstractTextSystem = class {
  static {
    __name(this, "AbstractTextSystem");
  }
  constructor(renderer, retainCanvasContext) {
    this._activeTextures = {};
    this._renderer = renderer;
    this._retainCanvasContext = retainCanvasContext;
  }
  getTexture(e, resolution, style, a) {
    if (typeof e == "string") {
      deprecation("8.0.0", "CanvasTextSystem.getTexture: Use object TextOptions instead of separate arguments");
      e = { text: e, style, resolution };
    }
    if (!(e.style instanceof PixiTextStyleRef)) {
      e.style = new PixiTextStyleRef(e.style);
    }
    if (typeof e.text != "string") {
      e.text = e.text.toString();
    }
    let { text: s, style: o, textureStyle: d, autoGenerateMipmaps: c } = e;
    let resolution2 = e.resolution ?? this._renderer.resolution;
    let { frame: canvasAndContext, canvasAndContext: canvasAndContext2 } = canvasTextGenerator.getCanvasAndContext({
      text: s,
      style: o,
      resolution: resolution2,
    });
    let po2TextureFromSource = getPo2TextureFromSource(
      canvasAndContext2.canvas,
      canvasAndContext.width,
      canvasAndContext.height,
      resolution2,
      c,
      d?.scaleMode,
    );
    if (o.trim) {
      canvasAndContext.pad(o.padding);
      po2TextureFromSource.frame.copyFrom(canvasAndContext);
      po2TextureFromSource.frame.scale(1 / resolution2);
      po2TextureFromSource.updateUvs();
    }
    if (o.filters) {
      let u = this._applyFilters(po2TextureFromSource, o.filters);
      this.returnTexture(po2TextureFromSource);
      canvasTextGenerator.returnCanvasAndContext(canvasAndContext2);
      return u;
    }
    this._renderer.texture.initSource(po2TextureFromSource._source);
    if (!this._retainCanvasContext) {
      canvasTextGenerator.returnCanvasAndContext(canvasAndContext2);
    }
    return po2TextureFromSource;
  }
  returnTexture(e) {
    let source = e.source;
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
    TexturePool.returnTexture(e);
  }
  renderTextToCanvas() {
    deprecation(
      "8.10.0",
      "CanvasTextSystem.renderTextToCanvas: no longer supported, use CanvasTextSystem.getTexture instead",
    );
  }
  getManagedTexture(e) {
    e._resolution = e._autoResolution ? this._renderer.resolution : e.resolution;
    let styleKey = e.styleKey;
    if (this._activeTextures[styleKey]) {
      this._increaseReferenceCount(styleKey);
      return this._activeTextures[styleKey].texture;
    }
    let texture = this.getTexture({
      text: e.text,
      style: e.style,
      resolution: e._resolution,
      textureStyle: e.textureStyle,
      autoGenerateMipmaps: e.autoGenerateMipmaps,
    });
    this._activeTextures[styleKey] = { texture, usageCount: 1 };
    return texture;
  }
  decreaseReferenceCount(e) {
    let t = this._activeTextures[e];
    if (t) {
      t.usageCount--;
      if (t.usageCount === 0) {
        this.returnTexture(t.texture);
        this._activeTextures[e] = null;
      }
    }
  }
  getReferenceCount(e) {
    return this._activeTextures[e]?.usageCount ?? 0;
  }
  _increaseReferenceCount(e) {
    this._activeTextures[e].usageCount++;
  }
  _applyFilters(texture, filters) {
    let renderTarget = this._renderer.renderTarget.renderTarget;
    let a = this._renderer.filter.generateFilteredTexture({ texture, filters });
    this._renderer.renderTarget.bind({ target: renderTarget, clear: false });
    return a;
  }
  destroy() {
    this._renderer = null;
    for (let e in this._activeTextures)
      if (this._activeTextures[e]) {
        this.returnTexture(this._activeTextures[e].texture);
      }
    this._activeTextures = null;
  }
};
