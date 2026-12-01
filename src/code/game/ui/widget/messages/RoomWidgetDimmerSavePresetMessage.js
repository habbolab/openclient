var RoomWidgetDimmerSavePresetMessage = class RoomWidgetDimmerSavePresetMessage extends RoomWidgetMessage {
  constructor(t, r, a, s, o, d, c = false) {
    super(RoomWidgetDimmerSavePresetMessage.WIDGET_MESSAGE_SAVE_DIMMER_PRESET);
    this.dimmerLighting = c;
    this._presetNumber = t;
    this._effectTypeId = r;
    this._color = a;
    this._brightness = s;
    this._apply = o;
    this._objectId = d;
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
