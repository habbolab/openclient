var TeleportRelinkResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TeleportRelinkResultMessageEvent");
  }
  constructor(callback) {
    super(callback, TeleportRelinkResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
