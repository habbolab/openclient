var RoomEngineDimmerStateEvent = class RoomEngineDimmerStateEvent extends RoomEngineEvent {
  constructor(t, r, a, s, o, d, c, f = false, l = false, b = false) {
    super(RoomEngineDimmerStateEvent.DIMMER_STATE, t, l, b);
    this._objectId = r;
    this._state = a;
    this._presetId = s;
    this._effectId = o;
    this._color = d;
    this._brightness = c;
    this.dimmerLighting = f;
  }
  static {
    __name(this, "RoomEngineDimmerStateEvent");
  }
  static DIMMER_STATE = "REDSE_ROOM_COLOR";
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
  get objectId() {
    return this._objectId;
  }
};
