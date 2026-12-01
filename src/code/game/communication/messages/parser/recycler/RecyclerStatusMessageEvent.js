var RecyclerStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RecyclerStatusMessageEvent");
  }
  static SYSTEM_STATUS_DISABLED = 2;
  static SYSTEM_STATUS_ENABLED = 1;
  static SYSTEM_STATUS_TIMEOUT = 3;
  constructor(e) {
    super(e, RecyclerStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
