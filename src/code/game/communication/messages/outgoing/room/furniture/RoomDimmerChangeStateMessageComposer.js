var RoomDimmerChangeStateMessageComposer = class {
  static {
    __name(this, "RoomDimmerChangeStateMessageComposer");
  }
  constructor(objectId) {
    this._objectId = objectId;
  }
  getMessageArray() {
    return [this._objectId];
  }
  dispose() {}
};
