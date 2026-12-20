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
  initialize(xml) {
    this.reset();
    if (xml == null) return false;
    let type = String(xml.attribute("type") ?? "");
    return type.length === 0
      ? false
      : ((this._typeTag = type), this.defineVisualizations(xml) ? true : (this.reset(), false));
  }
  getType() {
    return this._typeTag;
  }
  getSize(lastSizeScale) {
    if (lastSizeScale === this._lastSizeScale) return this._lastSize;
    let sizeIndex = this.getSizeIndex(lastSizeScale);
    let size = sizeIndex < this._sizes.length ? (this._sizes[sizeIndex] ?? -1) : -1;
    this._lastSizeScale = lastSizeScale;
    this._lastSize = size;
    return size;
  }
  getLayerCount(scale) {
    return this.getSizeData(scale)?.layerCount ?? 0;
  }
  getDirectionValue(scale, direction) {
    return this.getSizeData(scale)?.getDirectionValue(direction) ?? 0;
  }
  getTag(scale, direction, layerId) {
    return this.getSizeData(scale)?.getTag(direction, layerId) ?? LayerData.DEFAULT_TAG;
  }
  getInk(scale, direction, layerId) {
    return this.getSizeData(scale)?.getInk(direction, layerId) ?? LayerData.DEFAULT_INK;
  }
  getAlpha(scale, direction, layerId) {
    return this.getSizeData(scale)?.getAlpha(direction, layerId) ?? LayerData.DEFAULT_ALPHA;
  }
  getColor(scale, direction, layerId) {
    return this.getSizeData(scale)?.getColor(direction, layerId) ?? ColorData.DEFAULT_COLOR;
  }
  getIgnoreMouse(scale, direction, layerId) {
    return this.getSizeData(scale)?.getIgnoreMouse(direction, layerId) ?? LayerData.DEFAULT_IGNORE_MOUSE;
  }
  getXOffset(scale, direction, layerId) {
    return this.getSizeData(scale)?.getXOffset(direction, layerId) ?? LayerData.DEFAULT_X_OFFSET;
  }
  getYOffset(scale, direction, layerId) {
    return this.getSizeData(scale)?.getYOffset(direction, layerId) ?? LayerData.DEFAULT_Y_OFFSET;
  }
  getZOffset(scale, direction, layerId) {
    return this.getSizeData(scale)?.getZOffset(direction, layerId) ?? LayerData.DEFAULT_Z_OFFSET;
  }
  createSizeData(size, layerCount, angle) {
    return new SizeData(layerCount, angle);
  }
  processVisualizationElement(sizeData, element) {
    if (sizeData == null || element == null) return false;
    switch (String(element.name())) {
      case "layers":
        return sizeData.defineLayers(element);
      case "directions":
        return sizeData.defineDirections(element);
      case "colors":
        return sizeData.defineColors(element);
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
  defineVisualizations(xml) {
    let visualizations = xml.child("graphics").child("visualization");
    if (visualizations.length() === 0) return false;
    for (let visualizationNode of visualizations.toArray()) {
      if (
        !(visualizationNode instanceof Object) ||
        !("attribute" in visualizationNode) ||
        !XMLValidator.checkRequiredAttributes(visualizationNode, ["size", "layerCount", "angle"])
      )
        return false;
      let visualization = visualizationNode;
      let size = Number.parseInt(String(visualization.attribute("size") ?? "1"), 10);
      let layerCount = Number.parseInt(String(visualization.attribute("layerCount") ?? "0"), 10);
      let angle = Number.parseInt(String(visualization.attribute("angle") ?? "0"), 10);
      if (size < 1) {
        size = 1;
      }
      if (this._sizeDatas.getValue(String(size)) != null) return false;
      let sizeData = this.createSizeData(size, layerCount, angle);
      if (sizeData == null) return false;
      for (let visualizationElement of visualization.children().toArray())
        if (
          !(visualizationElement == null || typeof visualizationElement != "object") &&
          !this.processVisualizationElement(sizeData, visualizationElement)
        ) {
          sizeData.dispose();
          return false;
        }
      this._sizeDatas.add(String(size), sizeData);
      this._sizes.push(size);
      this._sizes.sort((sizeA, sizeB) => sizeA - sizeB);
    }
    return true;
  }
  getSizeIndex(scale) {
    let sizeIndex = 0;
    if (scale > 0)
      for (let i = 1; i < this._sizes.length; i++) {
        let size = this._sizes[i] ?? 0;
        let previousSize = this._sizes[i - 1] ?? 0;
        if (size > scale) {
          if (size / scale < scale / previousSize) {
            sizeIndex = i;
          }
          break;
        }
        sizeIndex = i;
      }
    return sizeIndex;
  }
};
