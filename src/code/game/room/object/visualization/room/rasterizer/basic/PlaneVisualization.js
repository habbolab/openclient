var PlaneVisualization = class {
  constructor(size, layerCount, geometry) {
    this.geometry = geometry;
    let clampedLayerCount = Math.max(0, layerCount);
    for (let i = 0; i < clampedLayerCount; i++) this._layers.push(null);
  }
  static {
    __name(this, "PlaneVisualization");
  }
  _layers = [];
  _cachedBitmapNormal = new Vector3d();
  _isCached = false;
  _hasAnimationLayers = false;
  get hasAnimationLayers() {
    return this._hasAnimationLayers;
  }
  dispose() {
    for (let layer of this._layers) layer?.dispose();
    this._layers = [];
  }
  clearCache() {
    if (this._isCached) {
      this._cachedBitmapNormal.assign(new Vector3d());
      for (let layer of this._layers) layer?.clearCache();
      this._isCached = false;
    }
  }
  setLayer(layerIndex, planeMaterial, color, align, offset = 0) {
    return layerIndex < 0 || layerIndex > this._layers.length
      ? false
      : (this._layers[layerIndex]?.dispose(),
        (this._layers[layerIndex] = new PlaneVisualizationLayer(planeMaterial, color, align, offset)),
        true);
  }
  setAnimationLayer(layerIndex, layerNode, graphicAssetCollection) {
    return layerIndex < 0 || layerIndex > this._layers.length
      ? false
      : (this._layers[layerIndex]?.dispose(),
        (this._layers[layerIndex] = new PlaneVisualizationAnimationLayer(layerNode, graphicAssetCollection)),
        (this._hasAnimationLayers = true),
        true);
  }
  getLayers() {
    return this._layers;
  }
  isStaticForNormal(normal, hasTexture) {
    return (
      !this._hasAnimationLayers &&
      this._layers.every((layer) =>
        layer == null
          ? true
          : layer instanceof PlaneVisualizationLayer
            ? !hasTexture || (layer.getMaterial()?.getMaterialCellMatrix(normal)?.isStatic ?? true)
            : false,
      )
    );
  }
  render(
    bitmapData,
    width,
    height,
    vector3d,
    useTexture,
    offsetX = 0,
    offsetY = 0,
    maxX = 0,
    maxY = 0,
    unscaledMaxX = 0,
    unscaledMaxY = 0,
    time = 0,
  ) {
    width = Math.max(1, width);
    height = Math.max(1, height);
    if (bitmapData == null || bitmapData.width !== width || bitmapData.height !== height) {
      bitmapData = null;
    }
    this._isCached = true;
    if (bitmapData == null) bitmapData = createNearestRenderTexture(width, height);
    else if (!fillRenderTexture(bitmapData, 16777215, 0)) return null;
    this._cachedBitmapNormal.assign(vector3d);
    for (let i = 0; i < this._layers.length; i++) {
      let layer = this._layers[i];
      if (layer instanceof PlaneVisualizationLayer) {
        layer.render(`${i}`, bitmapData, width, height, vector3d, useTexture, offsetX, offsetY);
      } else {
        if (layer instanceof PlaneVisualizationAnimationLayer) {
          layer.render(
            bitmapData,
            width,
            height,
            vector3d,
            offsetX,
            offsetY,
            maxX,
            maxY,
            unscaledMaxX,
            unscaledMaxY,
            time,
          );
        }
      }
    }
    return bitmapData;
  }
};
