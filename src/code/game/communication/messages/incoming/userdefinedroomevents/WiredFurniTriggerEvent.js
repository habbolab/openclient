var WiredFurniTriggerEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredFurniTriggerEvent");
  }
  constructor(e) {
    super(e, WiredFurniTriggerMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
