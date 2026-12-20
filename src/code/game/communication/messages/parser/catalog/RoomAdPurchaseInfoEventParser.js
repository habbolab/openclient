var RoomAdPurchaseInfoEventParser = class {
  static {
    __name(this, "RoomAdPurchaseInfoEventParser");
  }
  isVip = false;
  rooms = [];
  flush() {
    return false;
  }
  parse(wrapper) {
    this.rooms = [];
    this.isVip = wrapper.readBoolean();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let a = wrapper.readInteger();
      let s = wrapper.readString();
      let o = wrapper.readBoolean();
      this.rooms.push(new RoomEntryData(a, s, o));
    }
    return true;
  }
};
