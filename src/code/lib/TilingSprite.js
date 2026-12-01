var TilingSprite = class TilingSprite extends ViewContainer {
  static {
    __name(this, "_TilingSprite");
  }
  constructor(...e) {
    let t = e[0] || {};
    if (t instanceof Texture) {
      t = { texture: t };
    }
    if (e.length > 1) {
      deprecation(v8_0_0, "use new TilingSprite({ texture, width:100, height:100 }) instead");
      t.width = e[1];
      t.height = e[2];
    }
    t = { ...TilingSprite.defaultOptions, ...t };
    let {
      texture: r,
      anchor: a,
      tilePosition: s,
      tileScale: o,
      tileRotation: d,
      width: c,
      height: f,
      applyAnchorToTexture: l,
      roundPixels: b,
      ..._
    } = t ?? {};
    super({ label: "TilingSprite", ..._ });
    this.renderPipeId = "tilingSprite";
    this.batched = true;
    this.allowChildren = false;
    this._anchor = new ObservablePoint({
      _onUpdate: __name(() => {
        this.onViewUpdate();
      }, "_onUpdate"),
    });
    this.applyAnchorToTexture = l;
    this.texture = r;
    this._width = c ?? r.width;
    this._height = f ?? r.height;
    this._tileTransform = new Transform({ observer: { _onUpdate: __name(() => this.onViewUpdate(), "_onUpdate") } });
    if (a) {
      this.anchor = a;
    }
    this.tilePosition = s;
    this.tileScale = o;
    this.tileRotation = d;
    this.roundPixels = b ?? false;
  }
  static from(e, t = {}) {
    return typeof e == "string"
      ? new TilingSprite({ texture: AssetCache.get(e), ...t })
      : new TilingSprite({ texture: e, ...t });
  }
  get uvRespectAnchor() {
    deprecation(v8_0_0, "uvRespectAnchor is deprecated, please use applyAnchorToTexture instead");
    return this.applyAnchorToTexture;
  }
  set uvRespectAnchor(e) {
    deprecation(v8_0_0, "uvRespectAnchor is deprecated, please use applyAnchorToTexture instead");
    this.applyAnchorToTexture = e;
  }
  get clampMargin() {
    return this._texture.textureMatrix.clampMargin;
  }
  set clampMargin(e) {
    this._texture.textureMatrix.clampMargin = e;
  }
  get anchor() {
    return this._anchor;
  }
  set anchor(e) {
    if (typeof e == "number") {
      this._anchor.set(e);
    } else {
      this._anchor.copyFrom(e);
    }
  }
  get tilePosition() {
    return this._tileTransform.position;
  }
  set tilePosition(e) {
    this._tileTransform.position.copyFrom(e);
  }
  get tileScale() {
    return this._tileTransform.scale;
  }
  set tileScale(e) {
    if (typeof e == "number") {
      this._tileTransform.scale.set(e);
    } else {
      this._tileTransform.scale.copyFrom(e);
    }
  }
  set tileRotation(e) {
    this._tileTransform.rotation = e;
  }
  get tileRotation() {
    return this._tileTransform.rotation;
  }
  get tileTransform() {
    return this._tileTransform;
  }
  set texture(e) {
    if (!e) {
      e = Texture.EMPTY;
    }
    let t = this._texture;
    if (t !== e) {
      if (t && t.dynamic) {
        t.off("update", this.onViewUpdate, this);
      }
      if (e.dynamic) {
        e.on("update", this.onViewUpdate, this);
      }
      this._texture = e;
      this.onViewUpdate();
    }
  }
  get texture() {
    return this._texture;
  }
  set width(e) {
    this._width = e;
    this.onViewUpdate();
  }
  get width() {
    return this._width;
  }
  set height(e) {
    this._height = e;
    this.onViewUpdate();
  }
  get height() {
    return this._height;
  }
  setSize(e, t) {
    if (typeof e == "object") {
      t = e.height ?? e.width;
      e = e.width;
    }
    this._width = e;
    this._height = t ?? e;
    this.onViewUpdate();
  }
  getSize(e) {
    if (!e) {
      e = {};
    }
    e.width = this._width;
    e.height = this._height;
    return e;
  }
  updateBounds() {
    let e = this._bounds;
    let t = this._anchor;
    let r = this._width;
    let a = this._height;
    e.minX = -t._x * r;
    e.maxX = e.minX + r;
    e.minY = -t._y * a;
    e.maxY = e.minY + a;
  }
  containsPoint(e) {
    let t = this._width;
    let r = this._height;
    let a = -t * this._anchor._x;
    let s = 0;
    return e.x >= a && e.x <= a + t && ((s = -r * this._anchor._y), e.y >= s && e.y <= s + r);
  }
  destroy(e = false) {
    super.destroy(e);
    this._anchor = null;
    this._tileTransform = null;
    this._bounds = null;
    if (typeof e == "boolean" ? e : e?.texture) {
      let r = typeof e == "boolean" ? e : e?.textureSource;
      this._texture.destroy(r);
    }
    this._texture = null;
  }
};
TilingSprite.defaultOptions = {
  texture: Texture.EMPTY,
  anchor: { x: 0, y: 0 },
  tilePosition: { x: 0, y: 0 },
  tileScale: { x: 1, y: 1 },
  tileRotation: 0,
  applyAnchorToTexture: false,
};
