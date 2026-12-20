var RoomSessionPresentEvent = class extends RoomSessionEvent {
  constructor(
    type,
    roomSession,
    classId,
    itemType,
    productCode,
    placedItemId,
    placedItemType,
    placedInRoom,
    petFigureString,
    openLandingPage = false,
    bubbles = false,
  ) {
    super(type, roomSession, openLandingPage, bubbles);
    this._classId = classId;
    this._itemType = itemType;
    this._productCode = productCode;
    this._placedItemId = placedItemId;
    this._placedItemType = placedItemType;
    this._placedInRoom = placedInRoom;
    this._petFigureString = petFigureString;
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
