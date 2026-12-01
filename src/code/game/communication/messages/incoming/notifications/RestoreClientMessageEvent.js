var RestoreClientMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RestoreClientMessageEvent");
  }
  constructor(e) {
    super(e, RestoreClientMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
