var FurniByRoomInventoryParser = class {
  static {
    __name(this, "FurniByRoomInventoryParser");
  }
  _rooms = [];
  get rooms() {
    return this._rooms;
  }
  flush() {
    this._rooms = [];
    return true;
  }
  parse(wrapper) {
    let count = wrapper.readInteger();
    let rooms = [];
    for (let i = 0; i < count; i++)
      rooms.push({
        roomId: wrapper.readInteger(),
        roomName: wrapper.readString(),
        ownerName: wrapper.readString(),
        doorMode: wrapper.readInteger(),
        furniCount: wrapper.readInteger(),
      });
    this._rooms = rooms;
    return true;
  }
};
