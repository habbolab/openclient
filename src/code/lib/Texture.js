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
      source: textureSource,
      label,
      frame,
      orig,
      trim,
      defaultAnchor,
      defaultBorders,
      rotate,
      dynamic,
    } = {}) {
      super();
      this.uid = uid("texture");
      this.uvs = { x0: 0, y0: 0, x1: 0, y1: 0, x2: 0, y2: 0, x3: 0, y3: 0 };
      this.frame = new Rectangle();
      this.noFrame = false;
      this.dynamic = false;
      this.isTexture = true;
      this.label = label;
      this.source = textureSource?.source ?? new TextureSourceRef();
      this.noFrame = !frame;
      if (frame) this.frame.copyFrom(frame);
      else {
        let { width: sourceWidth, height: sourceHeight } = this._source;
        this.frame.width = sourceWidth;
        this.frame.height = sourceHeight;
      }
      this.orig = orig || this.frame;
      this.trim = trim;
      this.rotate = rotate ?? 0;
      this.defaultAnchor = defaultAnchor;
      this.defaultBorders = defaultBorders;
      this.destroyed = false;
      this.dynamic = dynamic || false;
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
      let { uvs, frame } = this;
      let { width: sourceWidth, height: sourceHeight } = this._source;
      let frameX = frame.x / sourceWidth;
      let frameY = frame.y / sourceHeight;
      let frameWidth = frame.width / sourceWidth;
      let frameHeight = frame.height / sourceHeight;
      let rotate = this.rotate;
      if (rotate) {
        let halfWidth = frameWidth / 2;
        let halfHeight = frameHeight / 2;
        let centerX = frameX + halfWidth;
        let centerY = frameY + halfHeight;
        rotate = groupD8.add(rotate, groupD8.NW);
        uvs.x0 = centerX + halfWidth * groupD8.uX(rotate);
        uvs.y0 = centerY + halfHeight * groupD8.uY(rotate);
        rotate = groupD8.add(rotate, 2);
        uvs.x1 = centerX + halfWidth * groupD8.uX(rotate);
        uvs.y1 = centerY + halfHeight * groupD8.uY(rotate);
        rotate = groupD8.add(rotate, 2);
        uvs.x2 = centerX + halfWidth * groupD8.uX(rotate);
        uvs.y2 = centerY + halfHeight * groupD8.uY(rotate);
        rotate = groupD8.add(rotate, 2);
        uvs.x3 = centerX + halfWidth * groupD8.uX(rotate);
        uvs.y3 = centerY + halfHeight * groupD8.uY(rotate);
      } else {
        uvs.x0 = frameX;
        uvs.y0 = frameY;
        uvs.x1 = frameX + frameWidth;
        uvs.y1 = frameY;
        uvs.x2 = frameX + frameWidth;
        uvs.y2 = frameY + frameHeight;
        uvs.x3 = frameX;
        uvs.y3 = frameY + frameHeight;
      }
    }
    destroy(destroySource = false) {
      if (this._source) {
        this._source.off("resize", this.update, this);
        if (destroySource) {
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
