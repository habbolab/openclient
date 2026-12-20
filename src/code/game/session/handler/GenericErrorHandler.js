var GenericErrorHandler = class extends BaseHandler {
  static {
    __name(this, "GenericErrorHandler");
  }
  constructor(connection, roomHandlerListener) {
    super(connection, roomHandlerListener);
    connection.addMessageEvent(new GenericErrorEvent((event) => this.onGenericError(event)));
  }
  onGenericError(messageEvent) {
    let parser = messageEvent.getParser();
    let r = parser == null ? null : this.listener?.getSession(this._sessionRoomId);
    if (parser == null || r == null) return;
    let a = null;
    switch (parser.errorCode) {
      case GenericErrorEnum.KICKED_BY_OWNER:
        a = RoomSessionErrorMessageEvent.KICKED_BY_OWNER;
        break;
      default:
        return;
    }
    this.dispatch(new RoomSessionErrorMessageEvent(a, r));
  }
};
