var RoomObjectHSLColorEnableEvent = class extends RoomObjectEvent {
  constructor(type, roomObject, enable, hue, saturation, lightness, bubbles = false, cancelable = false) {
    super(type, roomObject, bubbles, cancelable);
    this._enable = enable;
    this._hue = hue;
    this._saturation = saturation;
    this._lightness = lightness;
  }
  static {
    __name(this, "RoomObjectHSLColorEnableEvent");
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
