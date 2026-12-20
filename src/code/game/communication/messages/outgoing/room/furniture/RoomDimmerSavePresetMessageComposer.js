var RoomDimmerSavePresetMessageComposer = class {
  static {
    __name(this, "RoomDimmerSavePresetMessageComposer");
  }
  constructor(presetNumber, effectTypeId, presetColor, presetBrightness, applyPreset, objectId, lighting = false) {
    this._presetNumber = presetNumber;
    this._effectTypeId = effectTypeId;
    this._presetColor = presetColor;
    this._presetBrightness = presetBrightness;
    this._applyPreset = applyPreset;
    this._objectId = objectId;
    this._lighting = lighting;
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
