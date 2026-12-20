var RoomWidgetDimmerSavePresetMessage = class RoomWidgetDimmerSavePresetMessage extends RoomWidgetMessage {
  constructor(presetNumber, effectTypeId, color, brightness, apply, objectId, dimmerLighting = false) {
    super(RoomWidgetDimmerSavePresetMessage.WIDGET_MESSAGE_SAVE_DIMMER_PRESET);
    this.dimmerLighting = dimmerLighting;
    this._presetNumber = presetNumber;
    this._effectTypeId = effectTypeId;
    this._color = color;
    this._brightness = brightness;
    this._apply = apply;
    this._objectId = objectId;
  }
  static {
    __name(this, "RoomWidgetDimmerSavePresetMessage");
  }
  static WIDGET_MESSAGE_SAVE_DIMMER_PRESET = "RWSDPM_SAVE_PRESET";
  _presetNumber;
  _effectTypeId;
  _color;
  _brightness;
  _apply;
  _objectId;
  get presetNumber() {
    return this._presetNumber;
  }
  get effectTypeId() {
    return this._effectTypeId;
  }
  get color() {
    return this._color;
  }
  get brightness() {
    return this._brightness;
  }
  get apply() {
    return this._apply;
  }
  get objectId() {
    return this._objectId;
  }
};
