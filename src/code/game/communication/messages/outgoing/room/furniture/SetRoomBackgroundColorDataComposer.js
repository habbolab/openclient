var SetRoomBackgroundColorDataComposer = class {
  static {
    __name(this, "SetRoomBackgroundColorDataComposer");
  }
  constructor(e, t, r, a) {
    this._furniId = e;
    this._hue = t;
    this._saturation = r;
    this._lightness = a;
  }
  getMessageArray() {
    return [this._furniId, this._hue, this._saturation, this._lightness];
  }
  dispose() {}
};
