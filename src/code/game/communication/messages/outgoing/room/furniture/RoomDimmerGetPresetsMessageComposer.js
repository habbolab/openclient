var RoomDimmerGetPresetsMessageComposer = class {
  static {
    __name(this, "RoomDimmerGetPresetsMessageComposer");
  }
  constructor(e) {
    this._objectId = e;
  }
  getMessageArray() {
    return [this._objectId];
  }
  dispose() {}
};
