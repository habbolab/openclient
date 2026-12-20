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
  set topology(topology) {
    this._topology = topology;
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
  setTexture(texture) {
    if (this.texture !== texture) {
      this.texture = texture;
      this._textureMatrixUpdateId = -1;
    }
  }
  get uvs() {
    let buffer = this.geometry.getBuffer("aUV");
    let data = buffer.data;
    let uvs = data;
    let textureMatrix = this.texture.textureMatrix;
    if (!textureMatrix.isSimple) {
      uvs = this._transformedUvs;
      if (this._textureMatrixUpdateId !== textureMatrix._updateID || this._uvUpdateId !== buffer._updateID) {
        if (!uvs || uvs.length < data.length) {
          uvs = this._transformedUvs = new Float32Array(data.length);
        }
        this._textureMatrixUpdateId = textureMatrix._updateID;
        this._uvUpdateId = buffer._updateID;
        textureMatrix.multiplyUvs(data, uvs);
      }
    }
    return uvs;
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
