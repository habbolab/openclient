var RoomWidgetPresentOpenMessage = class extends RoomWidgetMessage {
  constructor(t, objectId) {
    super(t);
    this.objectId = objectId;
  }
  static {
    __name(this, "RoomWidgetPresentOpenMessage");
  }
  static OPEN_PRESENT = "RWPOM_OPEN_PRESENT";
};
