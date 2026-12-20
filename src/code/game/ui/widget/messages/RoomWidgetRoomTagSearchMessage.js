var RoomWidgetRoomTagSearchMessage = class RoomWidgetRoomTagSearchMessage extends RoomWidgetMessage {
  constructor(tag) {
    super(RoomWidgetRoomTagSearchMessage.ROOM_TAG_SEARCH);
    this.tag = tag;
  }
  static {
    __name(this, "RoomWidgetRoomTagSearchMessage");
  }
  static ROOM_TAG_SEARCH = "RWRTSM_ROOM_TAG_SEARCH";
};
