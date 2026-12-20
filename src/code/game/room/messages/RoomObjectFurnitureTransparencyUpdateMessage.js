var RoomObjectFurnitureTransparencyUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(transparency, allowClickThrough, easingMode, initialize = false) {
    super(null, null);
    this._transparency = transparency;
    this._allowClickThrough = allowClickThrough;
    this._easingMode = easingMode;
    this._initialize = initialize;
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
