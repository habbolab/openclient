var FurnitureVisualizationData = class {
  static {
    __name(this, "FurnitureVisualizationData");
  }
  static LAYER_LIMIT = 1e3;
  static LAYER_NAMES = [
    "a",
    "b",
    "c",
    "d",
    "e",
    "f",
    "g",
    "h",
    "i",
    "j",
    "k",
    "l",
    "m",
    "n",
    "o",
    "p",
    "q",
    "r",
    "s",
    "t",
    "u",
    "v",
    "w",
    "x",
    "y",
    "z",
  ];
  _sizeDatas = new HabboMap();
  _sizes = [];
  _lastSizeData = null;
  _lastSizeDataScale = -1;
  _lastSize = -1;
  _lastSizeScale = -1;
  _typeTag = "";
  dispose() {
    for (let i = 0; i < this._sizeDatas.length; i++) this._sizeDatas.getWithIndex(i)?.dispose();
    this._sizeDatas.dispose();
    this._lastSizeData = null;
    this._sizes = null;
  }
  initialize(e) {
    this.reset();
    if (e == null) return false;
    let t = String(e.attribute("type") ?? "");
    return t.length === 0 ? false : ((this._typeTag = t), this.defineVisualizations(e) ? true : (this.reset(), false));
  }
  getType() {
    return this._typeTag;
  }
  getSize(lastSizeScale) {
    if (lastSizeScale === this._lastSizeScale) return this._lastSize;
    let sizeIndex = this.getSizeIndex(lastSizeScale);
    let r = sizeIndex < this._sizes.length ? (this._sizes[sizeIndex] ?? -1) : -1;
    this._lastSizeScale = lastSizeScale;
    this._lastSize = r;
    return r;
  }
  getLayerCount(e) {
    return this.getSizeData(e)?.layerCount ?? 0;
  }
  getDirectionValue(e, t) {
    return this.getSizeData(e)?.getDirectionValue(t) ?? 0;
  }
  getTag(e, t, r) {
    return this.getSizeData(e)?.getTag(t, r) ?? LayerData.DEFAULT_TAG;
  }
  getInk(e, t, r) {
    return this.getSizeData(e)?.getInk(t, r) ?? LayerData.DEFAULT_INK;
  }
  getAlpha(e, t, r) {
    return this.getSizeData(e)?.getAlpha(t, r) ?? LayerData.DEFAULT_ALPHA;
  }
  getColor(e, t, r) {
    return this.getSizeData(e)?.getColor(t, r) ?? ColorData.DEFAULT_COLOR;
  }
  getIgnoreMouse(e, t, r) {
    return this.getSizeData(e)?.getIgnoreMouse(t, r) ?? LayerData.DEFAULT_IGNORE_MOUSE;
  }
  getXOffset(e, t, r) {
    return this.getSizeData(e)?.getXOffset(t, r) ?? LayerData.DEFAULT_X_OFFSET;
  }
  getYOffset(e, t, r) {
    return this.getSizeData(e)?.getYOffset(t, r) ?? LayerData.DEFAULT_Y_OFFSET;
  }
  getZOffset(e, t, r) {
    return this.getSizeData(e)?.getZOffset(t, r) ?? LayerData.DEFAULT_Z_OFFSET;
  }
  createSizeData(e, t, r) {
    return new SizeData(t, r);
  }
  processVisualizationElement(sizeData, t) {
    if (sizeData == null || t == null) return false;
    switch (String(t.name())) {
      case "layers":
        return sizeData.defineLayers(t);
      case "directions":
        return sizeData.defineDirections(t);
      case "colors":
        return sizeData.defineColors(t);
      default:
        return true;
    }
  }
  getSizeData(lastSizeDataScale) {
    if (lastSizeDataScale === this._lastSizeDataScale) return this._lastSizeData;
    let sizeIndex = this.getSizeIndex(lastSizeDataScale);
    this._lastSizeData =
      sizeIndex < this._sizes.length ? (this._sizeDatas.getValue(String(this._sizes[sizeIndex])) ?? null) : null;
    this._lastSizeDataScale = lastSizeDataScale;
    return this._lastSizeData;
  }
  reset() {
    this._typeTag = "";
    for (let i = 0; i < this._sizeDatas.length; i++) this._sizeDatas.getWithIndex(i)?.dispose();
    this._sizeDatas.reset();
    this._sizes = [];
    this._lastSizeData = null;
    this._lastSizeDataScale = -1;
    this._lastSize = -1;
    this._lastSizeScale = -1;
  }
  defineVisualizations(e) {
    let t = e.child("graphics").child("visualization");
    if (t.length() === 0) return false;
    for (let r of t.toArray()) {
      if (
        !(r instanceof Object) ||
        !("attribute" in r) ||
        !XMLValidator.checkRequiredAttributes(r, ["size", "layerCount", "angle"])
      )
        return false;
      let a = r;
      let s = Number.parseInt(String(a.attribute("size") ?? "1"), 10);
      let o = Number.parseInt(String(a.attribute("layerCount") ?? "0"), 10);
      let d = Number.parseInt(String(a.attribute("angle") ?? "0"), 10);
      if (s < 1) {
        s = 1;
      }
      if (this._sizeDatas.getValue(String(s)) != null) return false;
      let sizeData = this.createSizeData(s, o, d);
      if (sizeData == null) return false;
      for (let f of a.children().toArray())
        if (!(f == null || typeof f != "object") && !this.processVisualizationElement(sizeData, f)) {
          sizeData.dispose();
          return false;
        }
      this._sizeDatas.add(String(s), sizeData);
      this._sizes.push(s);
      this._sizes.sort((f, l) => f - l);
    }
    return true;
  }
  getSizeIndex(e) {
    let t = 0;
    if (e > 0)
      for (let i = 1; i < this._sizes.length; i++) {
        let a = this._sizes[i] ?? 0;
        let s = this._sizes[i - 1] ?? 0;
        if (a > e) {
          if (a / e < e / s) {
            t = i;
          }
          break;
        }
        t = i;
      }
    return t;
  }
};
