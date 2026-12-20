var RoomWidgetPresentOpenMessage = class extends RoomWidgetMessage {
  constructor(type, objectId) {
    super(type);
    this.objectId = objectId;
  }
  static {
    __name(this, "RoomWidgetPresentOpenMessage");
  }
  static OPEN_PRESENT = "RWPOM_OPEN_PRESENT";
};
