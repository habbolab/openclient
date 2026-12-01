var AbstractTextSystem = class {
  static {
    __name(this, "AbstractTextSystem");
  }
  constructor(e, t) {
    this._activeTextures = {};
    this._renderer = e;
    this._retainCanvasContext = t;
  }
  getTexture(e, t, r, a) {
    if (typeof e == "string") {
      deprecation("8.0.0", "CanvasTextSystem.getTexture: Use object TextOptions instead of separate arguments");
      e = { text: e, style: r, resolution: t };
    }
    if (!(e.style instanceof PixiTextStyleRef)) {
      e.style = new PixiTextStyleRef(e.style);
    }
    if (typeof e.text != "string") {
      e.text = e.text.toString();
    }
    let { text: s, style: o, textureStyle: d, autoGenerateMipmaps: c } = e;
    let f = e.resolution ?? this._renderer.resolution;
    let { frame: l, canvasAndContext: b } = canvasTextGenerator.getCanvasAndContext({
      text: s,
      style: o,
      resolution: f,
    });
    let _ = getPo2TextureFromSource(b.canvas, l.width, l.height, f, c, d?.scaleMode);
    if (o.trim) {
      l.pad(o.padding);
      _.frame.copyFrom(l);
      _.frame.scale(1 / f);
      _.updateUvs();
    }
    if (o.filters) {
      let u = this._applyFilters(_, o.filters);
      this.returnTexture(_);
      canvasTextGenerator.returnCanvasAndContext(b);
      return u;
    }
    this._renderer.texture.initSource(_._source);
    if (!this._retainCanvasContext) {
      canvasTextGenerator.returnCanvasAndContext(b);
    }
    return _;
  }
  returnTexture(e) {
    let t = e.source;
    let r = t.resource;
    if (this._retainCanvasContext && r?.getContext) {
      let a = r.getContext("2d");
      if (a) {
        canvasTextGenerator.returnCanvasAndContext({ canvas: r, context: a });
      }
    }
    t.resource = null;
    t.uploadMethodId = "unknown";
    t.alphaMode = "no-premultiply-alpha";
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
    let t = e.styleKey;
    if (this._activeTextures[t]) {
      this._increaseReferenceCount(t);
      return this._activeTextures[t].texture;
    }
    let r = this.getTexture({
      text: e.text,
      style: e.style,
      resolution: e._resolution,
      textureStyle: e.textureStyle,
      autoGenerateMipmaps: e.autoGenerateMipmaps,
    });
    this._activeTextures[t] = { texture: r, usageCount: 1 };
    return r;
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
  _applyFilters(e, t) {
    let r = this._renderer.renderTarget.renderTarget;
    let a = this._renderer.filter.generateFilteredTexture({ texture: e, filters: t });
    this._renderer.renderTarget.bind({ target: r, clear: false });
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
