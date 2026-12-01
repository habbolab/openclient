var RoomWidgetRoomTagSearchMessage = class RoomWidgetRoomTagSearchMessage extends RoomWidgetMessage {
  constructor(t) {
    super(RoomWidgetRoomTagSearchMessage.ROOM_TAG_SEARCH);
    this.tag = t;
  }
  static {
    __name(this, "RoomWidgetRoomTagSearchMessage");
  }
  static ROOM_TAG_SEARCH = "RWRTSM_ROOM_TAG_SEARCH";
};
