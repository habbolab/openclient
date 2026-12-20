var SetFurnitureLabelDataMessageComposer = class {
  static {
    __name(this, "SetFurnitureLabelDataMessageComposer");
  }
  _array;
  constructor(furnitureId, text) {
    this._array = [furnitureId | 0, text];
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return false;
  }
};
