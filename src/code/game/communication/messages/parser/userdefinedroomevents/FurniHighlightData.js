var FurniHighlightData = class {
  static {
    __name(this, "FurniHighlightData");
  }
  _furniId;
  _highlightType;
  _strength;
  _color;
  _animationMode;
  _easingMode;
  constructor(e, t, r, a, s, o) {
    this._furniId = e | 0;
    this._highlightType = t | 0;
    this._strength = r | 0;
    this._color = a | 0;
    this._animationMode = s | 0;
    this._easingMode = o | 0;
  }
  get furniId() {
    return this._furniId;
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
