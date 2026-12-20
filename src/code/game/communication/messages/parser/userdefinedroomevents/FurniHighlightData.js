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
  constructor(furniId, highlightType, strength, color, animationMode, easingMode) {
    this._furniId = furniId | 0;
    this._highlightType = highlightType | 0;
    this._strength = strength | 0;
    this._color = color | 0;
    this._animationMode = animationMode | 0;
    this._easingMode = easingMode | 0;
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
