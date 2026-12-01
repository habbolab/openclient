var RoomObjectDimmerStateUpdateEvent = class RoomObjectDimmerStateUpdateEvent extends RoomObjectEvent {
  constructor(t, r, a, s, o, d, c = false, f = false, l = false) {
    super(RoomObjectDimmerStateUpdateEvent.DIMMER_STATE, t, f, l);
    this._state = r;
    this._presetId = a;
    this._effectId = s;
    this._color = o;
    this._brightness = d;
    this.dimmerLighting = c;
  }
  static {
    __name(this, "RoomObjectDimmerStateUpdateEvent");
  }
  static DIMMER_STATE = "RODSUE_DIMMER_STATE";
  get state() {
    return this._state;
  }
  get presetId() {
    return this._presetId;
  }
  get effectId() {
    return this._effectId;
  }
  get color() {
    return this._color;
  }
  get brightness() {
    return this._brightness;
  }
};
