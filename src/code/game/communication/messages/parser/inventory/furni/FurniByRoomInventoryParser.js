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
  parse(e) {
    let t = e.readInteger();
    let r = [];
    for (let a = 0; a < t; a++)
      r.push({
        roomId: e.readInteger(),
        roomName: e.readString(),
        ownerName: e.readString(),
        doorMode: e.readInteger(),
        furniCount: e.readInteger(),
      });
    this._rooms = r;
    return true;
  }
};
