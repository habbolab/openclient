var RoomEngineDimmerStateEvent = class RoomEngineDimmerStateEvent extends RoomEngineEvent {
  constructor(
    roomId,
    objectId,
    state,
    presetId,
    effectId,
    color,
    brightness,
    dimmerLighting = false,
    bubbles = false,
    cancelable = false,
  ) {
    super(RoomEngineDimmerStateEvent.DIMMER_STATE, roomId, bubbles, cancelable);
    this._objectId = objectId;
    this._state = state;
    this._presetId = presetId;
    this._effectId = effectId;
    this._color = color;
    this._brightness = brightness;
    this.dimmerLighting = dimmerLighting;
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
