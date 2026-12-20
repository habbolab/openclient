var DirectionData = class {
  static {
    __name(this, "DirectionData");
  }
  static USE_DEFAULT_DIRECTION = -1;
  _layers = [];
  constructor(layerCount) {
    for (let i = 0; i < layerCount; i++) this._layers.push(new LayerData());
  }
  dispose() {
    this._layers = null;
  }
  get layerCount() {
    return this._layers.length;
  }
  getTag(layerId) {
    return this.getLayer(layerId)?.tag ?? LayerData.DEFAULT_TAG;
  }
  setTag(layerId, value) {
    let layer = this.getLayer(layerId);
    if (layer != null) {
      layer.tag = value;
    }
  }
  getInk(layerId) {
    return this.getLayer(layerId)?.ink ?? LayerData.DEFAULT_INK;
  }
  setInk(layerId, value) {
    let layer = this.getLayer(layerId);
    if (layer != null) {
      layer.ink = value;
    }
  }
  getAlpha(layerId) {
    return this.getLayer(layerId)?.alpha ?? LayerData.DEFAULT_ALPHA;
  }
  setAlpha(layerId, value) {
    let layer = this.getLayer(layerId);
    if (layer != null) {
      layer.alpha = value;
    }
  }
  getIgnoreMouse(layerId) {
    return this.getLayer(layerId)?.ignoreMouse ?? LayerData.DEFAULT_IGNORE_MOUSE;
  }
  setIgnoreMouse(layerId, value) {
    let layer = this.getLayer(layerId);
    if (layer != null) {
      layer.ignoreMouse = value;
    }
  }
  getXOffset(layerId) {
    return this.getLayer(layerId)?.xOffset ?? LayerData.DEFAULT_X_OFFSET;
  }
  setXOffset(layerId, value) {
    let layer = this.getLayer(layerId);
    if (layer != null) {
      layer.xOffset = value;
    }
  }
  getYOffset(layerId) {
    return this.getLayer(layerId)?.yOffset ?? LayerData.DEFAULT_Y_OFFSET;
  }
  setYOffset(layerId, value) {
    let layer = this.getLayer(layerId);
    if (layer != null) {
      layer.yOffset = value;
    }
  }
  getZOffset(layerId) {
    return this.getLayer(layerId)?.zOffset ?? LayerData.DEFAULT_Z_OFFSET;
  }
  setZOffset(layerId, value) {
    let layer = this.getLayer(layerId);
    if (layer != null) {
      layer.zOffset = value;
    }
  }
  copyValues(directionData) {
    if (!(directionData == null || this.layerCount !== directionData.layerCount))
      for (let i = 0; i < this.layerCount; i++) this.getLayer(i)?.copyValues(directionData.getLayer(i));
  }
  getLayer(layerId) {
    return layerId < 0 || layerId >= this.layerCount ? null : (this._layers[layerId] ?? null);
  }
};
