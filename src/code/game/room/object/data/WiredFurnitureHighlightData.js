var WiredFurnitureHighlightData = class {
  static {
    __name(this, "WiredFurnitureHighlightData");
  }
  _highlightType;
  _strength;
  _color;
  _animationMode;
  _easingMode;
  constructor(e, t, r, a, s) {
    this._highlightType = e | 0;
    this._strength = t | 0;
    this._color = r | 0;
    this._animationMode = a | 0;
    this._easingMode = s | 0;
  }
  get highlightType() {
    return this._highlightType;
  }
  get strength() {
    return this._strength;
  }
  get color() {
    return this._color;
  }
  get animationMode() {
    return this._animationMode;
  }
  get easingMode() {
    return this._easingMode;
  }
};
