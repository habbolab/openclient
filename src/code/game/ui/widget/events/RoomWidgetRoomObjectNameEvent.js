var RoomWidgetRoomObjectNameEvent = class RoomWidgetRoomObjectNameEvent extends RoomWidgetUpdateEvent {
  constructor(userId, category, userName, userType, roomIndex) {
    super(RoomWidgetRoomObjectNameEvent.OBJECT_NAME, false, false);
    this.userId = userId;
    this.category = category;
    this.userName = userName;
    this.userType = userType;
    this.roomIndex = roomIndex;
  }
  static {
    __name(this, "RoomWidgetRoomObjectNameEvent");
  }
  static OBJECT_NAME = "RWONE_TYPE";
};
