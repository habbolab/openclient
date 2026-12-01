var RoomWidgetPresentOpenMessage = class extends RoomWidgetMessage {
  constructor(t, r) {
    super(t);
    this.objectId = r;
  }
  static {
    __name(this, "RoomWidgetPresentOpenMessage");
  }
  static OPEN_PRESENT = "RWPOM_OPEN_PRESENT";
};
