var MaintenanceStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MaintenanceStatusMessageEvent");
  }
  constructor(e) {
    super(e, MaintenanceStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
