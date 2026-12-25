var __RYe = "flashBitmapRun";
var _i67fdc5b9a26067 = class {
  constructor(texture, scene, layers, start, end) {
    this.texture = texture;
    this.scene = scene;
    this.layers = layers;
    this.start = start;
    this.end = end;
    this.indexSize = (end - start) * 6;
    this.attributeSize = (end - start) * 4;
  }
  static {
    __name(this, "_i67fdc5b9a26067");
  }
  batcherName = __RYe;
  blendMode = "normal";
  topology = "triangle-list";
  packAsQuad = false;
  indexSize;
  attributeSize;
  _textureId = 0;
  _attributeStart = 0;
  _indexStart = 0;
  _batcher;
  _batch;
};
var _ia638bcb10c1759 = class extends BatchableSprite {
  static {
    __name(this, "_ia638bcb10c1759");
  }
  packedColor = 0;
  get color() {
    return this.packedColor;
  }
};
var _ie1720867f56a7f = class extends DefaultBatcherExport {
  static {
    __name(this, "_ie1720867f56a7f");
  }
  constructor(e) {
    super(e);
    let t = this;
    t.name = __RYe;
  }
  _r003e14be922d38 = new _ia638bcb10c1759();
  _transform = new Matrix();
  _bounds = { minX: 0, minY: 0, maxX: 0, maxY: 0 };
  packAttributes(e, t, r, a, s) {
    let o = e;
    let d = this._r003e14be922d38;
    let scene = o.scene;
    let groupTransform = scene.groupTransform;
    let l = this._transform.copyFrom(groupTransform);
    let bounds = this._bounds;
    d.transform = l;
    d.bounds = bounds;
    d.roundPixels = 1;
    for (let i = o.start; i < o.end; i++) {
      let u = o.layers[i];
      let nativeTexture = u.nativeTexture;
      if (nativeTexture == null || nativeTexture.source !== o.texture.source) r.fill(0, a, a + this.vertexSize * 4);
      else {
        let trim = nativeTexture.trim;
        bounds.minX = trim?.x ?? 0;
        bounds.minY = trim?.y ?? 0;
        bounds.maxX = bounds.minX + (trim ?? nativeTexture.orig).width;
        bounds.maxY = bounds.minY + (trim ?? nativeTexture.orig).height;
        l.tx = groupTransform.a * u._rc697d0c51b56de + groupTransform.c * u._red1fd58a63505f + groupTransform.tx;
        l.ty = groupTransform.b * u._rc697d0c51b56de + groupTransform.d * u._red1fd58a63505f + groupTransform.ty;
        let v = u._r5207cca4498fba < 0 ? u.alpha : u._r5207cca4498fba / 255;
        d.packedColor = scene.groupColor | ((scene.groupAlpha * v * 255) << 24);
        d.texture = nativeTexture;
        this.packQuadAttributes(d, t, r, a, s);
      }
      a += this.vertexSize * 4;
    }
    d.reset();
  }
  packIndex(e, t, r, a) {
    for (let i = 0; i < e.indexSize; i += 6) {
      this.packQuadIndex(t, r + i, a);
      a += 4;
    }
  }
};
extensions.add({ type: ExtensionType.Batcher, name: __RYe, ref: _ie1720867f56a7f });
