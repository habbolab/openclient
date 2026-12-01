var RoomDimmerChangeStateMessageComposer = class {
  static {
    __name(this, "RoomDimmerChangeStateMessageComposer");
  }
  constructor(e) {
    this._objectId = e;
  }
  getMessageArray() {
    return [this._objectId];
  }
  dispose() {}
};
