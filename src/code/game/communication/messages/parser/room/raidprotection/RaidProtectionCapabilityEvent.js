var RaidProtectionCapabilityEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RaidProtectionCapabilityEvent");
  }
  constructor(callback) {
    super(callback, RaidProtectionCapabilityParser);
  }
  getParser() {
    return this._parser;
  }
};
