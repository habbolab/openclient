var WiredFurniActionEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredFurniActionEvent");
  }
  constructor(callback) {
    super(callback, WiredFurniActionMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
