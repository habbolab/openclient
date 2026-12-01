var RespectNotificationMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RespectNotificationMessageEvent");
  }
  constructor(e) {
    super(e, RespectNotificationMessageParser);
  }
  get userId() {
    return this._parser.userId;
  }
  get respectTotal() {
    return this._parser.respectTotal;
  }
};
