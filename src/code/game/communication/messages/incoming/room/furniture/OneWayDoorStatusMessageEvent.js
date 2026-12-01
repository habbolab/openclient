var OneWayDoorStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "OneWayDoorStatusMessageEvent");
  }
  constructor(e) {
    super(e, OneWayDoorStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
