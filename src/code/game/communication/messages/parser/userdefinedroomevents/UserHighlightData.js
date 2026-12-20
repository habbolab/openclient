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
  constructor(roomIndex, highlightType, strength, color, animationMode, easingMode) {
    this._roomIndex = roomIndex | 0;
    this._highlightType = highlightType | 0;
    this._strength = strength | 0;
    this._color = color | 0;
    this._animationMode = animationMode | 0;
    this._easingMode = easingMode | 0;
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
