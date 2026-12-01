var RoomVisitHistoryEntry = class RoomVisitHistoryEntry {
  static {
    __name(this, "RoomVisitHistoryEntry");
  }
  _flatId;
  _roomName;
  constructor(e, t) {
    this._flatId = e;
    this._roomName = t;
  }
  get flatId() {
    return this._flatId;
  }
  get roomName() {
    return this._roomName;
  }
  set roomName(e) {
    this._roomName = e;
  }
  copy() {
    return new RoomVisitHistoryEntry(this._flatId, this._roomName);
  }
};
