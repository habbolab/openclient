var PresentHandler = class extends BaseHandler {
  static {
    __name(this, "PresentHandler");
  }
  constructor(e, t) {
    super(e, t);
    e.addMessageEvent(new PresentOpenedMessageEvent((r) => this.onPresentOpened(r)));
  }
  onPresentOpened(e) {
    let t = e.getParser();
    let r = t == null ? null : this.listener?.getSession(this._sessionRoomId);
    if (!(t == null || r == null)) {
      this.dispatch(
        new RoomSessionPresentEvent(
          RoomSessionPresentEvent.ROOM_SESSION_PRESENT_OPENED,
          r,
          t.classId,
          t.itemType,
          t.productCode,
          t.placedItemId,
          t.placedItemType,
          t.placedInRoom,
          t.petFigureString,
        ),
      );
    }
  }
};
