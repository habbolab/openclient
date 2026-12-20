var RoomWidgetDimmerStateUpdateEvent = class RoomWidgetDimmerStateUpdateEvent extends RoomWidgetUpdateEvent {
  constructor(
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
    super(RoomWidgetDimmerStateUpdateEvent.DIMMER_STATE, bubbles, cancelable);
    this._objectId = objectId;
    this._state = state;
    this._presetId = presetId;
    this._effectId = effectId;
    this._color = color;
    this._brightness = brightness;
    this.dimmerLighting = dimmerLighting;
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
