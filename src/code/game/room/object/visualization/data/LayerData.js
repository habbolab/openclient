var LayerData = class LayerData {
  static {
    __name(this, "LayerData");
  }
  static DEFAULT_TAG = "";
  static DEFAULT_INK = 0;
  static DEFAULT_ALPHA = 255;
  static DEFAULT_IGNORE_MOUSE = false;
  static DEFAULT_X_OFFSET = 0;
  static DEFAULT_Y_OFFSET = 0;
  static DEFAULT_Z_OFFSET = 0;
  static INK_ADD = 1;
  static INK_SUBTRACT = 2;
  static INK_DARKEN = 3;
  static INK_DIFFERENCE = 4;
  static INK_MULTIPLY = 5;
  static INK_INVERT = 6;
  static INK_SCREEN = 7;
  _tag = LayerData.DEFAULT_TAG;
  _ink = LayerData.DEFAULT_INK;
  _alpha = LayerData.DEFAULT_ALPHA;
  _ignoreMouse = LayerData.DEFAULT_IGNORE_MOUSE;
  _xOffset = LayerData.DEFAULT_X_OFFSET;
  _yOffset = LayerData.DEFAULT_Y_OFFSET;
  _zOffset = LayerData.DEFAULT_Z_OFFSET;
  get tag() {
    return this._tag;
  }
  set tag(e) {
    this._tag = e;
  }
  get ink() {
    return this._ink;
  }
  set ink(e) {
    this._ink = e;
  }
  get alpha() {
    return this._alpha;
  }
  set alpha(e) {
    this._alpha = e;
  }
  get ignoreMouse() {
    return this._ignoreMouse;
  }
  set ignoreMouse(e) {
    this._ignoreMouse = e;
  }
  get xOffset() {
    return this._xOffset;
  }
  set xOffset(e) {
    this._xOffset = e;
  }
  get yOffset() {
    return this._yOffset;
  }
  set yOffset(e) {
    this._yOffset = e;
  }
  get zOffset() {
    return this._zOffset;
  }
  set zOffset(e) {
    this._zOffset = e;
  }
  copyValues(e) {
    if (e != null) {
      this.tag = e.tag;
      this.ink = e.ink;
      this.alpha = e.alpha;
      this.ignoreMouse = e.ignoreMouse;
      this.xOffset = e.xOffset;
      this.yOffset = e.yOffset;
      this.zOffset = e.zOffset;
    }
  }
};
