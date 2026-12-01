var RoomVisitData = class {
  static {
    __name(this, "RoomVisitData");
  }
  roomId;
  roomName;
  enterHour;
  enterMinute;
  constructor(e) {
    this.roomId = e.readInteger();
    this.roomName = e.readString();
    this.enterHour = e.readInteger();
    this.enterMinute = e.readInteger();
  }
};
