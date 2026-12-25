var BITMAP_RUN_BATCHER_NAME = "flashBitmapRun";
var BitmapRunBatchable = class {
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
    __name(this, "BitmapRunBatchable");
  }
  batcherName = BITMAP_RUN_BATCHER_NAME;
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
var PackedColorBatchableSprite = class extends BatchableSprite {
  static {
    __name(this, "PackedColorBatchableSprite");
  }
  packedColor = 0;
  get color() {
    return this.packedColor;
  }
};
var BitmapRunBatcher = class extends DefaultBatcherExport {
  static {
    __name(this, "BitmapRunBatcher");
  }
  constructor(options) {
    super(options);
    let batcher = this;
    batcher.name = BITMAP_RUN_BATCHER_NAME;
  }
  _packingSprite = new PackedColorBatchableSprite();
  _transform = new Matrix();
  _bounds = { minX: 0, minY: 0, maxX: 0, maxY: 0 };
  packAttributes(element, float32View, uint32View, attributeIndex, textureId) {
    let run = element;
    let packingSprite = this._packingSprite;
    let scene = run.scene;
    let groupTransform = scene.groupTransform;
    let runTransform = this._transform.copyFrom(groupTransform);
    let bounds = this._bounds;
    packingSprite.transform = runTransform;
    packingSprite.bounds = bounds;
    packingSprite.roundPixels = 1;
    for (let i = run.start; i < run.end; i++) {
      let layer = run.layers[i];
      let nativeTexture = layer.nativeTexture;
      if (nativeTexture == null || nativeTexture.source !== run.texture.source)
        uint32View.fill(0, attributeIndex, attributeIndex + this.vertexSize * 4);
      else {
        let trim = nativeTexture.trim;
        bounds.minX = trim?.x ?? 0;
        bounds.minY = trim?.y ?? 0;
        bounds.maxX = bounds.minX + (trim ?? nativeTexture.orig).width;
        bounds.maxY = bounds.minY + (trim ?? nativeTexture.orig).height;
        runTransform.tx = groupTransform.a * layer._deferredX + groupTransform.c * layer._deferredY + groupTransform.tx;
        runTransform.ty = groupTransform.b * layer._deferredX + groupTransform.d * layer._deferredY + groupTransform.ty;
        let alpha = layer._deferredAlpha < 0 ? layer.alpha : layer._deferredAlpha / 255;
        packingSprite.packedColor = scene.groupColor | ((scene.groupAlpha * alpha * 255) << 24);
        packingSprite.texture = nativeTexture;
        this.packQuadAttributes(packingSprite, float32View, uint32View, attributeIndex, textureId);
      }
      attributeIndex += this.vertexSize * 4;
    }
    packingSprite.reset();
  }
  packIndex(element, indexBuffer, indexStart, vertexOffset) {
    for (let i = 0; i < element.indexSize; i += 6) {
      this.packQuadIndex(indexBuffer, indexStart + i, vertexOffset);
      vertexOffset += 4;
    }
  }
};
extensions.add({ type: ExtensionType.Batcher, name: BITMAP_RUN_BATCHER_NAME, ref: BitmapRunBatcher });
