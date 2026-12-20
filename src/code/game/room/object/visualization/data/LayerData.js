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
  set tag(tag) {
    this._tag = tag;
  }
  get ink() {
    return this._ink;
  }
  set ink(ink) {
    this._ink = ink;
  }
  get alpha() {
    return this._alpha;
  }
  set alpha(alpha) {
    this._alpha = alpha;
  }
  get ignoreMouse() {
    return this._ignoreMouse;
  }
  set ignoreMouse(ignoreMouse) {
    this._ignoreMouse = ignoreMouse;
  }
  get xOffset() {
    return this._xOffset;
  }
  set xOffset(xOffset) {
    this._xOffset = xOffset;
  }
  get yOffset() {
    return this._yOffset;
  }
  set yOffset(yOffset) {
    this._yOffset = yOffset;
  }
  get zOffset() {
    return this._zOffset;
  }
  set zOffset(zOffset) {
    this._zOffset = zOffset;
  }
  copyValues(layerData) {
    if (layerData != null) {
      this.tag = layerData.tag;
      this.ink = layerData.ink;
      this.alpha = layerData.alpha;
      this.ignoreMouse = layerData.ignoreMouse;
      this.xOffset = layerData.xOffset;
      this.yOffset = layerData.yOffset;
      this.zOffset = layerData.zOffset;
    }
  }
};
