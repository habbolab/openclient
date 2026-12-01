var RoomWidgetDimmerStateUpdateEvent = class RoomWidgetDimmerStateUpdateEvent extends RoomWidgetUpdateEvent {
  constructor(t, r, a, s, o, d, c = false, f = false, l = false) {
    super(RoomWidgetDimmerStateUpdateEvent.DIMMER_STATE, f, l);
    this._objectId = t;
    this._state = r;
    this._presetId = a;
    this._effectId = s;
    this._color = o;
    this._brightness = d;
    this.dimmerLighting = c;
  }
  static {
    __name(this, "RoomWidgetDimmerStateUpdateEvent");
  }
  static DIMMER_STATE = "RWDSUE_DIMMER_STATE";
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
