var textureMatrixTempMatrix;
var TextureMatrix;
var initTextureMatrix = __esm(() => {
  "use strict";

  initMatrix();
  textureMatrixTempMatrix = new Matrix();
  TextureMatrix = class {
    static {
      __name(this, "TextureMatrix");
    }
    constructor(e, t) {
      this.mapCoord = new Matrix();
      this.uClampFrame = new Float32Array(4);
      this.uClampOffset = new Float32Array(2);
      this._updateID = 0;
      this.clampOffset = 0;
      if (typeof t > "u") {
        this.clampMargin = e.width < 10 ? 0 : 0.5;
      } else {
        this.clampMargin = t;
      }
      this.isSimple = false;
      this.texture = e;
    }
    get texture() {
      return this._texture;
    }
    set texture(e) {
      if (this._texture !== e) {
        this._texture?.removeListener("update", this.update, this);
        this._texture = e;
        this._texture.addListener("update", this.update, this);
      }
      this.update();
    }
    destroy() {
      this._texture?.removeListener("update", this.update, this);
      this._texture = null;
    }
    multiplyUvs(e, t) {
      if (t === void 0) {
        t = e;
      }
      let r = this.mapCoord;
      for (let a = 0; a < e.length; a += 2) {
        let s = e[a];
        let o = e[a + 1];
        t[a] = s * r.a + o * r.c + r.tx;
        t[a + 1] = s * r.b + o * r.d + r.ty;
      }
      return t;
    }
    update() {
      let e = this._texture;
      this._updateID++;
      let t = e.uvs;
      this.mapCoord.set(t.x1 - t.x0, t.y1 - t.y0, t.x3 - t.x0, t.y3 - t.y0, t.x0, t.y0);
      let r = e.orig;
      let a = e.trim;
      if (a) {
        textureMatrixTempMatrix.set(r.width / a.width, 0, 0, r.height / a.height, -a.x / a.width, -a.y / a.height);
        this.mapCoord.append(textureMatrixTempMatrix);
      }
      let s = e.source;
      let o = this.uClampFrame;
      let d = this.clampMargin / s._resolution;
      let c = this.clampOffset / s._resolution;
      o[0] = (e.frame.x + d + c) / s.width;
      o[1] = (e.frame.y + d + c) / s.height;
      o[2] = (e.frame.x + e.frame.width - d + c) / s.width;
      o[3] = (e.frame.y + e.frame.height - d + c) / s.height;
      this.uClampOffset[0] = this.clampOffset / s.pixelWidth;
      this.uClampOffset[1] = this.clampOffset / s.pixelHeight;
      this.isSimple = e.frame.width === s.width && e.frame.height === s.height && e.rotate === 0;
      return true;
    }
  };
});
