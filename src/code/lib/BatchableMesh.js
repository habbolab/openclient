var BatchableMesh = class {
  static {
    __name(this, "BatchableMesh");
  }
  constructor() {
    this.batcherName = "default";
    this.packAsQuad = false;
    this.indexOffset = 0;
    this.attributeOffset = 0;
    this.roundPixels = 0;
    this._batcher = null;
    this._batch = null;
    this._textureMatrixUpdateId = -1;
    this._uvUpdateId = -1;
  }
  get blendMode() {
    return this.renderable.groupBlendMode;
  }
  get topology() {
    return this._topology || this.geometry.topology;
  }
  set topology(e) {
    this._topology = e;
  }
  reset() {
    this.renderable = null;
    this.texture = null;
    this._batcher = null;
    this._batch = null;
    this.geometry = null;
    this._uvUpdateId = -1;
    this._textureMatrixUpdateId = -1;
  }
  setTexture(e) {
    if (this.texture !== e) {
      this.texture = e;
      this._textureMatrixUpdateId = -1;
    }
  }
  get uvs() {
    let t = this.geometry.getBuffer("aUV");
    let r = t.data;
    let a = r;
    let s = this.texture.textureMatrix;
    if (!s.isSimple) {
      a = this._transformedUvs;
      if (this._textureMatrixUpdateId !== s._updateID || this._uvUpdateId !== t._updateID) {
        if (!a || a.length < r.length) {
          a = this._transformedUvs = new Float32Array(r.length);
        }
        this._textureMatrixUpdateId = s._updateID;
        this._uvUpdateId = t._updateID;
        s.multiplyUvs(r, a);
      }
    }
    return a;
  }
  get positions() {
    return this.geometry.positions;
  }
  get indices() {
    return this.geometry.indices;
  }
  get color() {
    return this.renderable.groupColorAlpha;
  }
  get groupTransform() {
    return this.renderable.groupTransform;
  }
  get attributeSize() {
    return this.geometry.positions.length / 2;
  }
  get indexSize() {
    return this.geometry.indices.length;
  }
};
initCache();
initObservablePoint();
initTexture();
initDeprecation();
initMatrix();
initObservablePoint();
