var RoomId = class RoomId {
  static {
    __name(this, "RoomId");
  }
  static PREVIEW_ROOM_ID_BASE = 2147418112;
  static makeRoomPreviewerId(roomId) {
    return (roomId & 65535) + RoomId.PREVIEW_ROOM_ID_BASE;
  }
  static isRoomPreviewerId(roomId) {
    return roomId >= RoomId.PREVIEW_ROOM_ID_BASE;
  }
};
