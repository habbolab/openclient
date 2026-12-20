var RoomDimmerGetPresetsMessageComposer = class {
  static {
    __name(this, "RoomDimmerGetPresetsMessageComposer");
  }
  constructor(objectId) {
    this._objectId = objectId;
  }
  getMessageArray() {
    return [this._objectId];
  }
  dispose() {}
};
