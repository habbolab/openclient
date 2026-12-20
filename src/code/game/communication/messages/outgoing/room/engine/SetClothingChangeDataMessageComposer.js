var SetClothingChangeDataMessageComposer = class {
  static {
    __name(this, "SetClothingChangeDataMessageComposer");
  }
  constructor(objectId, gender, clothingFigure = "") {
    this._objectId = objectId;
    this._gender = gender;
    this._clothingFigure = clothingFigure;
  }
  getMessageArray() {
    return [this._objectId, this._gender, this._clothingFigure];
  }
  dispose() {}
};
