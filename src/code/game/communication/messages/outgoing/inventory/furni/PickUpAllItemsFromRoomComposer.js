var PickUpAllItemsFromRoomComposer = class {
  static {
    __name(this, "PickUpAllItemsFromRoomComposer");
  }
  constructor(roomId) {
    this._roomId = roomId;
  }
  getMessageArray() {
    return [this._roomId];
  }
  dispose() {}
};
