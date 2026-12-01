var RoomObjectFurnitureTransparencyUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(t, r, a, s = false) {
    super(null, null);
    this._transparency = t;
    this._allowClickThrough = r;
    this._easingMode = a;
    this._initialize = s;
    this._transparency |= 0;
    this._easingMode |= 0;
    this._allowClickThrough = !!this._allowClickThrough;
    this._initialize = !!this._initialize;
  }
  static {
    __name(this, "RoomObjectFurnitureTransparencyUpdateMessage");
  }
  get transparency() {
    return this._transparency;
  }
  get allowClickThrough() {
    return this._allowClickThrough;
  }
  get easingMode() {
    return this._easingMode;
  }
  get initialize() {
    return this._initialize;
  }
};
