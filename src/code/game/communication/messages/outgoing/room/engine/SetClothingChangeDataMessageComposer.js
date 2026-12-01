var SetClothingChangeDataMessageComposer = class {
  static {
    __name(this, "SetClothingChangeDataMessageComposer");
  }
  constructor(e, t, r = "") {
    this._objectId = e;
    this._gender = t;
    this._clothingFigure = r;
  }
  getMessageArray() {
    return [this._objectId, this._gender, this._clothingFigure];
  }
  dispose() {}
};
