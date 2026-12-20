var MaintenanceStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MaintenanceStatusMessageEvent");
  }
  constructor(callback) {
    super(callback, MaintenanceStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
