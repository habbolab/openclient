var AccountSafetyLockStatusChangeMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AccountSafetyLockStatusChangeMessageEvent");
  }
  constructor(e) {
    super(e, AccountSafetyLockStatusChangeMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
