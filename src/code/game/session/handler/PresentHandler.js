var PresentHandler = class extends BaseHandler {
  static {
    __name(this, "PresentHandler");
  }
  constructor(connection, roomHandlerListener) {
    super(connection, roomHandlerListener);
    connection.addMessageEvent(new PresentOpenedMessageEvent((event) => this.onPresentOpened(event)));
  }
  onPresentOpened(messageEvent) {
    let parser = messageEvent.getParser();
    let session = parser == null ? null : this.listener?.getSession(this._sessionRoomId);
    if (!(parser == null || session == null)) {
      this.dispatch(
        new RoomSessionPresentEvent(
          RoomSessionPresentEvent.ROOM_SESSION_PRESENT_OPENED,
          session,
          parser.classId,
          parser.itemType,
          parser.productCode,
          parser.placedItemId,
          parser.placedItemType,
          parser.placedInRoom,
          parser.petFigureString,
        ),
      );
    }
  }
};
