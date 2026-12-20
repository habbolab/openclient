var DirectionData = class {
  static {
    __name(this, "DirectionData");
  }
  static USE_DEFAULT_DIRECTION = -1;
  _layers = [];
  constructor(e) {
    for (let i = 0; i < e; i++) this._layers.push(new LayerData());
  }
  dispose() {
    this._layers = null;
  }
  get layerCount() {
    return this._layers.length;
  }
  getTag(e) {
    return this.getLayer(e)?.tag ?? LayerData.DEFAULT_TAG;
  }
  setTag(e, t) {
    let layer = this.getLayer(e);
    if (layer != null) {
      layer.tag = t;
    }
  }
  getInk(e) {
    return this.getLayer(e)?.ink ?? LayerData.DEFAULT_INK;
  }
  setInk(e, t) {
    let layer = this.getLayer(e);
    if (layer != null) {
      layer.ink = t;
    }
  }
  getAlpha(e) {
    return this.getLayer(e)?.alpha ?? LayerData.DEFAULT_ALPHA;
  }
  setAlpha(e, t) {
    let layer = this.getLayer(e);
    if (layer != null) {
      layer.alpha = t;
    }
  }
  getIgnoreMouse(e) {
    return this.getLayer(e)?.ignoreMouse ?? LayerData.DEFAULT_IGNORE_MOUSE;
  }
  setIgnoreMouse(e, t) {
    let layer = this.getLayer(e);
    if (layer != null) {
      layer.ignoreMouse = t;
    }
  }
  getXOffset(e) {
    return this.getLayer(e)?.xOffset ?? LayerData.DEFAULT_X_OFFSET;
  }
  setXOffset(e, t) {
    let layer = this.getLayer(e);
    if (layer != null) {
      layer.xOffset = t;
    }
  }
  getYOffset(e) {
    return this.getLayer(e)?.yOffset ?? LayerData.DEFAULT_Y_OFFSET;
  }
  setYOffset(e, t) {
    let layer = this.getLayer(e);
    if (layer != null) {
      layer.yOffset = t;
    }
  }
  getZOffset(e) {
    return this.getLayer(e)?.zOffset ?? LayerData.DEFAULT_Z_OFFSET;
  }
  setZOffset(e, t) {
    let layer = this.getLayer(e);
    if (layer != null) {
      layer.zOffset = t;
    }
  }
  copyValues(directionData) {
    if (!(directionData == null || this.layerCount !== directionData.layerCount))
      for (let i = 0; i < this.layerCount; i++) this.getLayer(i)?.copyValues(directionData.getLayer(i));
  }
  getLayer(e) {
    return e < 0 || e >= this.layerCount ? null : (this._layers[e] ?? null);
  }
};
