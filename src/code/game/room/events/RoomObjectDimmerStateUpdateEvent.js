var RoomObjectDimmerStateUpdateEvent = class RoomObjectDimmerStateUpdateEvent extends RoomObjectEvent {
  constructor(
    roomObject,
    state,
    presetId,
    effectId,
    color,
    brightness,
    dimmerLighting = false,
    bubbles = false,
    cancelable = false,
  ) {
    super(RoomObjectDimmerStateUpdateEvent.DIMMER_STATE, roomObject, bubbles, cancelable);
    this._state = state;
    this._presetId = presetId;
    this._effectId = effectId;
    this._color = color;
    this._brightness = brightness;
    this.dimmerLighting = dimmerLighting;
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
