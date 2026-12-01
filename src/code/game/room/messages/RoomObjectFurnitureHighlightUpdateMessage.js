var RoomObjectFurnitureHighlightUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(t, r, a, s, o, d = false) {
    super(null, null);
    this._highlightType = t;
    this._strength = r;
    this._color = a;
    this._animationMode = s;
    this._easingMode = o;
    this._initialize = d;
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
