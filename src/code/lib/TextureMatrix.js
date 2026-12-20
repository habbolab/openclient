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
    constructor(texture, clampMargin) {
      this.mapCoord = new Matrix();
      this.uClampFrame = new Float32Array(4);
      this.uClampOffset = new Float32Array(2);
      this._updateID = 0;
      this.clampOffset = 0;
      if (typeof clampMargin > "u") {
        this.clampMargin = texture.width < 10 ? 0 : 0.5;
      } else {
        this.clampMargin = clampMargin;
      }
      this.isSimple = false;
      this.texture = texture;
    }
    get texture() {
      return this._texture;
    }
    set texture(texture) {
      if (this._texture !== texture) {
        this._texture?.removeListener("update", this.update, this);
        this._texture = texture;
        this._texture.addListener("update", this.update, this);
      }
      this.update();
    }
    destroy() {
      this._texture?.removeListener("update", this.update, this);
      this._texture = null;
    }
    multiplyUvs(uvs, out) {
      if (out === void 0) {
        out = uvs;
      }
      let mapCoord = this.mapCoord;
      for (let i = 0; i < uvs.length; i += 2) {
        let x = uvs[i];
        let y = uvs[i + 1];
        out[i] = x * mapCoord.a + y * mapCoord.c + mapCoord.tx;
        out[i + 1] = x * mapCoord.b + y * mapCoord.d + mapCoord.ty;
      }
      return out;
    }
    update() {
      let texture = this._texture;
      this._updateID++;
      let uvs = texture.uvs;
      this.mapCoord.set(uvs.x1 - uvs.x0, uvs.y1 - uvs.y0, uvs.x3 - uvs.x0, uvs.y3 - uvs.y0, uvs.x0, uvs.y0);
      let orig = texture.orig;
      let trim = texture.trim;
      if (trim) {
        textureMatrixTempMatrix.set(
          orig.width / trim.width,
          0,
          0,
          orig.height / trim.height,
          -trim.x / trim.width,
          -trim.y / trim.height,
        );
        this.mapCoord.append(textureMatrixTempMatrix);
      }
      let source = texture.source;
      let uClampFrame = this.uClampFrame;
      let margin = this.clampMargin / source._resolution;
      let offset = this.clampOffset / source._resolution;
      uClampFrame[0] = (texture.frame.x + margin + offset) / source.width;
      uClampFrame[1] = (texture.frame.y + margin + offset) / source.height;
      uClampFrame[2] = (texture.frame.x + texture.frame.width - margin + offset) / source.width;
      uClampFrame[3] = (texture.frame.y + texture.frame.height - margin + offset) / source.height;
      this.uClampOffset[0] = this.clampOffset / source.pixelWidth;
      this.uClampOffset[1] = this.clampOffset / source.pixelHeight;
      this.isSimple =
        texture.frame.width === source.width && texture.frame.height === source.height && texture.rotate === 0;
      return true;
    }
  };
});
