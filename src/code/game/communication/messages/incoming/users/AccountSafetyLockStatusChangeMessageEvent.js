var AccountSafetyLockStatusChangeMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AccountSafetyLockStatusChangeMessageEvent");
  }
  constructor(callback) {
    super(callback, AccountSafetyLockStatusChangeMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
