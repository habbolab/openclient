var PlaneMaskManager = class {
  static {
    __name(this, "PlaneMaskManager");
  }
  _assetCollection = null;
  _masks = new Map();
  _data = null;
  get data() {
    return this._data;
  }
  dispose() {
    for (let mask of this._masks.values()) mask.dispose();
    this._masks.clear();
    this._assetCollection = null;
    this._data = null;
  }
  initialize(data) {
    this._data = data;
  }
  initializeAssetCollection(assetCollection) {
    if (!(this._data == null || assetCollection == null)) {
      this._assetCollection = assetCollection;
      this.parseMasks(this._data, assetCollection);
    }
  }
  updateMask(bitmapData, maskId, scale, vector3d, x, y) {
    let graphicAsset = this._masks.get(maskId)?.getGraphicAsset(scale, vector3d) ?? null;
    let nativeTexture = graphicAsset?.nativeTexture ?? graphicAsset?.asset?.content?.texture ?? null;
    if (nativeTexture == null) return true;
    let flashMatrix = new FlashMatrix();
    let scaleX = graphicAsset?.flipH ? -1 : 1;
    let scaleY = graphicAsset?.flipV ? -1 : 1;
    let flipOffsetX = graphicAsset?.flipH ? nativeTexture.width : 0;
    let flipOffsetY = graphicAsset?.flipV ? nativeTexture.height : 0;
    flashMatrix.scale(scaleX, scaleY);
    flashMatrix.translate(
      Math.trunc(x) + (graphicAsset?.offsetX ?? 0) + flipOffsetX,
      Math.trunc(y) + (graphicAsset?.offsetY ?? 0) + flipOffsetY,
    );
    let sprite = new Sprite(nativeTexture);
    sprite.setFromMatrix(
      new Matrix(flashMatrix.a, flashMatrix.b, flashMatrix.c, flashMatrix.d, flashMatrix.tx, flashMatrix.ty),
    );
    renderContainerToTexture(bitmapData, sprite, false);
    sprite.destroy();
    return true;
  }
  getMask(maskId) {
    return this._masks.get(maskId) ?? null;
  }
  parseMasks(data, graphicAssetCollection) {
    for (let maskNode of data.child("mask").toArray()) {
      if (typeof maskNode != "object" || maskNode == null || !XMLValidator.checkRequiredAttributes(maskNode, ["id"]))
        continue;
      let maskElement = maskNode;
      let maskId = String(maskElement.attribute("id") ?? "");
      if (this._masks.has(maskId)) continue;
      let planeMask = new PlaneMask();
      for (let visualizationNode of maskElement.child("maskVisualization").toArray()) {
        if (
          typeof visualizationNode != "object" ||
          visualizationNode == null ||
          !XMLValidator.checkRequiredAttributes(visualizationNode, ["size"])
        )
          continue;
        let visualizationElement = visualizationNode;
        let size = Number.parseInt(String(visualizationElement.attribute("size") ?? "0"), 10);
        let maskVisualization = planeMask.createMaskVisualization(size);
        if (maskVisualization == null) continue;
        let assetName = this.parseMaskBitmaps(
          visualizationElement.child("bitmap").toArray(),
          maskVisualization,
          graphicAssetCollection,
        );
        if (assetName != null) {
          planeMask.setAssetName(size, assetName);
        }
      }
      this._masks.set(maskId, planeMask);
    }
  }
  parseMaskBitmaps(bitmapNodes, planeMaskVisualization, graphicAssetCollection) {
    let unflippedAssetName = null;
    for (let bitmapNode of bitmapNodes) {
      if (
        typeof bitmapNode != "object" ||
        bitmapNode == null ||
        !XMLValidator.checkRequiredAttributes(bitmapNode, ["assetName"])
      )
        continue;
      let bitmapElement = bitmapNode;
      let normalMinX = this.parseNumberAttribute(
        bitmapElement,
        "normalMinX",
        PlaneMaskVisualization.MIN_NORMAL_COORDINATE_VALUE,
      );
      let normalMaxX = this.parseNumberAttribute(
        bitmapElement,
        "normalMaxX",
        PlaneMaskVisualization.MAX_NORMAL_COORDINATE_VALUE,
      );
      let normalMinY = this.parseNumberAttribute(
        bitmapElement,
        "normalMinY",
        PlaneMaskVisualization.MIN_NORMAL_COORDINATE_VALUE,
      );
      let normalMaxY = this.parseNumberAttribute(
        bitmapElement,
        "normalMaxY",
        PlaneMaskVisualization.MAX_NORMAL_COORDINATE_VALUE,
      );
      let assetName = String(bitmapElement.attribute("assetName") ?? "");
      let asset = graphicAssetCollection.getAsset(assetName);
      if (asset != null) {
        if (!asset.flipH) {
          unflippedAssetName = assetName;
        }
        planeMaskVisualization.addBitmap(asset, normalMinX, normalMaxX, normalMinY, normalMaxY);
      }
    }
    return unflippedAssetName;
  }
  parseNumberAttribute(element, attributeName, defaultValue) {
    let value = String(element.attribute(attributeName) ?? "");
    return value.length > 0 ? Number.parseFloat(value) : defaultValue;
  }
};
