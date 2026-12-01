var RoomId = class RoomId {
  static {
    __name(this, "RoomId");
  }
  static PREVIEW_ROOM_ID_BASE = 2147418112;
  static makeRoomPreviewerId(e) {
    return (e & 65535) + RoomId.PREVIEW_ROOM_ID_BASE;
  }
  static isRoomPreviewerId(e) {
    return e >= RoomId.PREVIEW_ROOM_ID_BASE;
  }
};
