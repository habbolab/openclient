var TilingSprite = class TilingSprite extends ViewContainer {
  static {
    __name(this, "_TilingSprite");
  }
  constructor(...args) {
    let options = args[0] || {};
    if (options instanceof Texture) {
      options = { texture: options };
    }
    if (args.length > 1) {
      deprecation(v8_0_0, "use new TilingSprite({ texture, width:100, height:100 }) instead");
      options.width = args[1];
      options.height = args[2];
    }
    options = { ...TilingSprite.defaultOptions, ...options };
    let {
      texture,
      anchor,
      tilePosition,
      tileScale,
      tileRotation,
      width,
      height,
      applyAnchorToTexture,
      roundPixels,
      ...rest
    } = options ?? {};
    super({ label: "TilingSprite", ...rest });
    this.renderPipeId = "tilingSprite";
    this.batched = true;
    this.allowChildren = false;
    this._anchor = new ObservablePoint({
      _onUpdate: __name(() => {
        this.onViewUpdate();
      }, "_onUpdate"),
    });
    this.applyAnchorToTexture = applyAnchorToTexture;
    this.texture = texture;
    this._width = width ?? texture.width;
    this._height = height ?? texture.height;
    this._tileTransform = new Transform({ observer: { _onUpdate: __name(() => this.onViewUpdate(), "_onUpdate") } });
    if (anchor) {
      this.anchor = anchor;
    }
    this.tilePosition = tilePosition;
    this.tileScale = tileScale;
    this.tileRotation = tileRotation;
    this.roundPixels = roundPixels ?? false;
  }
  static from(source, options = {}) {
    return typeof source == "string"
      ? new TilingSprite({ texture: AssetCache.get(source), ...options })
      : new TilingSprite({ texture: source, ...options });
  }
  get uvRespectAnchor() {
    deprecation(v8_0_0, "uvRespectAnchor is deprecated, please use applyAnchorToTexture instead");
    return this.applyAnchorToTexture;
  }
  set uvRespectAnchor(applyAnchorToTexture) {
    deprecation(v8_0_0, "uvRespectAnchor is deprecated, please use applyAnchorToTexture instead");
    this.applyAnchorToTexture = applyAnchorToTexture;
  }
  get clampMargin() {
    return this._texture.textureMatrix.clampMargin;
  }
  set clampMargin(clampMargin) {
    this._texture.textureMatrix.clampMargin = clampMargin;
  }
  get anchor() {
    return this._anchor;
  }
  set anchor(anchor) {
    if (typeof anchor == "number") {
      this._anchor.set(anchor);
    } else {
      this._anchor.copyFrom(anchor);
    }
  }
  get tilePosition() {
    return this._tileTransform.position;
  }
  set tilePosition(tilePosition) {
    this._tileTransform.position.copyFrom(tilePosition);
  }
  get tileScale() {
    return this._tileTransform.scale;
  }
  set tileScale(tileScale) {
    if (typeof tileScale == "number") {
      this._tileTransform.scale.set(tileScale);
    } else {
      this._tileTransform.scale.copyFrom(tileScale);
    }
  }
  set tileRotation(tileRotation) {
    this._tileTransform.rotation = tileRotation;
  }
  get tileRotation() {
    return this._tileTransform.rotation;
  }
  get tileTransform() {
    return this._tileTransform;
  }
  set texture(texture) {
    if (!texture) {
      texture = Texture.EMPTY;
    }
    let previousTexture = this._texture;
    if (previousTexture !== texture) {
      if (previousTexture && previousTexture.dynamic) {
        previousTexture.off("update", this.onViewUpdate, this);
      }
      if (texture.dynamic) {
        texture.on("update", this.onViewUpdate, this);
      }
      this._texture = texture;
      this.onViewUpdate();
    }
  }
  get texture() {
    return this._texture;
  }
  set width(width) {
    this._width = width;
    this.onViewUpdate();
  }
  get width() {
    return this._width;
  }
  set height(height) {
    this._height = height;
    this.onViewUpdate();
  }
  get height() {
    return this._height;
  }
  setSize(width, height) {
    if (typeof width == "object") {
      height = width.height ?? width.width;
      width = width.width;
    }
    this._width = width;
    this._height = height ?? width;
    this.onViewUpdate();
  }
  getSize(size) {
    if (!size) {
      size = {};
    }
    size.width = this._width;
    size.height = this._height;
    return size;
  }
  updateBounds() {
    let bounds = this._bounds;
    let anchor = this._anchor;
    let width = this._width;
    let height = this._height;
    bounds.minX = -anchor._x * width;
    bounds.maxX = bounds.minX + width;
    bounds.minY = -anchor._y * height;
    bounds.maxY = bounds.minY + height;
  }
  containsPoint(point) {
    let width = this._width;
    let height = this._height;
    let minX = -width * this._anchor._x;
    let minY = 0;
    return (
      point.x >= minX &&
      point.x <= minX + width &&
      ((minY = -height * this._anchor._y), point.y >= minY && point.y <= minY + height)
    );
  }
  destroy(options = false) {
    super.destroy(options);
    this._anchor = null;
    this._tileTransform = null;
    this._bounds = null;
    if (typeof options == "boolean" ? options : options?.texture) {
      let destroySource = typeof options == "boolean" ? options : options?.textureSource;
      this._texture.destroy(destroySource);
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
