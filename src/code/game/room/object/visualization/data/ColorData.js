var ColorData = class ColorData {
  static {
    __name(this, "ColorData");
  }
  static DEFAULT_COLOR = 16777215;
  _colors = [];
  constructor(e) {
    for (let t = 0; t < e; t++) this._colors.push(ColorData.DEFAULT_COLOR);
  }
  dispose() {
    this._colors = null;
  }
  setColor(e, t) {
    if (!(t < 0 || t >= this._colors.length)) {
      this._colors[t] = e;
    }
  }
  getColor(e) {
    return e < 0 || e >= this._colors.length ? ColorData.DEFAULT_COLOR : (this._colors[e] ?? ColorData.DEFAULT_COLOR);
  }
};
