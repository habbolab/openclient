var RoomVisitData = class {
  static {
    __name(this, "RoomVisitData");
  }
  roomId;
  roomName;
  enterHour;
  enterMinute;
  constructor(wrapper) {
    this.roomId = wrapper.readInteger();
    this.roomName = wrapper.readString();
    this.enterHour = wrapper.readInteger();
    this.enterMinute = wrapper.readInteger();
  }
};
