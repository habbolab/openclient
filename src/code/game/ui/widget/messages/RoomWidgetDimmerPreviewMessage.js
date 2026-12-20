var RoomWidgetDimmerPreviewMessage = class RoomWidgetDimmerPreviewMessage extends RoomWidgetMessage {
  constructor(color, brightness, bgOnly, dimmerLighting = false) {
    super(RoomWidgetDimmerPreviewMessage.PREVIEW);
    this.dimmerLighting = dimmerLighting;
    this._color = color;
    this._brightness = brightness;
    this._bgOnly = bgOnly;
  }
  static {
    __name(this, "RoomWidgetDimmerPreviewMessage");
  }
  static PREVIEW = "RWDPM_PREVIEW_DIMMER_PRESET";
  _color;
  _brightness;
  _bgOnly;
  get color() {
    return this._color;
  }
  get brightness() {
    return this._brightness;
  }
  get bgOnly() {
    return this._bgOnly;
  }
};
