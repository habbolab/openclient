var SetAreaHideDataComposer = class {
  static {
    __name(this, "SetAreaHideDataComposer");
  }
  constructor(furniId, rootX, rootY, width, length, invisibilityEnabled, wallItemsEnabled, invert) {
    this._furniId = furniId;
    this._rootX = rootX;
    this._rootY = rootY;
    this._width = width;
    this._length = length;
    this._invisibilityEnabled = invisibilityEnabled;
    this._wallItemsEnabled = wallItemsEnabled;
    this._invert = invert;
  }
  getMessageArray() {
    return [
      this._furniId,
      this._rootX,
      this._rootY,
      this._width,
      this._length,
      this._invisibilityEnabled,
      this._wallItemsEnabled,
      this._invert,
    ];
  }
  dispose() {}
};
