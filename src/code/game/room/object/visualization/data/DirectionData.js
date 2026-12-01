var DirectionData = class {
  static {
    __name(this, "DirectionData");
  }
  static USE_DEFAULT_DIRECTION = -1;
  _layers = [];
  constructor(e) {
    for (let t = 0; t < e; t++) this._layers.push(new LayerData());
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
    let r = this.getLayer(e);
    if (r != null) {
      r.tag = t;
    }
  }
  getInk(e) {
    return this.getLayer(e)?.ink ?? LayerData.DEFAULT_INK;
  }
  setInk(e, t) {
    let r = this.getLayer(e);
    if (r != null) {
      r.ink = t;
    }
  }
  getAlpha(e) {
    return this.getLayer(e)?.alpha ?? LayerData.DEFAULT_ALPHA;
  }
  setAlpha(e, t) {
    let r = this.getLayer(e);
    if (r != null) {
      r.alpha = t;
    }
  }
  getIgnoreMouse(e) {
    return this.getLayer(e)?.ignoreMouse ?? LayerData.DEFAULT_IGNORE_MOUSE;
  }
  setIgnoreMouse(e, t) {
    let r = this.getLayer(e);
    if (r != null) {
      r.ignoreMouse = t;
    }
  }
  getXOffset(e) {
    return this.getLayer(e)?.xOffset ?? LayerData.DEFAULT_X_OFFSET;
  }
  setXOffset(e, t) {
    let r = this.getLayer(e);
    if (r != null) {
      r.xOffset = t;
    }
  }
  getYOffset(e) {
    return this.getLayer(e)?.yOffset ?? LayerData.DEFAULT_Y_OFFSET;
  }
  setYOffset(e, t) {
    let r = this.getLayer(e);
    if (r != null) {
      r.yOffset = t;
    }
  }
  getZOffset(e) {
    return this.getLayer(e)?.zOffset ?? LayerData.DEFAULT_Z_OFFSET;
  }
  setZOffset(e, t) {
    let r = this.getLayer(e);
    if (r != null) {
      r.zOffset = t;
    }
  }
  copyValues(e) {
    if (!(e == null || this.layerCount !== e.layerCount))
      for (let t = 0; t < this.layerCount; t++) this.getLayer(t)?.copyValues(e.getLayer(t));
  }
  getLayer(e) {
    return e < 0 || e >= this.layerCount ? null : (this._layers[e] ?? null);
  }
};
