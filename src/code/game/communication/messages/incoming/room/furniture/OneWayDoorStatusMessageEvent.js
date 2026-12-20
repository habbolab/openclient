var OneWayDoorStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "OneWayDoorStatusMessageEvent");
  }
  constructor(callback) {
    super(callback, OneWayDoorStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
