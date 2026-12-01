var RaidProtectionCapabilityEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RaidProtectionCapabilityEvent");
  }
  constructor(e) {
    super(e, RaidProtectionCapabilityParser);
  }
  getParser() {
    return this._parser;
  }
};
