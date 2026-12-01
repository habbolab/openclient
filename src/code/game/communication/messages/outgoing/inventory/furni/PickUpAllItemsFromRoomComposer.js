var PickUpAllItemsFromRoomComposer = class {
  static {
    __name(this, "PickUpAllItemsFromRoomComposer");
  }
  constructor(e) {
    this._roomId = e;
  }
  getMessageArray() {
    return [this._roomId];
  }
  dispose() {}
};
