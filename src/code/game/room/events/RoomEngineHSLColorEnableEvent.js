var RoomEngineHSLColorEnableEvent = class extends RoomEngineEvent {
  constructor(t, r, enable, hue, saturation, lightness, c = false, f = false) {
    super(t, r, c, f);
    this._enable = enable;
    this._hue = hue;
    this._saturation = saturation;
    this._lightness = lightness;
  }
  static {
    __name(this, "RoomEngineHSLColorEnableEvent");
  }
  static ROOM_BACKGROUND_COLOR = "ROHSLCEE_ROOM_BACKGROUND_COLOR";
  get enable() {
    return this._enable;
  }
  get hue() {
    return this._hue;
  }
  get saturation() {
    return this._saturation;
  }
  get lightness() {
    return this._lightness;
  }
};
