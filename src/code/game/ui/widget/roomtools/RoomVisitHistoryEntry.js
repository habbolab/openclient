var RoomVisitHistoryEntry = class RoomVisitHistoryEntry {
  static {
    __name(this, "RoomVisitHistoryEntry");
  }
  _flatId;
  _roomName;
  constructor(flatId, roomName) {
    this._flatId = flatId;
    this._roomName = roomName;
  }
  get flatId() {
    return this._flatId;
  }
  get roomName() {
    return this._roomName;
  }
  set roomName(roomName) {
    this._roomName = roomName;
  }
  copy() {
    return new RoomVisitHistoryEntry(this._flatId, this._roomName);
  }
};
