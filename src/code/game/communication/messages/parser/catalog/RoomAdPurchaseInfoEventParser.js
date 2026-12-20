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
      let roomId = wrapper.readInteger();
      let roomName = wrapper.readString();
      let hasControllers = wrapper.readBoolean();
      this.rooms.push(new RoomEntryData(roomId, roomName, hasControllers));
    }
    return true;
  }
};
