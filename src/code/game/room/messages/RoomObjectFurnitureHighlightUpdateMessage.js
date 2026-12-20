var RoomObjectFurnitureHighlightUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(highlightType, strength, color, animationMode, easingMode, initialize = false) {
    super(null, null);
    this._highlightType = highlightType;
    this._strength = strength;
    this._color = color;
    this._animationMode = animationMode;
    this._easingMode = easingMode;
    this._initialize = initialize;
    this._highlightType |= 0;
    this._strength |= 0;
    this._color |= 0;
    this._animationMode |= 0;
    this._easingMode |= 0;
    this._initialize = !!this._initialize;
  }
  static {
    __name(this, "RoomObjectFurnitureHighlightUpdateMessage");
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
  get initialize() {
    return this._initialize;
  }
};
