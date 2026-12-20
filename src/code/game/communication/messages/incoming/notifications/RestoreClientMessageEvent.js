var RestoreClientMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RestoreClientMessageEvent");
  }
  constructor(callback) {
    super(callback, RestoreClientMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
