var RoomWidgetDimmerPreviewMessage = class RoomWidgetDimmerPreviewMessage extends RoomWidgetMessage {
  constructor(t, r, a, s = false) {
    super(RoomWidgetDimmerPreviewMessage.PREVIEW);
    this.dimmerLighting = s;
    this._color = t;
    this._brightness = r;
    this._bgOnly = a;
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
