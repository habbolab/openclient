var Sprite;
var initSprite = __esm(() => {
  "use strict";

  initObservablePoint();
  initTexture();
  initUpdateQuadBounds();
  initDeprecation();
  initViewContainer();
  Sprite = class Sprite extends ViewContainer {
    static {
      __name(this, "Sprite");
    }
    constructor(options = Texture.EMPTY) {
      if (options instanceof Texture) {
        options = { texture: options };
      }
      let { texture: texture = Texture.EMPTY, anchor, roundPixels, width, height, ...containerOptions } = options;
      super({ label: "Sprite", ...containerOptions });
      this.renderPipeId = "sprite";
      this.batched = true;
      this._visualBounds = { minX: 0, maxX: 1, minY: 0, maxY: 0 };
      this._anchor = new ObservablePoint({
        _onUpdate: __name(() => {
          this.onViewUpdate();
        }, "_onUpdate"),
      });
      if (anchor) {
        this.anchor = anchor;
      } else {
        if (texture.defaultAnchor) {
          this.anchor = texture.defaultAnchor;
        }
      }
      this.texture = texture;
      this.allowChildren = false;
      this.roundPixels = roundPixels ?? false;
      if (width !== void 0) {
        this.width = width;
      }
      if (height !== void 0) {
        this.height = height;
      }
    }
    static from(source, skipCache = false) {
      return source instanceof Texture ? new Sprite(source) : new Sprite(Texture.from(source, skipCache));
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
        if (this._width) {
          this._setWidth(this._width, this._texture.orig.width);
        }
        if (this._height) {
          this._setHeight(this._height, this._texture.orig.height);
        }
        this.onViewUpdate();
      }
    }
    get texture() {
      return this._texture;
    }
    get visualBounds() {
      updateQuadBounds(this._visualBounds, this._anchor, this._texture);
      return this._visualBounds;
    }
    get sourceBounds() {
      deprecation("8.6.1", "Sprite.sourceBounds is deprecated, use visualBounds instead.");
      return this.visualBounds;
    }
    updateBounds() {
      let anchor = this._anchor;
      let texture = this._texture;
      let bounds = this._bounds;
      let { width: origWidth, height: origHeight } = texture.orig;
      bounds.minX = -anchor._x * origWidth;
      bounds.maxX = bounds.minX + origWidth;
      bounds.minY = -anchor._y * origHeight;
      bounds.maxY = bounds.minY + origHeight;
    }
    destroy(options = false) {
      super.destroy(options);
      if (typeof options == "boolean" ? options : options?.texture) {
        let destroyTextureSource = typeof options == "boolean" ? options : options?.textureSource;
        this._texture.destroy(destroyTextureSource);
      }
      this._texture = null;
      this._visualBounds = null;
      this._bounds = null;
      this._anchor = null;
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
    get width() {
      return Math.abs(this.scale.x) * this._texture.orig.width;
    }
    set width(width) {
      this._setWidth(width, this._texture.orig.width);
      this._width = width;
    }
    get height() {
      return Math.abs(this.scale.y) * this._texture.orig.height;
    }
    set height(height) {
      this._setHeight(height, this._texture.orig.height);
      this._height = height;
    }
    getSize(out) {
      if (!out) {
        out = {};
      }
      out.width = Math.abs(this.scale.x) * this._texture.orig.width;
      out.height = Math.abs(this.scale.y) * this._texture.orig.height;
      return out;
    }
    setSize(value, height) {
      if (typeof value == "object") {
        height = value.height ?? value.width;
        value = value.width;
      } else {
        height ?? (height = value);
      }
      if (value !== void 0) {
        this._setWidth(value, this._texture.orig.width);
      }
      if (height !== void 0) {
        this._setHeight(height, this._texture.orig.height);
      }
    }
  };
});
