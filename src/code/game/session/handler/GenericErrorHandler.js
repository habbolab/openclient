var GenericErrorHandler = class extends BaseHandler {
  static {
    __name(this, "GenericErrorHandler");
  }
  constructor(e, t) {
    super(e, t);
    e.addMessageEvent(new GenericErrorEvent((r) => this.onGenericError(r)));
  }
  onGenericError(e) {
    let t = e.getParser();
    let r = t == null ? null : this.listener?.getSession(this._sessionRoomId);
    if (t == null || r == null) return;
    let a = null;
    switch (t.errorCode) {
      case GenericErrorEnum.KICKED_BY_OWNER:
        a = RoomSessionErrorMessageEvent.KICKED_BY_OWNER;
        break;
      default:
        return;
    }
    this.dispatch(new RoomSessionErrorMessageEvent(a, r));
  }
};
