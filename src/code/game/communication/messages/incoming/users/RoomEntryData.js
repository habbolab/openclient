var RoomEntryData = class {
  static {
    __name(this, "RoomEntryData");
  }
  constructor(roomId, roomName, hasControllers) {
    this.roomId = roomId;
    this.roomName = roomName;
    this.hasControllers = hasControllers;
  }
};
