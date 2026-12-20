var Texture;
var initTexture = __esm(() => {
  "use strict";

  initEventEmitter();
  initGroupD8();
  initRectangle();
  initUid();
  initDeprecation();
  initNoop();
  initBufferImageSource();
  initTextureSource();
  initTextureMatrix();
  Texture = class extends EventEmitter {
    static {
      __name(this, "Texture");
    }
    constructor({
      source: e,
      label,
      frame: r,
      orig: a,
      trim,
      defaultAnchor,
      defaultBorders,
      rotate: c,
      dynamic: f,
    } = {}) {
      super();
      this.uid = uid("texture");
      this.uvs = { x0: 0, y0: 0, x1: 0, y1: 0, x2: 0, y2: 0, x3: 0, y3: 0 };
      this.frame = new Rectangle();
      this.noFrame = false;
      this.dynamic = false;
      this.isTexture = true;
      this.label = label;
      this.source = e?.source ?? new TextureSourceRef();
      this.noFrame = !r;
      if (r) this.frame.copyFrom(r);
      else {
        let { width: source, height: source2 } = this._source;
        this.frame.width = source;
        this.frame.height = source2;
      }
      this.orig = a || this.frame;
      this.trim = trim;
      this.rotate = c ?? 0;
      this.defaultAnchor = defaultAnchor;
      this.defaultBorders = defaultBorders;
      this.destroyed = false;
      this.dynamic = f || false;
      this.updateUvs();
    }
    set source(source) {
      if (this._source) {
        this._source.off("resize", this.update, this);
      }
      this._source = source;
      source.on("resize", this.update, this);
      this.emit("update", this);
    }
    get source() {
      return this._source;
    }
    get textureMatrix() {
      if (!this._textureMatrix) {
        this._textureMatrix = new TextureMatrix(this);
      }
      return this._textureMatrix;
    }
    get width() {
      return this.orig.width;
    }
    get height() {
      return this.orig.height;
    }
    updateUvs() {
      let { uvs: e, frame: t } = this;
      let { width: source, height: source2 } = this._source;
      let s = t.x / source;
      let o = t.y / source2;
      let d = t.width / source;
      let c = t.height / source2;
      let f = this.rotate;
      if (f) {
        let l = d / 2;
        let b = c / 2;
        let _ = s + l;
        let u = o + b;
        f = groupD8.add(f, groupD8.NW);
        e.x0 = _ + l * groupD8.uX(f);
        e.y0 = u + b * groupD8.uY(f);
        f = groupD8.add(f, 2);
        e.x1 = _ + l * groupD8.uX(f);
        e.y1 = u + b * groupD8.uY(f);
        f = groupD8.add(f, 2);
        e.x2 = _ + l * groupD8.uX(f);
        e.y2 = u + b * groupD8.uY(f);
        f = groupD8.add(f, 2);
        e.x3 = _ + l * groupD8.uX(f);
        e.y3 = u + b * groupD8.uY(f);
      } else {
        e.x0 = s;
        e.y0 = o;
        e.x1 = s + d;
        e.y1 = o;
        e.x2 = s + d;
        e.y2 = o + c;
        e.x3 = s;
        e.y3 = o + c;
      }
    }
    destroy(e = false) {
      if (this._source) {
        this._source.off("resize", this.update, this);
        if (e) {
          this._source.destroy();
          this._source = null;
        }
      }
      this._textureMatrix = null;
      this.destroyed = true;
      this.emit("destroy", this);
      this.removeAllListeners();
    }
    update() {
      if (this.noFrame) {
        this.frame.width = this._source.width;
        this.frame.height = this._source.height;
      }
      this.updateUvs();
      this.emit("update", this);
    }
    get baseTexture() {
      deprecation(v8_0_0, "Texture.baseTexture is now Texture.source");
      return this._source;
    }
  };
  Texture.EMPTY = new Texture({ label: "EMPTY", source: new TextureSourceRef({ label: "EMPTY" }) });
  Texture.EMPTY.destroy = noop;
  Texture.WHITE = new Texture({
    source: new BufferImageSource({
      resource: new Uint8Array([255, 255, 255, 255]),
      width: 1,
      height: 1,
      alphaMode: "premultiply-alpha-on-upload",
      label: "WHITE",
    }),
    label: "WHITE",
  });
  Texture.WHITE.destroy = noop;
});
