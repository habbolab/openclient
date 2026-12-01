var UserHighlightData = class {
  static {
    __name(this, "UserHighlightData");
  }
  _roomIndex;
  _highlightType;
  _strength;
  _color;
  _animationMode;
  _easingMode;
  constructor(e, t, r, a, s, o) {
    this._roomIndex = e | 0;
    this._highlightType = t | 0;
    this._strength = r | 0;
    this._color = a | 0;
    this._animationMode = s | 0;
    this._easingMode = o | 0;
  }
  get roomIndex() {
    return this._roomIndex;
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
