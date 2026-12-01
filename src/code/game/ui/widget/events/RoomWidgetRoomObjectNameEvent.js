var RoomWidgetRoomObjectNameEvent = class RoomWidgetRoomObjectNameEvent extends RoomWidgetUpdateEvent {
  constructor(t, r, a, s, o) {
    super(RoomWidgetRoomObjectNameEvent.OBJECT_NAME, false, false);
    this.userId = t;
    this.category = r;
    this.userName = a;
    this.userType = s;
    this.roomIndex = o;
  }
  static {
    __name(this, "RoomWidgetRoomObjectNameEvent");
  }
  static OBJECT_NAME = "RWONE_TYPE";
};
