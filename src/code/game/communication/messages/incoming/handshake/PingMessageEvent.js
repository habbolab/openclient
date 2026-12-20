var PingMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PingMessageEvent");
  }
  constructor(callback) {
    super(callback, PingMessageParser);
  }
};
