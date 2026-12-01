var RoomObjectHSLColorEnableEvent = class extends RoomObjectEvent {
  constructor(t, r, a, s, o, d, c = false, f = false) {
    super(t, r, c, f);
    this._enable = a;
    this._hue = s;
    this._saturation = o;
    this._lightness = d;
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
