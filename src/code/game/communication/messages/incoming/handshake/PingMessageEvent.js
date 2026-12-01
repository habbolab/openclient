var PingMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PingMessageEvent");
  }
  constructor(e) {
    super(e, PingMessageParser);
  }
};
