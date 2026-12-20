var CustomizePetWithFurniComposer = class {
  static {
    __name(this, "CustomizePetWithFurniComposer");
  }
  _data = [];
  constructor(roomObjectId, petId) {
    this._data.push(roomObjectId);
    this._data.push(petId);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
