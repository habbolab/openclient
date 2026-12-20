var WiredFurniTriggerEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredFurniTriggerEvent");
  }
  constructor(callback) {
    super(callback, WiredFurniTriggerMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
