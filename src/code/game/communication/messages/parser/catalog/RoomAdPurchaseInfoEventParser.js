var RoomAdPurchaseInfoEventParser = class {
  static {
    __name(this, "RoomAdPurchaseInfoEventParser");
  }
  isVip = false;
  rooms = [];
  flush() {
    return false;
  }
  parse(e) {
    this.rooms = [];
    this.isVip = e.readBoolean();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = e.readInteger();
      let s = e.readString();
      let o = e.readBoolean();
      this.rooms.push(new RoomEntryData(a, s, o));
    }
    return true;
  }
};
