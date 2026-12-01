var TeleportRelinkResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TeleportRelinkResultMessageEvent");
  }
  constructor(e) {
    super(e, TeleportRelinkResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
