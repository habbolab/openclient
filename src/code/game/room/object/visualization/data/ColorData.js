var ColorData = class ColorData {
  static {
    __name(this, "ColorData");
  }
  static DEFAULT_COLOR = 16777215;
  _colors = [];
  constructor(layerCount) {
    for (let i = 0; i < layerCount; i++) this._colors.push(ColorData.DEFAULT_COLOR);
  }
  dispose() {
    this._colors = null;
  }
  setColor(color, layerId) {
    if (!(layerId < 0 || layerId >= this._colors.length)) {
      this._colors[layerId] = color;
    }
  }
  getColor(layerId) {
    return layerId < 0 || layerId >= this._colors.length
      ? ColorData.DEFAULT_COLOR
      : (this._colors[layerId] ?? ColorData.DEFAULT_COLOR);
  }
};
