var RoomSessionPresentEvent = class extends RoomSessionEvent {
  constructor(t, r, a, s, o, d, c, f, l, b = false, _ = false) {
    super(t, r, b, _);
    this._classId = a;
    this._itemType = s;
    this._productCode = o;
    this._placedItemId = d;
    this._placedItemType = c;
    this._placedInRoom = f;
    this._petFigureString = l;
  }
  static {
    __name(this, "RoomSessionPresentEvent");
  }
  static ROOM_SESSION_PRESENT_OPENED = "RSPE_PRESENT_OPENED";
  get classId() {
    return this._classId;
  }
  get itemType() {
    return this._itemType;
  }
  get productCode() {
    return this._productCode;
  }
  get placedItemId() {
    return this._placedItemId;
  }
  get placedItemType() {
    return this._placedItemType;
  }
  get placedInRoom() {
    return this._placedInRoom;
  }
  get petFigureString() {
    return this._petFigureString;
  }
};
