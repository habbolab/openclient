var RoomEngineHSLColorEnableEvent = class extends RoomEngineEvent {
  constructor(type, roomId, enable, hue, saturation, lightness, bubbles = false, cancelable = false) {
    super(type, roomId, bubbles, cancelable);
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
