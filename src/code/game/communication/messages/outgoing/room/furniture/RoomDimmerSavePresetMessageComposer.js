var RoomDimmerSavePresetMessageComposer = class {
  static {
    __name(this, "RoomDimmerSavePresetMessageComposer");
  }
  constructor(e, t, r, a, s, o, d = false) {
    this._presetNumber = e;
    this._effectTypeId = t;
    this._presetColor = r;
    this._presetBrightness = a;
    this._applyPreset = s;
    this._objectId = o;
    this._lighting = d;
  }
  getMessageArray() {
    return [
      this._presetNumber,
      this._effectTypeId,
      this._presetColor,
      this._presetBrightness,
      this._applyPreset,
      this._lighting,
      this._objectId,
    ];
  }
  dispose() {}
};
