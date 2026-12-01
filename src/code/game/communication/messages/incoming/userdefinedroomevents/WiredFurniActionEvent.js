var WiredFurniActionEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredFurniActionEvent");
  }
  constructor(e) {
    super(e, WiredFurniActionMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
