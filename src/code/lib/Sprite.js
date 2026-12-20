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
    constructor(e = Texture.EMPTY) {
      if (e instanceof Texture) {
        e = { texture: e };
      }
      let { texture: t = Texture.EMPTY, anchor: r, roundPixels: a, width: s, height: o, ...d } = e;
      super({ label: "Sprite", ...d });
      this.renderPipeId = "sprite";
      this.batched = true;
      this._visualBounds = { minX: 0, maxX: 1, minY: 0, maxY: 0 };
      this._anchor = new ObservablePoint({
        _onUpdate: __name(() => {
          this.onViewUpdate();
        }, "_onUpdate"),
      });
      if (r) {
        this.anchor = r;
      } else {
        if (t.defaultAnchor) {
          this.anchor = t.defaultAnchor;
        }
      }
      this.texture = t;
      this.allowChildren = false;
      this.roundPixels = a ?? false;
      if (s !== void 0) {
        this.width = s;
      }
      if (o !== void 0) {
        this.height = o;
      }
    }
    static from(e, t = false) {
      return e instanceof Texture ? new Sprite(e) : new Sprite(Texture.from(e, t));
    }
    set texture(texture) {
      if (!texture) {
        texture = Texture.EMPTY;
      }
      let texture2 = this._texture;
      if (texture2 !== texture) {
        if (texture2 && texture2.dynamic) {
          texture2.off("update", this.onViewUpdate, this);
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
      let { width: orig, height: orig2 } = texture.orig;
      bounds.minX = -anchor._x * orig;
      bounds.maxX = bounds.minX + orig;
      bounds.minY = -anchor._y * orig2;
      bounds.maxY = bounds.minY + orig2;
    }
    destroy(e = false) {
      super.destroy(e);
      if (typeof e == "boolean" ? e : e?.texture) {
        let r = typeof e == "boolean" ? e : e?.textureSource;
        this._texture.destroy(r);
      }
      this._texture = null;
      this._visualBounds = null;
      this._bounds = null;
      this._anchor = null;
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
    getSize(e) {
      if (!e) {
        e = {};
      }
      e.width = Math.abs(this.scale.x) * this._texture.orig.width;
      e.height = Math.abs(this.scale.y) * this._texture.orig.height;
      return e;
    }
    setSize(e, t) {
      if (typeof e == "object") {
        t = e.height ?? e.width;
        e = e.width;
      } else {
        t ?? (t = e);
      }
      if (e !== void 0) {
        this._setWidth(e, this._texture.orig.width);
      }
      if (t !== void 0) {
        this._setHeight(t, this._texture.orig.height);
      }
    }
  };
});
