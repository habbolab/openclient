var SetRoomBackgroundColorDataComposer = class {
  static {
    __name(this, "SetRoomBackgroundColorDataComposer");
  }
  constructor(furniId, hue, saturation, lightness) {
    this._furniId = furniId;
    this._hue = hue;
    this._saturation = saturation;
    this._lightness = lightness;
  }
  getMessageArray() {
    return [this._furniId, this._hue, this._saturation, this._lightness];
  }
  dispose() {}
};
